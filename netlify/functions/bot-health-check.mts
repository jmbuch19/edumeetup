import type { Config } from '@netlify/functions'
import { runBotHealthCheck } from '../../lib/cron/bot-health-check'

// Logic lives in lib/cron/bot-health-check.ts, shared with the Vercel Cron route
// /api/cron/bot-health-check. Netlify invokes this directly on its schedule.
export default runBotHealthCheck

export const config: Config = { schedule: '15 * * * *' }
