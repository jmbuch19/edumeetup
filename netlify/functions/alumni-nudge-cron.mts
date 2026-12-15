import type { Config } from '@netlify/functions'
import { runAlumniNudge } from '../../lib/cron/alumni-nudge'

// Logic lives in lib/cron/alumni-nudge.ts, shared with the Vercel Cron route
// /api/cron/alumni-nudge. Netlify invokes this directly on its schedule.
export default runAlumniNudge

export const config: Config = { schedule: '0 9 1 */2 *' }
