// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  AuthApiError,
  AuthRetryableFetchError,
  AuthSessionMissingError,
} from '@supabase/supabase-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Admin from './Admin'

const { auth, dashboard } = vi.hoisted(() => ({
  dashboard: vi.fn(),
  auth: {
    getSession: vi.fn(),
    getUser: vi.fn(),
    signOut: vi.fn(),
    signInWithPassword: vi.fn(),
    onAuthStateChange: vi.fn(),
    mfa: {
      getAuthenticatorAssuranceLevel: vi.fn(),
      listFactors: vi.fn(),
      challengeAndVerify: vi.fn(),
      enroll: vi.fn(),
      unenroll: vi.fn(),
    },
  },
}))

vi.mock('../../lib/supabaseAdmin', () => ({ supabaseAdmin: { auth } }))
// Its own tests are in Dashboard.test.tsx.
vi.mock('./Dashboard', () => ({ default: dashboard }))
vi.mock('../../components/ThemeToggle/ThemeToggle', () => ({
  default: () => null,
}))

const totp = { id: 'f1', factor_type: 'totp', status: 'verified' }

const signedInAs = (
  role: string | undefined,
  aal: string,
  factors = [totp],
) => {
  auth.getSession.mockResolvedValue({ data: { session: {} }, error: null })
  auth.getUser.mockResolvedValue({
    data: { user: { app_metadata: { role }, factors } },
    error: null,
  })
  auth.mfa.getAuthenticatorAssuranceLevel.mockResolvedValue({
    data: { currentLevel: aal },
    error: null,
  })
}

const heading = (name: string) => screen.findByRole('heading', { name })

describe('Admin', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null })
    auth.signOut.mockResolvedValue({ error: null })
    auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: () => {} } },
    })
    dashboard.mockReturnValue('dati della dashboard')
  })
  afterEach(cleanup)

  it('asks to sign in without a session', async () => {
    render(<Admin />)
    expect(await heading('Accedi')).toBeTruthy()
    expect(dashboard).not.toHaveBeenCalled()
  })

  it.each([undefined, 'user'])('refuses the role %s', async (role) => {
    signedInAs(role, 'aal2')
    render(<Admin />)
    expect(await heading('Non autorizzato')).toBeTruthy()
    expect(dashboard).not.toHaveBeenCalled()
  })

  it('asks an admin without an authenticator to set it up', async () => {
    signedInAs('admin', 'aal1', [{ ...totp, status: 'unverified' }])
    render(<Admin />)
    expect(await heading('Attiva il codice a 2 fattori')).toBeTruthy()
    expect(dashboard).not.toHaveBeenCalled()
  })

  it('asks an admin for the code, then shows the data', async () => {
    signedInAs('admin', 'aal1')
    auth.mfa.listFactors.mockResolvedValue({
      data: { all: [totp], totp: [totp] },
      error: null,
    })
    auth.mfa.challengeAndVerify.mockImplementation(async () => {
      signedInAs('admin', 'aal2')
      return { error: null }
    })
    render(<Admin />)
    expect(await heading('Codice di verifica')).toBeTruthy()
    expect(dashboard).not.toHaveBeenCalled()

    const code = screen.getByLabelText('Codice a 6 cifre')
    fireEvent.change(code, { target: { value: '123 456' } })
    fireEvent.submit(code.closest('form')!)

    expect(await screen.findByText('dati della dashboard')).toBeTruthy()
    expect(auth.mfa.challengeAndVerify).toHaveBeenCalledWith({
      factorId: 'f1',
      code: '123456',
    })
  })

  it('explains wrong credentials', async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: new AuthApiError('Invalid', 400, 'invalid_credentials'),
    })
    render(<Admin />)
    await heading('Accedi')
    fireEvent.submit(screen.getByLabelText('Email').closest('form')!)
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Email o password non corretti.',
    )
  })

  it('goes back to sign in when the session was revoked', async () => {
    signedInAs('admin', 'aal2')
    auth.getUser.mockResolvedValue({
      data: { user: null },
      error: new AuthSessionMissingError(),
    })
    render(<Admin />)
    expect(await heading('Accedi')).toBeTruthy()
  })

  it('offers a retry, not a sign-out, when Supabase is unreachable', async () => {
    signedInAs('admin', 'aal2')
    auth.getUser.mockResolvedValue({
      data: { user: null },
      error: new AuthRetryableFetchError('offline', 0),
    })
    render(<Admin />)
    expect(await screen.findByRole('button', { name: 'Riprova' })).toBeTruthy()
    expect(auth.signOut).not.toHaveBeenCalled()
  })

  it('signs out of this session only', async () => {
    signedInAs('admin', 'aal2')
    render(<Admin />)
    fireEvent.click(await screen.findByRole('button', { name: 'Esci' }))
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
  })
})
