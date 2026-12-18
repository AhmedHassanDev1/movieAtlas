/**
 * Nodemailer transport over Brevo's HTTPS API, for hosts that block outbound SMTP
 * (Railway below the Pro plan). Used only when BREVO_API_KEY is set.
 */
export const brevoTransport = (apiKey: string) => ({
    name: 'brevo',
    version: '1.0.0',
    send(mail: any, done: (error: Error | null, info?: any) => void) {
        const { from, to, subject, html } = mail.data
        const [, name, email] = /^\s*"?([^"<]*?)"?\s*<(.+)>\s*$/.exec(from) ?? ['', '', from]
        fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: { 'api-key': apiKey, 'content-type': 'application/json' },
            body: JSON.stringify({
                sender: name ? { name, email } : { email },
                to: [{ email: to }],
                subject,
                htmlContent: html,
            }),
            signal: AbortSignal.timeout(10_000),
        })
            .then(async (res) => {
                if (!res.ok) throw new Error(`Brevo rejected the mail: ${res.status} ${await res.text()}`)
                done(null, await res.json())
            })
            .catch(done)
    },
})
