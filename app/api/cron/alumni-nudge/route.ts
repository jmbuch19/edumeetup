import { runAlumniNudge } from '@/lib/cron/alumni-nudge'
import { rejectUnauthorizedCron } from '@/lib/cron/auth'

// Vercel Cron: 0 9 1 */2 * (UTC), see vercel.json. Logic lives in lib/cron/alumni-nudge.ts.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(request: Request): Promise<Response> {
    const rejected = rejectUnauthorizedCron(request)
    if (rejected) return rejected
    return runAlumniNudge()
}
