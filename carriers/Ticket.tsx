'use client'

import { useId, useState, type FormEvent } from 'react'
import { again, errors as notes, signup } from '@/content/forms'
import { buttons } from '@/content/site'
import { SIGNUP_OPEN, SIGNUP_URL, sendSignup } from '@/forms/send'
import { checkSignup, type ErrorKey, type SignupValues } from '@/forms/validate'
import { Stamp } from './Stamp'

type FieldName = keyof SignupValues
type State =
  | { at: 'filling' }
  | { at: 'sending' }
  | { at: 'failed' }
  | { at: 'received'; number: string | null; test: boolean }

const FIELDS: readonly { name: FieldName; type: string; inputMode?: 'numeric'; autoComplete: string }[] = [
  { name: 'name', type: 'text', autoComplete: 'name' },
  { name: 'mobile', type: 'tel', inputMode: 'numeric', autoComplete: 'tel-national' },
  { name: 'pin', type: 'text', inputMode: 'numeric', autoComplete: 'postal-code' },
]

/**
 * The sign-up slip: a kagaz ticket with a row of punched dots. Three fields, each a label that never
 * disappears over a dotted writing line. It is a real form first, so it still sends with script switched off.
 */
export function Ticket({ id, titleId, className = '' }: { id: string; titleId: string; className?: string }) {
  const fieldId = useId()
  const [state, setState] = useState<State>({ at: 'filling' })
  const [wrong, setWrong] = useState<Partial<Record<FieldName, ErrorKey>>>({})
  const done = state.at === 'received'
  const busy = state.at === 'sending'

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    if (data.get('company')) return // a field no person sees: only a bot fills it in
    const result = checkSignup({
      name: String(data.get('name') ?? ''),
      mobile: String(data.get('mobile') ?? ''),
      pin: String(data.get('pin') ?? ''),
    })
    if (!result.ok) {
      setWrong(result.errors)
      const first = FIELDS.find((field) => result.errors[field.name])
      if (first) form.querySelector<HTMLInputElement>(`[name="${first.name}"]`)?.focus()
      return
    }
    setWrong({})
    setState({ at: 'sending' })
    const outcome = await sendSignup(result.values)
    setState(outcome.ok ? { at: 'received', number: outcome.number, test: outcome.test } : { at: 'failed' })
  }

  const wrongFields = FIELDS.filter((field) => wrong[field.name])

  // Nowhere to send a sign-up to: no fields are offered, so nobody writes a number that cannot be kept.
  if (!SIGNUP_OPEN) {
    return (
      <div id={id} className={`ticket ${className}`} role="group" aria-labelledby={titleId} data-ticket>
        <h2 id={titleId} className="ticket-title">
          <span lang="hi">{signup.title.hi}</span> <span className="e">{signup.title.en}</span>
        </h2>
        <p>{signup.closed}</p>
      </div>
    )
  }

  return (
    <form
      id={id}
      className={`ticket ${className}`}
      method="post"
      action={SIGNUP_URL || undefined}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby={titleId}
      data-ticket
    >
      <h2 id={titleId} className="ticket-title">
        <span lang="hi">{signup.title.hi}</span> <span className="e">{signup.title.en}</span>
      </h2>
      <p>{signup.intro}</p>

      {/* errors are also listed at the top of the ticket, for screen readers */}
      <div className="sr-only" role="alert">
        {wrongFields.map((field) => (
          <span key={field.name}>
            {signup.fields[field.name].en}: {notes[wrong[field.name]!]}{' '}
          </span>
        ))}
      </div>

      {FIELDS.map((field) => {
        const label = signup.fields[field.name]
        const error = wrong[field.name]
        return (
          <label key={field.name} className="field">
            <span className="l">
              <span lang="hi">{label.hi}</span> / {label.en}
            </span>
            <input
              id={`${fieldId}-${field.name}-field`}
              name={field.name}
              type={field.type}
              inputMode={field.inputMode}
              autoComplete={field.autoComplete}
              readOnly={done || busy}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${fieldId}-${field.name}` : undefined}
            />
            {error ? (
              <span className="note-err" id={`${fieldId}-${field.name}`}>
                <span lang="hi">{again}</span> {notes[error]}
              </span>
            ) : null}
          </label>
        )
      })}
      <input className="sr-only" type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {done ? (
        <div className="receipt" role="status">
          <div>
            <div className="number">{state.test ? 'TEST' : state.number ? `NO. ${state.number}` : ''}</div>
            <p>{state.test ? signup.testOnly : signup.receipt.line}</p>
          </div>
          <Stamp top={signup.receipt.stamp.top} mid={signup.receipt.stamp.mid} ink="neel" className="landed" />
        </div>
      ) : (
        <>
          {state.at === 'failed' ? (
            <p className="note-err" role="alert">
              <span lang="hi">{again}</span> {signup.failed}
            </p>
          ) : null}
          <p className="small">{signup.purpose}</p>
          <div className="send">
            <button type="submit" className="btn main" disabled={busy}>
              <span className="h" lang="hi">
                {buttons.send.hi}
              </span>{' '}
              <span className="e">{buttons.send.en}</span>
            </button>
          </div>
        </>
      )}
    </form>
  )
}
