import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { supabaseAdmin } from '../../lib/supabaseAdmin'
import Logo from '../../components/Logo/Logo'
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle'
import Typography from '../../components/Ui/Typography'
import { getAdminStep, signOut, type AdminStep } from './adminAuth'
import { Button } from '../../components/shadcn/button'
import { Card } from '../../components/shadcn/card'
import MfaCode from './MfaCode'
import MfaSetup from './MfaSetup'
import SignIn from './SignIn'
import { PrimaryButton } from './FormParts'

// Downloaded after the sign-in: it brings the chart library with it.
const Dashboard = lazy(() => import('./Dashboard'))

// Private Animio dashboard. Only the owner uses it, so its texts are in
// Italian and not in the translation files.
const Admin: React.FC = () => {
  const [step, setStep] = useState<AdminStep | 'loading' | 'error'>('loading')

  const refresh = useCallback(
    () => getAdminStep().then(setStep, () => setStep('error')),
    [],
  )

  useEffect(() => {
    void refresh()
    const { data } = supabaseAdmin.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setStep('signIn')
    })
    return () => data.subscription.unsubscribe()
  }, [refresh])

  const handleSignOut = async () => {
    const { error } = await signOut()
    if (error) setStep('error')
  }

  const signedIn = step !== 'signIn' && step !== 'loading'

  return (
    <div lang="it" className="flex flex-col min-h-screen">
      <title>Animio admin</title>
      <meta name="robots" content="noindex" />
      <header className="bg-secondary transition-colors duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 h-16">
          <div className="flex items-center gap-2">
            <Logo className="w-7 h-7" />
            <span className="font-display text-xl font-bold text-secondary-foreground">
              Animio admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            {signedIn && (
              <Button variant="link" onClick={handleSignOut}>
                Esci
              </Button>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {step === 'ready' ? (
        <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <Suspense
            fallback={<Typography role="status">Caricamento…</Typography>}
          >
            <Dashboard onDenied={refresh} />
          </Suspense>
        </main>
      ) : (
        <main className="w-full max-w-md mx-auto px-4 py-12">
          <Card className="p-6 text-base">
            {step === 'loading' && (
              <Typography role="status">Caricamento…</Typography>
            )}
            {step === 'signIn' && <SignIn onDone={refresh} />}
            {step === 'mfaSetup' && <MfaSetup onDone={refresh} />}
            {step === 'mfaCode' && <MfaCode onDone={refresh} />}
            {step === 'denied' && (
              <div className="flex flex-col gap-4">
                <Typography variant="h1" bold className="text-3xl">
                  Non autorizzato
                </Typography>
                <Typography>Questo account non è un amministratore.</Typography>
              </div>
            )}
            {step === 'error' && (
              <div className="flex flex-col gap-5">
                <Typography role="alert">
                  Supabase non risponde. Controlla la connessione e riprova.
                </Typography>
                <PrimaryButton type="button" onClick={refresh}>
                  Riprova
                </PrimaryButton>
              </div>
            )}
          </Card>
        </main>
      )}
    </div>
  )
}

export default Admin
