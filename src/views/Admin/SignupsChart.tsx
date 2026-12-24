import React, { useCallback, useState } from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Button } from '../../components/shadcn/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../components/shadcn/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '../../components/shadcn/chart'
import { Skeleton } from '../../components/shadcn/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/shadcn/table'
import { getSignups, type SignupPeriod } from './adminApi'
import { LoadError } from './DashboardParts'
import { useAdminData } from './useAdminData'

const periods = {
  week: {
    button: 'Settimane',
    description: 'Ultime 12 settimane, quella in corso è parziale.',
    short: { day: 'numeric', month: 'short' },
    long: (date: string) => `Settimana dal ${date}`,
    full: { day: 'numeric', month: 'long', year: 'numeric' },
  },
  month: {
    button: 'Mesi',
    description: 'Ultimi 12 mesi, quello in corso è parziale.',
    short: { month: 'short' },
    long: (date: string) => date,
    full: { month: 'long', year: 'numeric' },
  },
} satisfies Record<SignupPeriod, object>

const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T00:00`).toLocaleDateString('it-IT', options)

const SignupsChart: React.FC = () => {
  const [period, setPeriod] = useState<SignupPeriod>('week')
  // The data travels with its period, so the labels always match the bars.
  const load = useCallback(
    async () => ({ period, rows: await getSignups(period) }),
    [period],
  )
  const { data, loading, failed } = useAdminData(load)
  const shown = periods[data?.period ?? period]
  const rows = data?.rows.map(({ period_start, signups }) => ({
    short: format(period_start, shown.short as Intl.DateTimeFormatOptions),
    full: shown.long(
      format(period_start, shown.full as Intl.DateTimeFormatOptions),
    ),
    signups,
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Nuovi utenti</h2>
        </CardTitle>
        <CardDescription>{shown.description}</CardDescription>
        <CardAction className="flex gap-1">
          {(Object.keys(periods) as SignupPeriod[]).map((key) => (
            <Button
              key={key}
              size="sm"
              variant={key === period ? 'default' : 'outline'}
              aria-pressed={key === period}
              onClick={() => setPeriod(key)}
            >
              {periods[key].button}
            </Button>
          ))}
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {failed && <LoadError />}
        {!rows && !failed && <Skeleton className="h-60 bg-accent" />}
        {rows && (
          <>
            <ChartContainer
              config={{ signups: { label: 'Nuovi utenti' } }}
              className={`h-60 w-full aspect-auto transition-opacity ${loading ? 'opacity-50' : ''}`}
            >
              <BarChart data={rows} margin={{ left: 0, right: 0, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="short"
                  tickLine={false}
                  axisLine={false}
                  interval="equidistantPreserveStart"
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  width={28}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(_, items) => items[0]?.payload.full}
                    />
                  }
                />
                <Bar
                  dataKey="signups"
                  fill="var(--link)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                  isAnimationActive={false}
                />
              </BarChart>
            </ChartContainer>
            <details>
              <summary className="cursor-pointer text-link w-fit">
                Vedi come tabella
              </summary>
              <Table className="mt-2 max-w-sm">
                <TableHeader>
                  <TableRow>
                    <TableHead>Periodo</TableHead>
                    <TableHead className="text-right">Nuovi utenti</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map(({ full, signups }) => (
                    <TableRow key={full}>
                      <TableCell>{full}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {signups}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </details>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default SignupsChart
