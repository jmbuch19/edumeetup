import { runFairFastAgent } from '@/lib/cron/fair-fast-agent'
import { rejectUnauthorizedCron } from '@/lib/cron/auth'

// Vercel Cron: 0 * * * * (UTC, hourly), see vercel.json. Logic lives in lib/cron/fair-fast-agent.ts.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(request: Request): Promise<Response> {
    const rejected = rejectUnauthorizedCron(request)
    if (rejected) return rejected
    return runFairFastAgent()
}
