import nodemailer from 'nodemailer'
import { NextResponse } from 'next/server'

// Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD, // Gmail App Password (not your Gmail login password)
  },
})

export async function POST(req: Request) {
  try {
    const { to, subject, html, text } = await req.json()

    if (!to || !subject || (!html && !text)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return NextResponse.json({ error: 'Gmail not configured' }, { status: 500 })
    }

    const fromName = 'NS PrintXpress'
    const fromEmail = process.env.GMAIL_USER

    console.log('📧 Sending email to:', to, '| from:', fromEmail)

    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      html: html || `<p>${text}</p>`,
      text: text || '',
    })

    console.log('✅ Email sent successfully to:', to)
    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to send email'
    console.error('Email error:', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
