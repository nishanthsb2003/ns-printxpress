import { Resend } from 'resend'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET() {
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'RESEND_API_KEY not set' }, { status: 500 })
  }

  const resend = new Resend(process.env.RESEND_API_KEY)

  const { data, error } = await resend.emails.send({
    from: 'NS PrintXpress <onboarding@resend.dev>',
    to: ['nsprintxpress@gmail.com'],
    subject: '✅ NS PrintXpress Email Test',
    html: '<h2>✅ Email is working!</h2><p>NS PrintXpress email is configured correctly on Vercel.</p>',
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ success: true, id: data?.id })
}
