import { runUniRsvp } from '@/lib/cron/uni-rsvp'
import { rejectUnauthorizedCron } from '@/lib/cron/auth'

// Vercel Cron: 0 9 * * 1 (UTC), see vercel.json. Logic lives in lib/cron/uni-rsvp.ts.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(request: Request): Promise<Response> {
    const rejected = rejectUnauthorizedCron(request)
    if (rejected) return rejected
    return runUniRsvp()
}
