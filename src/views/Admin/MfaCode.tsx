import React, { useState } from 'react'
import { supabaseAdmin } from '../../lib/supabaseAdmin'
import Typography from '../../components/Ui/Typography'
import { errorText } from './adminAuth'
import { CodeField, ErrorMessage, PrimaryButton } from './FormParts'

// Second step of every sign-in after the first one.
const MfaCode: React.FC<{ onDone: () => Promise<void> }> = ({ onDone }) => {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const verify = async () => {
    const { mfa } = supabaseAdmin.auth
    const factors = await mfa.listFactors()
    if (factors.error) return factors.error
    const [factor] = factors.data.totp
    if (!factor) return null
    return (await mfa.challengeAndVerify({ factorId: factor.id, code })).error
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setPending(true)
    setError('')
    const error = await verify()
    if (error) {
      setError(errorText(error))
      setCode('')
    } else await onDone()
    setPending(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Typography variant="h1" bold className="text-3xl">
        Codice di verifica
      </Typography>
      <Typography>
        Apri la tua app di autenticazione e scrivi il codice di «Animio admin».
      </Typography>
      <CodeField value={code} onChange={setCode} />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <PrimaryButton disabled={pending}>
        {pending ? 'Verifica in corso…' : 'Verifica'}
      </PrimaryButton>
    </form>
  )
}

export default MfaCode
