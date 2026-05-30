import nodemailer from 'nodemailer'
import { NextResponse } from 'next/server'

export async function GET() {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD

  console.log('GMAIL_USER:', user)
  console.log('GMAIL_APP_PASSWORD length:', pass?.length)

  if (!user || !pass) {
    return NextResponse.json({ error: 'Gmail credentials missing', user, passLength: pass?.length })
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    })

    await transporter.verify()
    console.log('Gmail SMTP verified OK')

    const info = await transporter.sendMail({
      from: `"NS PrintXpress Test" <${user}>`,
      to: user, // send to self as test
      subject: '✅ NS PrintXpress Email Test',
      text: 'Gmail SMTP is working correctly!',
      html: '<h2>✅ Gmail SMTP is working!</h2><p>NS PrintXpress email is configured correctly.</p>',
    })

    console.log('Email sent:', info.messageId)
    return NextResponse.json({ success: true, messageId: info.messageId, to: user })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('Gmail error:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
