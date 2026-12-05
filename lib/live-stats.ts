const VALID_COUNT_PATTERN = /^\d[\d,]*[kKmM+]?$/;

/**
 * Fetches the active Chrome Web Store user count for an extension ID.
 * Cached via Next.js ISR (24h) and returns null on network/parse failures
 * so callers fall back to static MDX frontmatter.
 */
export async function getChromeWebStoreUserLabel(
  extensionId: string,
): Promise<string | null> {
  try {
    const shieldsRes = await fetch(
      `https://img.shields.io/chrome-web-store/users/${encodeURIComponent(extensionId)}.json`,
      {
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(4000),
      },
    );

    if (shieldsRes.ok) {
      const data = (await shieldsRes.json()) as {
        value?: string;
        message?: string;
      };
      const raw = (data.value ?? data.message ?? '').trim();
      if (VALID_COUNT_PATTERN.test(raw)) {
        return `${raw} active users`;
      }
    }
  } catch {
    // Fall through to direct Chrome Web Store page check
  }

  try {
    const storeRes = await fetch(
      `https://chromewebstore.google.com/detail/_/${encodeURIComponent(extensionId)}`,
      {
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(4000),
      },
    );

    if (storeRes.ok) {
      const html = await storeRes.text();
      const match = html.match(/([0-9,]+\+?)\s+users/i);
      if (match?.[1] && VALID_COUNT_PATTERN.test(match[1])) {
        return `${match[1]} active users`;
      }
    }
  } catch {
    // Offline or timed out — use frontmatter fallback
  }

  return null;
}
