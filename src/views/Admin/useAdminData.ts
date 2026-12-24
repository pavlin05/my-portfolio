import { createContext, useContext, useEffect, useState } from 'react'
import { isAccessDenied } from './adminApi'

// Given by the dashboard to all its sections.
export const DashboardContext = createContext({
  version: 0, // goes up when the user asks to refresh the data
  onDenied: () => {}, // checks the access again
})

type Result<T> = {
  load: () => Promise<T>
  version: number
  data?: T
  failed: boolean
}

// Runs "load" and gives its state. "load" must keep its identity between
// renders (a module function or useCallback): a new one loads again. While
// loading, the previous data stays; late answers to old requests are ignored.
export const useAdminData = <T>(load: () => Promise<T>) => {
  const { version, onDenied } = useContext(DashboardContext)
  const [result, setResult] = useState<Result<T> | null>(null)

  useEffect(() => {
    let active = true
    load().then(
      (data) => {
        if (active) setResult({ load, version, data, failed: false })
      },
      (error) => {
        if (!active) return
        setResult((old) => ({ load, version, data: old?.data, failed: true }))
        if (isAccessDenied(error)) onDenied()
      },
    )
    return () => {
      active = false
    }
  }, [load, version, onDenied])

  const loading = result?.load !== load || result.version !== version
  return { data: result?.data, loading, failed: !loading && !!result?.failed }
}
