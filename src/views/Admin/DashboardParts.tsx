import React from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/shadcn/card'
import { Skeleton } from '../../components/shadcn/skeleton'
import type { Count } from './adminApi'
import { formatNumber, formatPercent, UNIDENTIFIED } from './labels'

export const StatTile: React.FC<{
  label: string
  value?: number
  hint?: string
}> = ({ label, value, hint }) => (
  <Card size="sm" className="gap-1 px-4">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="flex flex-col gap-1">
      {value === undefined ? (
        <Skeleton className="h-9 w-16 bg-accent" />
      ) : (
        <span className="font-display text-3xl font-bold text-heading">
          {formatNumber(value)}
        </span>
      )}
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </dd>
  </Card>
)

export const StatGrid: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4">{children}</dl>

export const LoadError: React.FC = () => (
  <p role="alert" className="text-sm text-destructive">
    Non riesco a leggere i dati. Controlla la connessione e premi «Aggiorna».
  </p>
)

const MAX_ROWS = 8

// Ranked counts, each with a bar as long as its share. The number and the
// share are written, so the list reads without the bars. Rows past the eighth
// are summed up. Missing values and "unidentified" (users who never sent the
// data) make one last grey row.
export const CountList: React.FC<{
  title: string
  description?: string
  counts?: Count[]
  unidentified?: number
  format?: (_label: string) => string
}> = ({
  title,
  description,
  counts,
  unidentified = 0,
  format = (label) => label,
}) => {
  const sum = (list: Count[]) =>
    list.reduce((total, { count }) => total + count, 0)

  const known = (counts ?? []).filter(({ label }) => label !== null)
  const missing = counts
    ? unidentified + sum(counts.filter(({ label }) => label === null))
    : 0
  const total = sum(known) + missing

  const rows = known.map(({ label, count }) => ({
    label: format(label!),
    count,
    bar: 'bg-link',
  }))
  const hidden = rows.length > MAX_ROWS ? rows.splice(MAX_ROWS - 1) : []
  if (hidden.length)
    rows.push({
      label: `Altri ${hidden.length}`,
      count: sum(hidden),
      bar: 'bg-link',
    })
  if (missing)
    rows.push({
      label: UNIDENTIFIED,
      count: missing,
      bar: 'bg-muted-foreground',
    })

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {!counts && <Skeleton className="h-24 bg-accent" />}
        {counts && rows.length === 0 && (
          <p className="text-muted-foreground">Ancora nessun dato.</p>
        )}
        <ul className="flex flex-col gap-3">
          {rows.map(({ label, count, bar }) => (
            <li key={label} className="flex flex-col gap-1">
              <div className="flex justify-between gap-4">
                <span className="min-w-0 break-words">{label}</span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-bold">{formatNumber(count)}</span>{' '}
                  <span className="text-muted-foreground">
                    ({formatPercent(count, total)})
                  </span>
                </span>
              </div>
              <div aria-hidden className="h-2 rounded-r bg-accent">
                <div
                  className={`h-full rounded-r ${bar}`}
                  style={{ width: `${(count / total) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
