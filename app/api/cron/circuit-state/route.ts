import { runCircuitState } from '@/lib/cron/circuit-state'
import { rejectUnauthorizedCron } from '@/lib/cron/auth'

// Vercel Cron: 0 0 * * * (UTC), see vercel.json. Logic lives in lib/cron/circuit-state.ts.
export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(request: Request): Promise<Response> {
    const rejected = rejectUnauthorizedCron(request)
    if (rejected) return rejected
    return runCircuitState()
}
