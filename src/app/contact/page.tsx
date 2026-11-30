'use client'

import { useActionState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { submitLead, type FormState } from './actions'

const fields = [
  { name: 'name', label: 'Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: false },
  { name: 'company', label: 'Company', type: 'text', required: false },
  { name: 'budget', label: 'Budget', type: 'text', required: false },
]

const initialState: FormState = { ok: false, message: '' }

export default function ContactPage() {
  const [state, action, pending] = useActionState(submitLead, initialState)

  return (
    <main className="mx-auto w-full max-w-md space-y-6 p-8">
      <h1 className="text-2xl font-bold">Contact us</h1>
      <form action={action} className="space-y-4">
        {fields.map((field) => (
          <label key={field.name} className="block space-y-1">
            <span className="text-sm font-medium">{field.label}</span>
            <Input
              name={field.name}
              type={field.type}
              required={field.required}
              defaultValue={state.values?.[field.name] ?? ''}
            />
          </label>
        ))}
        <label className="block space-y-1">
          <span className="text-sm font-medium">Message</span>
          <textarea
            name="message"
            rows={4}
            maxLength={2000}
            defaultValue={state.values?.message ?? ''}
            className="w-full rounded-md border p-2 text-sm"
          />
        </label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Sending...' : 'Send'}
        </Button>
      </form>
      {state.message && (
        <p role="status" className={state.ok ? 'text-green-700' : 'text-red-600'}>
          {state.message}
        </p>
      )}
    </main>
  )
}