import type { Config } from '@netlify/functions'
import { runUniRsvp } from '../../lib/cron/uni-rsvp'

// Logic lives in lib/cron/uni-rsvp.ts, shared with the Vercel Cron route
// /api/cron/uni-rsvp. Netlify invokes this directly on its schedule.
export default runUniRsvp

export const config: Config = { schedule: '0 9 * * 1' }
