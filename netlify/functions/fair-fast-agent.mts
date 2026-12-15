import type { Config } from '@netlify/functions'
import { runFairFastAgent } from '../../lib/cron/fair-fast-agent'

// Logic lives in lib/cron/fair-fast-agent.ts, shared with the Vercel Cron route
// /api/cron/fair-fast-agent. Netlify invokes this directly on its schedule.
export default runFairFastAgent

export const config: Config = { schedule: '*/15 * * * *' }
