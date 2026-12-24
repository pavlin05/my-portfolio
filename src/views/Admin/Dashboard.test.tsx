// @vitest-environment happy-dom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Dashboard from './Dashboard'

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }))

vi.mock('../../lib/supabaseAdmin', () => ({
  supabaseAdmin: {
    rpc,
    storage: {
      from: () => ({
        getPublicUrl: (path: string) => ({ data: { publicUrl: `/${path}` } }),
      }),
    },
  },
}))

type Answer = { data: unknown; error: unknown }
const ok = (data: unknown): Answer => ({ data, error: null })

const user = (email: string, total_count = 1) => ({
  user_id: email,
  email,
  providers: ['google'],
  created_at: '2026-11-01T10:00:00Z',
  last_sign_in_at: null,
  last_seen_at: null,
  app_version: null,
  pets_count: 0,
  installations_count: 0,
  total_count,
})

let answers: Record<string, (_args: any) => Answer | Promise<Answer>>

const openTab = (name: string) => {
  const tab = screen.getByRole('tab', { name })
  fireEvent.mouseDown(tab, { button: 0 })
  fireEvent.click(tab)
}

const search = (value: string) =>
  fireEvent.change(screen.getByLabelText('Cerca per email'), {
    target: { value },
  })

const renderDashboard = (path = '/animio/admin', onDenied = () => {}) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Dashboard onDenied={onDenied} />
    </MemoryRouter>,
  )

describe('Dashboard', () => {
  beforeEach(() => {
    answers = {
      admin_overview: () => ok({ users_total: 53, users_tracked: 0 }),
      admin_signups: () => ok([{ period_start: '2026-12-21', signups: 4 }]),
      admin_content_stats: () =>
        ok({
          users_with_pets: 2,
          by_species: [
            { label: 'dog', count: 3 },
            { label: null, count: 1 },
          ],
          by_visit_type: [],
        }),
      admin_installations_stats: () =>
        ok({
          total: 2,
          by_platform: [{ label: 'ios', count: 2 }],
          by_app_version: [
            { label: '2.0.0', count: 1 },
            { label: null, count: 1 },
          ],
          by_os_version: [],
          by_device: [],
          by_language: [],
        }),
      admin_users: () => ok([user('anna@example.test')]),
    }
    rpc.mockReset()
    rpc.mockImplementation(async (name: string, args: unknown) =>
      answers[name](args),
    )
  })
  afterEach(cleanup)

  it('shows the totals and loads a section only when it is opened', async () => {
    renderDashboard()
    expect(await screen.findByText('53')).toBeTruthy()
    expect(rpc).not.toHaveBeenCalledWith('admin_content_stats', undefined)

    openTab('Contenuti')
    expect(await screen.findByText('Cane')).toBeTruthy()
    expect(screen.getByText('Non identificato')).toBeTruthy()
    expect(screen.getByText('(75%)')).toBeTruthy()
    expect(screen.getByText('Ancora nessun dato.')).toBeTruthy()
  })

  it('counts the users without data as not identified', async () => {
    answers.admin_overview = () => ok({ users_total: 10, users_tracked: 2 })
    renderDashboard()
    openTab('Installazioni')
    const row = (title: string) =>
      screen
        .getByRole('heading', { name: title })
        .closest('[data-slot=card]')!
        .querySelector('li:last-child')!.textContent
    await screen.findByText('iOS')
    expect(row('Piattaforma')).toBe('Non identificato8 (80%)')
    // One installation did not send its version: it is added to them.
    expect(row("Versione dell'app")).toBe('Non identificato9 (90%)')
  })

  it('checks the access again when the database refuses', async () => {
    answers.admin_overview = () => ({ data: null, error: { code: '42501' } })
    const onDenied = vi.fn()
    renderDashboard('/animio/admin', onDenied)
    await waitFor(() => expect(onDenied).toHaveBeenCalled())
  })

  it('says when the data cannot be read, and refreshes it', async () => {
    answers.admin_overview = () => ({ data: null, error: { code: '' } })
    const onDenied = vi.fn()
    renderDashboard('/animio/admin', onDenied)
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(onDenied).not.toHaveBeenCalled()

    answers.admin_overview = () => ok({ users_total: 54 })
    fireEvent.click(screen.getByRole('button', { name: 'Aggiorna' }))
    expect(await screen.findByText('54')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('ignores a late answer to an older search', async () => {
    let answerOld: (_answer: Answer) => void = () => {}
    answers.admin_users = ({ p_search }) => {
      if (p_search === 'old')
        return new Promise((resolve) => (answerOld = resolve))
      return ok([user(`${p_search || 'all'}@example.test`)])
    }
    renderDashboard()
    openTab('Utenti')
    await screen.findByText('all@example.test')

    const searched = (p_search: string) =>
      waitFor(() =>
        expect(rpc).toHaveBeenCalledWith(
          'admin_users',
          expect.objectContaining({ p_search }),
        ),
      )
    search('old')
    await searched('old')
    search('new')
    await screen.findByText('new@example.test')

    answerOld(ok([user('old@example.test')]))
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.getByText('new@example.test')).toBeTruthy()
    expect(screen.queryByText('old@example.test')).toBeNull()
  })

  it('filters and sorts the users from the column headers', async () => {
    renderDashboard()
    openTab('Utenti')
    await screen.findByText('anna@example.test')
    const choose = async (header: string, option: string) => {
      fireEvent.click(screen.getByRole('button', { name: header }))
      fireEvent.click(
        await screen.findByRole('menuitemradio', { name: option }),
      )
    }
    const asked = (args: object) =>
      waitFor(() =>
        expect(rpc).toHaveBeenLastCalledWith(
          'admin_users',
          expect.objectContaining(args),
        ),
      )

    await choose('Versione', '2.0.0')
    await asked({ p_version: '2.0.0', p_sort: 'created_at' })
    expect(
      await screen.findByRole('button', { name: 'Versione: 2.0.0' }),
    ).toBeTruthy()

    await choose('Iscrizione', 'Ultimi 30 giorni')
    await asked({ p_version: '2.0.0', p_created_days: 30 })
    await choose('Email', 'Dalla A alla Z')
    await asked({ p_sort: 'email', p_descending: false, p_created_days: 30 })

    fireEvent.click(screen.getByRole('button', { name: 'Togli i filtri' }))
    await asked({
      p_version: undefined,
      p_created_days: undefined,
      p_sort: 'email',
    })
  })

  it('opens the page of a user and goes back to the same list', async () => {
    answers.admin_user_detail = () =>
      ok({
        email: 'anna@example.test',
        providers: ['google'],
        created_at: '2026-11-01T10:00:00Z',
        last_sign_in_at: null,
        installations: [],
        pets: [
          {
            id: 1,
            name: 'Micia',
            species: 'cat',
            breed: null,
            gender: 'female',
            birth_date: null,
            weight: 4.5,
            created_at: '2026-11-01T10:00:00Z',
            notes: 2,
            last_note_at: null,
            visits: [{ id: 1, type: 'vaccine', date: '2026-11-02T10:00:00Z' }],
            medications: [
              {
                id: 1,
                name: 'Antibiotico',
                dosage: '1 ml',
                frequency: 'daily',
                start_date: '2026-11-02T10:00:00Z',
                end_date: null,
              },
            ],
          },
        ],
      })
    renderDashboard()
    openTab('Utenti')
    await screen.findByText('anna@example.test')
    search('anna')
    fireEvent.click(screen.getByRole('link', { name: 'anna@example.test' }))

    await screen.findByRole('heading', { name: 'anna@example.test' })
    for (const text of [
      'Animali (1)',
      'Micia',
      'Gatto',
      '4,5 kg',
      'Vaccinazione',
      'Antibiotico, 1 ml',
      'Telefoni (0)',
    ])
      expect(screen.getByText(text)).toBeTruthy()
    expect(rpc).toHaveBeenCalledWith('admin_user_detail', {
      p_user_id: 'anna@example.test',
    })

    // Pets without a photo get an icon.
    const photo = screen.getByRole('img', { name: 'Foto di Micia' })
    expect(photo.getAttribute('src')).toBe('/avatar/1.jpg')
    fireEvent.error(photo)
    expect(screen.queryByRole('img', { name: 'Foto di Micia' })).toBeNull()

    fireEvent.click(screen.getByRole('link', { name: 'Torna agli utenti' }))
    expect(screen.queryByText('Micia')).toBeNull()
    expect(
      (screen.getByLabelText('Cerca per email') as HTMLInputElement).value,
    ).toBe('anna')
  })

  it('says when the user of the address does not exist', async () => {
    answers.admin_user_detail = () => ok(null)
    renderDashboard('/animio/admin/users/nobody')
    expect(await screen.findByText('Questo utente non esiste.')).toBeTruthy()
  })

  it('goes back to the first page on a new search', async () => {
    answers.admin_users = ({ p_offset }) =>
      ok(
        Array.from({ length: 25 }, (_, i) =>
          user(`u${p_offset + i}@example.test`, 60),
        ),
      )
    renderDashboard()
    openTab('Utenti')
    expect(await screen.findByText('1–25 di 60')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Successivi' }))
    expect(await screen.findByText('26–50 di 60')).toBeTruthy()

    search('u')
    expect(await screen.findByText('1–25 di 60')).toBeTruthy()
    expect(rpc).toHaveBeenLastCalledWith(
      'admin_users',
      expect.objectContaining({ p_search: 'u', p_limit: 25, p_offset: 0 }),
    )
  })
})
