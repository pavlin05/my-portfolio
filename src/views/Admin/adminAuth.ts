import {
  isAuthApiError,
  isAuthRetryableFetchError,
  type AuthError,
} from '@supabase/supabase-js'
import { supabaseAdmin } from '../../lib/supabaseAdmin'

// What the admin area shows. This only picks the right screen: the data is
// protected by the SQL functions, which check the role and the second
// factor themselves (animio-app/supabase/migrations/*_admin_dashboard.sql).
export type AdminStep = 'signIn' | 'denied' | 'mfaSetup' | 'mfaCode' | 'ready'

const isTemporary = (error: AuthError) =>
  isAuthRetryableFetchError(error) ||
  (isAuthApiError(error) && (error.status === 429 || error.status >= 500))

// 'local' ends this session only; the default would also sign the user out
// of the Animio app on every device.
export const signOut = () => supabaseAdmin.auth.signOut({ scope: 'local' })

// Throws when Supabase cannot be reached, so the page can offer a retry.
export const getAdminStep = async (): Promise<AdminStep> => {
  const { data, error: sessionError } = await supabaseAdmin.auth.getSession()
  if (sessionError && isTemporary(sessionError)) throw sessionError
  if (!data.session) return 'signIn'

  // Asks the server: the role and the factors saved in the session may be old.
  const { data: userData, error } = await supabaseAdmin.auth.getUser()
  if (error) {
    if (isTemporary(error)) throw error
    await signOut()
    return 'signIn'
  }
  if (userData.user.app_metadata.role !== 'admin') return 'denied'

  const { data: level } =
    await supabaseAdmin.auth.mfa.getAuthenticatorAssuranceLevel()
  if (level?.currentLevel === 'aal2') return 'ready'

  const hasFactor = userData.user.factors?.some(
    (factor) => factor.factor_type === 'totp' && factor.status === 'verified',
  )
  return hasFactor ? 'mfaCode' : 'mfaSetup'
}

export const errorText = (error: AuthError) => {
  switch (error.code) {
    case 'invalid_credentials':
      return 'Email o password non corretti.'
    case 'mfa_verification_failed':
      return 'Codice non corretto o scaduto. Prova con quello nuovo.'
    case 'over_request_rate_limit':
      return 'Troppi tentativi. Aspetta qualche minuto e riprova.'
    default:
      return isTemporary(error)
        ? 'Supabase non risponde. Controlla la connessione e riprova.'
        : `Qualcosa è andato storto: ${error.message}`
  }
}
