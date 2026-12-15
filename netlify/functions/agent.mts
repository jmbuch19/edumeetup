import type { Config } from '@netlify/functions'
import { runHourlyAgent } from '../../lib/cron/hourly-agent'

// Logic lives in lib/cron/hourly-agent.ts, shared with the Vercel Cron route
// /api/cron/agent. Netlify invokes this directly on its schedule.
export default runHourlyAgent

export const config: Config = { schedule: '0 * * * *' }
