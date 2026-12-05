'use server';

import { Resend } from 'resend';
import ResumeEmail from '../components/ResumeEmail';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { headers } from 'next/headers';
import { get } from '@vercel/blob';

const resend = new Resend(process.env.RESEND_API_KEY);
const redis = Redis.fromEnv();

const ipRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '24h'),
});

const emailRateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(1, '24h'),
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendResume(formData: FormData) {
  try {
    const rawName = formData.get('name');
    const rawEmail = formData.get('email');
    const name = typeof rawName === 'string' ? rawName.trim() : '';
    const email = typeof rawEmail === 'string' ? rawEmail.trim() : '';

    if (!name || !email) {
      return { error: 'Name and email are required.' };
    }

    if (name.length > 120) {
      return { error: 'Name must be 120 characters or fewer.' };
    }

    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      return { error: 'Please enter a valid email address.' };
    }

    const rawTurnstileToken = formData.get('turnstileToken');
    const turnstileToken =
      typeof rawTurnstileToken === 'string' ? rawTurnstileToken.trim() : '';
    if (!turnstileToken) {
      return { error: 'Security token missing.' };
    }

    const headerList = await headers();
    const forwardedFor = headerList.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';

    const verifyResponse = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          secret: process.env.TURNSTILE_SECRET_KEY ?? '',
          response: turnstileToken,
          remoteip: ip,
        }),
      },
    );
    const verification = await verifyResponse.json();
    if (!verification.success) {
      return { error: 'Security check failed. Are you a bot?' };
    }

    const [{ success: ipAllowed }, { success: emailAllowed }] =
      await Promise.all([
        ipRateLimit.limit(`resume_ip:${ip}`),
        emailRateLimit.limit(`resume_email:${email.toLowerCase()}`),
      ]);

    if (!ipAllowed || !emailAllowed) {
      return {
        error:
          'You have reached the daily limit for resume requests. Please try again tomorrow.',
      };
    }

    const blobPath = process.env.RESUME_BLOB_PATHNAME || 'kev_resume.pdf';
    const blob = await get(blobPath, { access: 'private' });
    if (!blob || blob.statusCode !== 200 || !blob.stream) {
      throw new Error(`Resume file not found in Vercel Blob (${blobPath}).`);
    }
    const arrayBuffer = await new Response(blob.stream).arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);

    const { error } = await resend.emails.send({
      from: 'Kev <noreply@hellokev.me>',
      to: email,
      subject: "Here's my resume, as requested",
      react: ResumeEmail({ name }),
      attachments: [{ filename: 'Kev_Resume.pdf', content: pdfBuffer }],
      replyTo: 'contact@hellokev.me',
      bcc: 'contact@hellokev.me',
    });

    if (error) {
      console.error('Resend error:', error);
      return { error: 'Failed to send resume email.' };
    }

    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to send resume email.' };
  }
}
