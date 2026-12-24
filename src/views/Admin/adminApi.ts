import { supabaseAdmin } from '../../lib/supabaseAdmin'

// Reads of the dashboard, one per SQL function. The functions live in the
// animio-app repo (supabase/migrations/*_admin_dashboard.sql): keep these
// types in step with what they return.

export type Overview = {
  users_total: number
  users_new_7d: number
  users_new_30d: number
  users_tracked: number // users with at least one row in app_installations
  users_active_7d: number
  users_active_30d: number
  installations_total: number
  pets_total: number
  visits_total: number
  medications_total: number
  notes_total: number
}

export type SignupPeriod = 'week' | 'month'
export type Signups = { period_start: string; signups: number }[]

export type Count = { label: string | null; count: number }

export type InstallationStats = {
  total: number
  by_platform: Count[]
  by_app_version: Count[]
  by_os_version: Count[]
  by_device: Count[]
  by_language: Count[]
}

export type ContentStats = {
  users_with_pets: number
  pets_per_user: number
  visits_per_user: number
  medications_per_user: number
  notes_per_user: number
  by_species: Count[]
  by_visit_type: Count[]
}

export type AdminUser = {
  user_id: string
  email: string | null
  providers: string[]
  created_at: string
  last_sign_in_at: string | null
  last_seen_at: string | null
  // Of the installation used last, null when there is none.
  platform: string | null
  os_version: string | null
  device: string | null
  language: string | null
  app_version: string | null
  pets_count: number
  installations_count: number
  total_count: number
}

export type UserMedication = {
  id: number
  name: string | null
  dosage: string | null
  frequency: string | null
  start_date: string | null
  end_date: string | null
}

export type UserPet = {
  id: number
  name: string | null
  species: string | null
  breed: string | null
  gender: string | null
  birth_date: string | null
  weight: number | null
  created_at: string
  notes: number // how many: the texts are private
  last_note_at: string | null
  visits: { id: number; type: string | null; date: string | null }[]
  medications: UserMedication[]
}

export type UserDetail = {
  email: string | null
  providers: string[]
  created_at: string
  last_sign_in_at: string | null
  installations: {
    platform: string
    os_version: string | null
    device: string | null
    app_version: string | null
    language: string | null
    first_seen_at: string
    last_seen_at: string
  }[]
  pets: UserPet[]
}

export const USERS_PAGE_SIZE = 25

const call = async <T>(name: string, args?: object): Promise<T> => {
  const { data, error } = await supabaseAdmin.rpc(name, args)
  if (error) throw error
  return data as T
}

export const getOverview = () => call<Overview>('admin_overview')

export const getSignups = (period: SignupPeriod) =>
  call<Signups>('admin_signups', { p_period: period, p_count: 12 })

export const getInstallationStats = () =>
  call<InstallationStats>('admin_installations_stats')

export const getContentStats = () => call<ContentStats>('admin_content_stats')

// Filter value for users whose phone, language or version is not known.
export const NOT_KNOWN = 'none'

export type UserSort =
  'email' | 'created_at' | 'last_sign_in_at' | 'last_seen_at' | 'pets_count'

// '' in a filter means everyone. The dates are numbers of days: '7' is
// "within the last 7 days".
export const noUserFilters = {
  provider: '',
  created: '',
  signIn: '',
  seen: '',
  platform: '',
  language: '',
  version: '',
}
export type UserFilters = typeof noUserFilters

export type UserQuery = {
  search: string
  page: number
  sort: UserSort
  descending: boolean
  filters: UserFilters
}

const days = (value: string) => (value ? Number(value) : undefined)

export const getUsers = ({
  search,
  page,
  sort,
  descending,
  filters,
}: UserQuery) =>
  call<AdminUser[]>('admin_users', {
    p_search: search,
    p_limit: USERS_PAGE_SIZE,
    p_offset: page * USERS_PAGE_SIZE,
    p_sort: sort,
    p_descending: descending,
    p_provider: filters.provider || undefined,
    p_created_days: days(filters.created),
    p_sign_in_days: days(filters.signIn),
    p_seen_days: days(filters.seen),
    p_platform: filters.platform || undefined,
    p_language: filters.language || undefined,
    p_version: filters.version || undefined,
  })

// Null when there is no such user. The database records each call.
export const getUserDetail = (userId: string) =>
  call<UserDetail | null>('admin_user_detail', { p_user_id: userId })

// Same path as in the app (animio-app, api/images.ts). Not every pet has one.
export const petPhotoUrl = (petId: number) =>
  supabaseAdmin.storage.from('pets-bucket').getPublicUrl(`avatar/${petId}.jpg`)
    .data.publicUrl

// The database refused: signed out elsewhere, role removed, code missing.
export const isAccessDenied = (error: unknown) =>
  (error as { code?: string } | null)?.code === '42501'
