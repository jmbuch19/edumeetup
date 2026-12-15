import type { Config } from '@netlify/functions'
import { runCircuitState } from '../../lib/cron/circuit-state'

// Logic lives in lib/cron/circuit-state.ts, shared with the Vercel Cron route
// /api/cron/circuit-state. Netlify invokes this directly on its schedule.
export default runCircuitState

export const config: Config = { schedule: '0 0 * * *' }
