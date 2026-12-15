import { runBotHealthCheck } from '@/lib/cron/bot-health-check'
import { rejectUnauthorizedCron } from '@/lib/cron/auth'

// Vercel Cron: 15 * * * * (UTC), see vercel.json. Logic lives in lib/cron/bot-health-check.ts.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(request: Request): Promise<Response> {
    const rejected = rejectUnauthorizedCron(request)
    if (rejected) return rejected
    return runBotHealthCheck()
}
