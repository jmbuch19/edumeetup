import type { Config } from '@netlify/functions'
import { runProcessDeletions } from '../../lib/cron/process-deletions'

// Logic lives in lib/cron/process-deletions.ts, shared with the Vercel Cron route
// /api/cron/process-deletions. Netlify invokes this directly on its schedule.
export default runProcessDeletions

export const config: Config = { schedule: '0 2 * * *' }
