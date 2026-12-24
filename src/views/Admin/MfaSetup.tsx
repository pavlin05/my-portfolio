import React, { useState } from 'react'
import { supabaseAdmin } from '../../lib/supabaseAdmin'
import Typography from '../../components/Ui/Typography'
import { errorText } from './adminAuth'
import { CodeField, ErrorMessage, PrimaryButton } from './FormParts'

type Factor = { id: string; qrCode: string; secret: string }

// First sign-in: links an authenticator app to the admin account.
const MfaSetup: React.FC<{ onDone: () => Promise<void> }> = ({ onDone }) => {
  const [factor, setFactor] = useState<Factor | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const createFactor = async () => {
    const { mfa } = supabaseAdmin.auth
    // A setup left halfway keeps its name taken: remove it first.
    const factors = await mfa.listFactors()
    if (factors.error) return factors.error
    for (const { id, status } of factors.data.all) {
      if (status === 'verified') continue
      const { error } = await mfa.unenroll({ factorId: id })
      if (error) return error
    }

    const { data, error } = await mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Animio admin',
      issuer: 'Animio admin',
    })
    if (error) return error
    setFactor({
      id: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
    })
    return null
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setPending(true)
    setError('')
    if (!factor) {
      const error = await createFactor()
      if (error) setError(errorText(error))
    } else {
      const { error } = await supabaseAdmin.auth.mfa.challengeAndVerify({
        factorId: factor.id,
        code,
      })
      if (error) {
        setError(errorText(error))
        setCode('')
      } else await onDone()
    }
    setPending(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Typography variant="h1" bold className="text-3xl">
        Attiva il codice a 2 fattori
      </Typography>
      {factor ? (
        <>
          <Typography>
            Inquadra il QR code con un&apos;app di autenticazione, poi scrivi il
            codice che ti mostra.
          </Typography>
          {/* White behind the code, or it cannot be scanned in dark mode. */}
          <img
            src={factor.qrCode}
            alt="QR code per l'app di autenticazione"
            width={200}
            height={200}
            className="self-center bg-white p-3 rounded-md"
          />
          <Typography variant="span" as="p">
            Non riesci a inquadrarlo? Inserisci questa chiave nell&apos;app:{' '}
            <code className="font-mono break-all">{factor.secret}</code>
          </Typography>
          <CodeField value={code} onChange={setCode} />
        </>
      ) : (
        <Typography>
          Serve un&apos;app come Google Authenticator sul telefono. La colleghi
          una volta sola; poi a ogni accesso ti chiederò il suo codice.
        </Typography>
      )}
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <PrimaryButton disabled={pending}>
        {factor ? 'Attiva' : 'Mostra il QR code'}
      </PrimaryButton>
    </form>
  )
}

export default MfaSetup
