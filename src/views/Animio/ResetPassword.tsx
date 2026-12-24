import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import Typography from '../../components/Ui/Typography'
import { Button } from '../../components/shadcn/button'
import { Input } from '../../components/shadcn/input'
import { Label } from '../../components/shadcn/label'
import useQueryLang from '../../hooks/useQueryLang.ts'
import { useTranslation } from 'react-i18next'

const ResetPassword: React.FC = () => {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [canReset, setCanReset] = useState(false)
  const { t } = useTranslation()
  useQueryLang()

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event) => {
        if (event === 'PASSWORD_RECOVERY') {
          setCanReset(true)
        }
      },
    )

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleReset = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!canReset) {
      setMessage(t('animio.resetPassword.messages.invalid'))
      return
    }
    if (!password || password.length < 6) {
      setMessage(t('animio.resetPassword.messages.short'))
      return
    }
    if (password !== confirm) {
      setMessage(t('animio.resetPassword.messages.mismatch'))
      return
    }

    const { error } = await supabase.auth.updateUser({ password })

    if (error) {
      setMessage(`${t('animio.resetPassword.messages.error')} ${error.message}`)
    } else {
      setMessage(t('animio.resetPassword.messages.success'))
      setPassword('')
      setConfirm('')
    }
  }

  return (
    <main className="max-w-md mx-auto px-6 py-12">
      <title>{t('animio.resetPassword.title')}</title>
      <meta name="robots" content="noindex" />
      <Typography variant="h1" className="font-bold mb-4">
        {t('animio.resetPassword.title')}
      </Typography>
      <Typography variant="p" className="mb-6 leading-relaxed">
        {t('animio.resetPassword.description')}
      </Typography>

      <form onSubmit={handleReset} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">
            {t('animio.resetPassword.newPassword')}
          </Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            className="h-11"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="confirm">
            {t('animio.resetPassword.confirmPassword')}
          </Label>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            className="h-11"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <Button type="submit" size="lg">
          {t('animio.resetPassword.button')}
        </Button>
      </form>

      {message && (
        <p role="status" className="mt-4 text-base">
          {message}
        </p>
      )}
    </main>
  )
}

export default ResetPassword
