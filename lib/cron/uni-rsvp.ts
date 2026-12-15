// Scheduled job, shared by the Netlify Scheduled Function
// (netlify/functions/uni-rsvp-cron.mts) and the Vercel Cron route
// (app/api/cron/uni-rsvp/route.ts). Schedule: 0 9 * * 1 (UTC).
// Moved verbatim from the Netlify function, which is what production runs.

import { UserRole } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { sendEmail, generateEmailHtml } from '@/lib/email'


// Native Netlify Scheduled Function. Published scheduled functions are invoked by
// Netlify's scheduler and are not directly URL-invokable in production, so do not
// require an x-cron-secret header that the scheduler does not provide.
export async function runUniRsvp(): Promise<Response> {
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000)
  const recentRun = await prisma.systemLog.findFirst({
    where: { type: 'UNI_RSVP_CRON', createdAt: { gte: twoHoursAgo } }
  })
  if (recentRun) {
    return new Response('Already ran recently', { status: 200 })
  }

  const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  const now = new Date()

  // Find all universities registered for published circuits starting in < 30 days that lack a rep assignment
  const missingReps = await prisma.circuitRegistration.findMany({
    where: {
      repId: null,
      circuit: {
        status: 'PUBLISHED',
        startDate: { gt: now, lt: thirtyDaysFromNow }
      }
    },
    include: { university: true, circuit: true }
  })

  let emailsSent = 0
  for (const reg of missingReps) {
    const admins = await prisma.user.findMany({
      where: { universityId: reg.universityId, role: UserRole.UNIVERSITY }
    })

    for (const admin of admins) {
      await sendEmail({
        to: admin.email,
        subject: `Action Required: Assign Representative for ${reg.circuit.name}`,
        html: generateEmailHtml(
          'Action Required',
          `<p>Hi ${admin.name || 'there'},</p>
          <p>Your university is registered for <strong>${reg.circuit.name}</strong>, which starts in less than 30 days!</p>
          <p>However, you have not yet assigned a Representative to this circuit. Your account will not be fully activated in the War Room until a Representative is assigned.</p>
          <p><a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://www.edumeetup.com'}/university/fairs">Assign Representative Now →</a></p>`
        )
      })
      emailsSent++
    }
  }

  await prisma.systemLog.create({
    data: {
      level: 'INFO',
      type: 'UNI_RSVP_CRON',
      message: `Sent ${emailsSent} reminder emails to universities missing rep assignments for upcoming circuits.`,
      metadata: { emailsSent, circuitsCount: missingReps.length }
    }
  })

  return new Response('OK', { status: 200 })
}
