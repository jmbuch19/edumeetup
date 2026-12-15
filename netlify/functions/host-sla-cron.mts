import type { Config } from '@netlify/functions'
import { runHostSla } from '../../lib/cron/host-sla'

// Logic lives in lib/cron/host-sla.ts, shared with the Vercel Cron route
// /api/cron/host-sla. Netlify invokes this directly on its schedule.
export default runHostSla

export const config: Config = { schedule: '0 9 * * *' }
