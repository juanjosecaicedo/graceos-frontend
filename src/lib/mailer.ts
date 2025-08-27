type SendEmailOptions = {
  to: string | string[]
  subject: string
  html?: string
  text?: string
}

// Minimal mailer stub. In real environment, integrate with SMTP provider.
export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  const recipients = Array.isArray(to) ? to.join(", ") : to
  // eslint-disable-next-line no-console
  console.log(`[MAILER] Sending email to: ${recipients} | Subject: ${subject}`)
  if (process.env.NODE_ENV === 'test') return { ok: true }
  // Here could go an integration with a provider.
  return { ok: true }
}
