/**
 * Best-effort client IP for rate limiting and logging.
 *
 * Only trust the header the current host sets itself; a client can send any
 * header, so a header from the *other* host would let it pick its own IP:
 * - Vercel sets `x-real-ip` to the connecting client (process.env.VERCEL === '1').
 * - Netlify sets `x-nf-client-connection-ip`.
 * Otherwise fall back to the first `x-forwarded-for` entry.
 *
 * Edge-safe (used by middleware): no Node APIs.
 */
export function getClientIp(headers: Pick<Headers, 'get'>, fallback = 'unknown'): string {
    const hostHeader = process.env.VERCEL ? 'x-real-ip' : 'x-nf-client-connection-ip'
    const fromHost = headers.get(hostHeader)?.trim()
    if (fromHost) return fromHost
    const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    return forwarded || fallback
}
