import React, { useState } from 'react'
import { supabaseAdmin } from '../../lib/supabaseAdmin'
import Typography from '../../components/Ui/Typography'
import { errorText } from './adminAuth'
import { ErrorMessage, Field, PrimaryButton } from './FormParts'

const SignIn: React.FC<{ onDone: () => Promise<void> }> = ({ onDone }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setPending(true)
    setError('')
    const { error } = await supabaseAdmin.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) setError(errorText(error))
    else await onDone()
    setPending(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Typography variant="h1" bold className="text-3xl">
        Accedi
      </Typography>
      <Field
        label="Email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Field
        label="Password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <PrimaryButton disabled={pending}>
        {pending ? 'Accesso in corso…' : 'Accedi'}
      </PrimaryButton>
    </form>
  )
}

export default SignIn
