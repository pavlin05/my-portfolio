import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/shadcn/badge'
import { Button } from '../../components/shadcn/button'
import { Input } from '../../components/shadcn/input'
import { Label } from '../../components/shadcn/label'
import { Skeleton } from '../../components/shadcn/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '../../components/shadcn/table'
import {
  getInstallationStats,
  getUsers,
  NOT_KNOWN,
  noUserFilters,
  USERS_PAGE_SIZE,
  type Count,
  type UserFilters,
  type UserQuery,
  type UserSort,
} from './adminApi'
import ColumnMenu, { type Option } from './ColumnMenu'
import { LoadError } from './DashboardParts'
import {
  formatDate,
  languageLabel,
  platformLabel,
  providerLabel,
  providers,
  UNIDENTIFIED,
} from './labels'
import { useAdminData } from './useAdminData'

const everyone: Option = { value: '', label: 'Tutti' }

const providerOptions = [
  everyone,
  ...Object.entries(providers).map(([value, label]) => ({ value, label })),
]

const periodOptions = [
  { value: '', label: 'Sempre' },
  ...['7', '30', '90'].map((days) => ({
    value: days,
    label: `Ultimi ${days} giorni`,
  })),
]

const dateOrder = [
  { value: 'desc', label: 'Dal più recente' },
  { value: 'asc', label: 'Dal meno recente' },
]
const emailOrder = [
  { value: 'asc', label: 'Dalla A alla Z' },
  { value: 'desc', label: 'Dalla Z alla A' },
]
const numberOrder = [
  { value: 'desc', label: 'Dal più alto' },
  { value: 'asc', label: 'Dal più basso' },
]

// The values found in the installations, plus the users without one.
const countOptions = (
  counts: Count[] | undefined,
  format = (label: string) => label,
): Option[] => [
  everyone,
  ...(counts ?? [])
    .flatMap(({ label }) => label ?? [])
    .map((value) => ({ value, label: format(value) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'it', { numeric: true })),
  { value: NOT_KNOWN, label: UNIDENTIFIED },
]

const NotKnown = () => (
  <span className="text-muted-foreground">{UNIDENTIFIED}</span>
)

const UsersTab: React.FC = () => {
  const [text, setText] = useState('')
  const [query, setQuery] = useState<UserQuery>({
    search: '',
    page: 0,
    sort: 'created_at',
    descending: true,
    filters: noUserFilters,
  })

  // Any change but the page itself starts again from the first page.
  const change = (changes: Partial<UserQuery>) =>
    setQuery((old) => ({ ...old, page: 0, ...changes }))

  // Search when the typing pauses.
  useEffect(() => {
    const timer = setTimeout(() => {
      const search = text.trim()
      setQuery((old) =>
        old.search === search ? old : { ...old, search, page: 0 },
      )
    }, 300)
    return () => clearTimeout(timer)
  }, [text])

  const load = useCallback(
    async () => ({ page: query.page, users: await getUsers(query) }),
    [query],
  )
  const { data, loading, failed } = useAdminData(load)
  const { data: stats } = useAdminData(getInstallationStats)
  const users = data?.users
  const total = users?.[0]?.total_count ?? 0
  const first = (data?.page ?? 0) * USERS_PAGE_SIZE + 1
  const last = first + (users?.length ?? 0) - 1

  // What a column header needs to sort by "sort" and to filter by "filter".
  const sortBy = (sort: UserSort, options: Option[]) => ({
    value: query.sort === sort ? (query.descending ? 'desc' : 'asc') : '',
    options,
    onChange: (order: string) => change({ sort, descending: order === 'desc' }),
  })
  const filterBy = (filter: keyof UserFilters, options: Option[]) => ({
    value: query.filters[filter],
    options,
    onChange: (value: string) =>
      change({ filters: { ...query.filters, [filter]: value } }),
  })
  const filtered = Object.values(query.filters).some(Boolean)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-2 w-full max-w-sm">
          <Label htmlFor="user-search">Cerca per email</Label>
          <Input
            id="user-search"
            type="search"
            autoComplete="off"
            className="h-10"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        {filtered && (
          <Button
            variant="outline"
            className="h-10"
            onClick={() => change({ filters: noUserFilters })}
          >
            Togli i filtri
          </Button>
        )}
      </div>

      {failed && <LoadError />}
      {!users && !failed && <Skeleton className="h-80" />}
      {users && (
        <>
          <div
            aria-busy={loading}
            className={`rounded-xl border transition-opacity ${loading ? 'opacity-50' : ''}`}
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <ColumnMenu
                    label="Email"
                    className="pl-4"
                    sort={sortBy('email', emailOrder)}
                  />
                  <ColumnMenu
                    label="Accede con"
                    filter={filterBy('provider', providerOptions)}
                  />
                  <ColumnMenu
                    label="Iscrizione"
                    sort={sortBy('created_at', dateOrder)}
                    filter={filterBy('created', periodOptions)}
                  />
                  <ColumnMenu
                    label="Ultimo login"
                    sort={sortBy('last_sign_in_at', dateOrder)}
                    filter={filterBy('signIn', periodOptions)}
                  />
                  <ColumnMenu
                    label="Ultimo uso"
                    sort={sortBy('last_seen_at', dateOrder)}
                    filter={filterBy('seen', periodOptions)}
                  />
                  <ColumnMenu
                    label="Telefono"
                    filter={filterBy(
                      'platform',
                      countOptions(stats?.by_platform, platformLabel),
                    )}
                  />
                  <ColumnMenu
                    label="Lingua"
                    filter={filterBy(
                      'language',
                      countOptions(stats?.by_language, languageLabel),
                    )}
                  />
                  <ColumnMenu
                    label="Versione"
                    filter={filterBy(
                      'version',
                      countOptions(stats?.by_app_version),
                    )}
                  />
                  <ColumnMenu
                    label="Animali"
                    className="pr-4 text-right"
                    sort={sortBy('pets_count', numberOrder)}
                  />
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.user_id} className="relative">
                    <TableCell className="pl-4 font-medium">
                      {/* Its ::after covers the row, so a click anywhere opens it. */}
                      <Link
                        to={`/animio/admin/users/${user.user_id}`}
                        className="text-link after:absolute after:inset-0"
                      >
                        {user.email ?? 'Senza email'}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {user.providers.map((provider) => (
                          <Badge key={provider} variant="outline">
                            {providerLabel(provider)}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(user.created_at)}</TableCell>
                    <TableCell>{formatDate(user.last_sign_in_at)}</TableCell>
                    <TableCell>{formatDate(user.last_seen_at)}</TableCell>
                    <TableCell>
                      {user.platform ? (
                        <>
                          {user.device ?? UNIDENTIFIED}
                          <span className="block text-xs text-muted-foreground">
                            {platformLabel(user.platform)} {user.os_version}
                          </span>
                        </>
                      ) : (
                        <NotKnown />
                      )}
                    </TableCell>
                    <TableCell>
                      {user.language ? (
                        languageLabel(user.language)
                      ) : (
                        <NotKnown />
                      )}
                    </TableCell>
                    <TableCell>{user.app_version ?? <NotKnown />}</TableCell>
                    <TableCell className="pr-4 text-right tabular-nums">
                      {user.pets_count}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {users.length === 0 && (
              <p className="p-4 text-muted-foreground">
                Nessun utente trovato.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-muted-foreground">
              {total > 0 && `${first}–${last} di ${total}`}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={loading || query.page === 0}
                onClick={() => change({ page: query.page - 1 })}
              >
                Precedenti
              </Button>
              <Button
                variant="outline"
                disabled={loading || last >= total}
                onClick={() => change({ page: query.page + 1 })}
              >
                Successivi
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Clicca su un&apos;intestazione per ordinare o filtrare, su un utente
            per il dettaglio. «{UNIDENTIFIED}» è chi non ha ancora aperto una
            versione dell&apos;app che invia questi dati (dalla 2.1.0).
          </p>
        </>
      )}
    </div>
  )
}

export default UsersTab
