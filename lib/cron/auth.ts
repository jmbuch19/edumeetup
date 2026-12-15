import { NextResponse } from 'next/server'

/**
 * Vercel Cron sends `Authorization: Bearer $CRON_SECRET` on every scheduled
 * request. Returns a response to send back if the request is not authorised,
 * or null if the job may run.
 */
export function rejectUnauthorizedCron(request: Request): Response | null {
    const cronSecret = process.env.CRON_SECRET
    if (!cronSecret) {
        return NextResponse.json({ error: 'Not configured' }, { status: 503 })
    }
    if (request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return null
}
