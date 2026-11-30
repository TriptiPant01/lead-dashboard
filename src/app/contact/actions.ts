'use server'

export type FormState = {
  ok: boolean
  message: string
  values?: Record<string, string>
}

export async function submitLead(_prev: FormState, formData: FormData): Promise<FormState> {
  const read = (key: string, max: number) =>
    String(formData.get(key) ?? '').trim().slice(0, max)

  // Hidden spam trap: real visitors leave this empty
  if (read('website', 100)) return { ok: true, message: 'Thank you!' }

  const values = {
    name: read('name', 100),
    email: read('email', 200).toLowerCase(),
    phone: read('phone', 30),
    company: read('company', 100),
    budget: read('budget', 50),
    message: read('message', 2000),
  }
  const fail = (message: string) => ({ ok: false, message, values })

  if (!values.name || !values.email) return fail('Name and email are required.')

  const url = process.env.N8N_WEBHOOK_URL
  const secret = process.env.N8N_WEBHOOK_SECRET
  if (!url || !secret) return fail('The form is not set up yet.')

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-webhook-secret': secret },
      body: JSON.stringify(values),
      signal: AbortSignal.timeout(60000),
    })
    const result = await res.json().catch(() => null)
    console.log('n8n response:', res.status, result?.message ?? result?.error)

    const accepted = ['Lead saved', 'Lead already exists']
    if (!res.ok || !accepted.includes(result?.message)) {
      return fail('Something went wrong. Please try again.')
    }
    return { ok: true, message: 'Thank you! We received your details.' }
  } catch (error) {
    console.error('n8n request failed:', error)
    return fail('Could not send the form. Please try again.')
  }
}