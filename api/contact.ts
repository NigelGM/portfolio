// Receives a message from the contact form and emails it to me.
// The email key and my address live only in the host's environment settings. Neither is sent to the browser or stored in this repository.

// The host prepares this file on its own, so it describes the one Node feature it uses instead of relying on extra packages.
declare const process: { env: Record<string, string | undefined> }

const FROM = 'Portfolio <onboarding@resend.dev>' // Resend's shared address. It can only write to the account owner.
const TOPICS = ['Job Opportunity', 'Project', 'Enquiries']
const MAX_BODY = 12_000
const WINDOW = 10 * 60 * 1000
const PER_VISITOR = 3 // messages per visitor in each window
const PER_SERVER = 20 // messages from everyone in each window

// Kept in memory, so it covers one running copy of this function. A rate limit in the host's firewall should back it up.
const recent = new Map<string, number[]>()

function tooMany(who: string, limit: number, now: number) {
  const times = (recent.get(who) ?? []).filter((t) => now - t < WINDOW)
  if (times.length >= limit) return true
  recent.set(who, [...times, now])
  if (recent.size > 2000) for (const [key, value] of recent) if (now - value[value.length - 1] > WINDOW) recent.delete(key)
  return false
}

const reply = (status: number, error?: string) =>
  Response.json(error ? { error } : { ok: true }, { status, headers: { 'Cache-Control': 'no-store' } })

/** One line of plain text: no line breaks or hidden characters that could forge parts of the email. */
const line = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/[\p{C}\p{Z}]+/gu, ' ').trim().slice(0, max + 1) : ''

const sameSite = (request: Request) => {
  try {
    return new URL(request.headers.get('origin') ?? '').host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  if (!sameSite(request)) return reply(403, 'Not allowed')
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, 'Not allowed')
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return reply(413, 'Too long')

  let data: Record<string, unknown>
  try {
    const raw = await request.text()
    if (raw.length > MAX_BODY) return reply(413, 'Too long')
    data = JSON.parse(raw)
    if (!data || typeof data !== 'object') throw new Error()
  } catch {
    return reply(400, 'Not readable')
  }

  if (data.website) return reply(200) // Only bots fill in the hidden field. Let them think it worked.

  const topic = TOPICS.find((t) => t === data.topic)
  const name = line(data.name, 100)
  const email = line(data.email, 200)
  const message = typeof data.message === 'string' ? data.message.replace(/\r\n?/g, '\n').replace(/[^\P{C}\n\t]/gu, '').trim() : ''
  if (!topic || !name || name.length > 100 || email.length > 200 || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(email) || !message || message.length > 5000) {
    return reply(400, 'Please check the form')
  }

  const now = Date.now()
  const visitor = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (tooMany(`visitor ${visitor}`, PER_VISITOR, now) || tooMany('everyone', PER_SERVER, now)) return reply(429, 'Too many messages')

  const key = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO
  if (!key || !to) {
    console.error('Missing setting:', key ? 'CONTACT_TO' : 'RESEND_API_KEY')
    return reply(503, 'Not set up')
  }

  try {
    // Plain text only, and always to me: visitors can't choose the recipient or add a design.
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [to],
        reply_to: email,
        subject: `[Portfolio] ${topic} from ${name}`,
        text: `Topic: ${topic}\nName: ${name}\nEmail: ${email}\n\n${message}\n\n--\nSent from the contact form on your portfolio. The name and email are what the visitor typed, so check them before you trust them.`,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!sent.ok) {
      console.error('Resend refused the message:', sent.status)
      return reply(502, 'Not delivered')
    }
    return reply(200)
  } catch {
    console.error('Resend could not be reached')
    return reply(502, 'Not delivered')
  }
}
