'use server';
import { continuousLearning } from '@/lib/data';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { headers } from 'next/headers';

const redis = Redis.fromEnv();
const rateLimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(30, '10 s'),
});

const VALID_CERT_IDS = new Set(continuousLearning.map((c) => c.id));

export async function incrementLike(certId: string, amount: number = 1) {
  if (!VALID_CERT_IDS.has(certId)) {
    return { error: 'Invalid certificate.' };
  }

  const safeAmount = Math.min(10, Math.max(1, Math.floor(Number(amount) || 1)));

  try {
    const headerList = await headers();
    const forwardedFor = headerList.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';

    const { success } = await rateLimit.limit(`rate_limit_likes:${ip}`);

    if (!success) {
      return { error: 'Rate limit exceeded.' };
    }

    const likes = await redis.incrby(`cert_likes:${certId}`, safeAmount);
    return { success: true, likes };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to react' };
  }
}

export async function getCertLikes(certId: string) {
  if (!VALID_CERT_IDS.has(certId)) {
    return 0;
  }

  try {
    const likes = await redis.get(`cert_likes:${certId}`);
    return Number(likes) || 0;
  } catch {
    return 0;
  }
}