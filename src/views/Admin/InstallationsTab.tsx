import React from 'react'
import { getInstallationStats, getOverview } from './adminApi'
import { CountList, LoadError } from './DashboardParts'
import { languageLabel, osLabel, platformLabel } from './labels'
import { useAdminData } from './useAdminData'

// The installations, plus the users the database knows nothing about.
const load = async () => {
  const [stats, overview] = await Promise.all([
    getInstallationStats(),
    getOverview(),
  ])
  return {
    ...stats,
    unidentified: overview.users_total - overview.users_tracked,
  }
}

const InstallationsTab: React.FC = () => {
  const { data, failed } = useAdminData(load)

  return (
    <div className="flex flex-col gap-6">
      {failed && <LoadError />}
      <p className="text-muted-foreground">
        {data &&
          `Installazioni: ${data.total}. Utenti non identificati: ${data.unidentified}. `}
        «Non identificato» è chi non ha ancora aperto una versione dell&apos;app
        che invia questi dati (dalla 2.1.0). Un utente può avere più
        installazioni.
      </p>
      <div className="grid md:grid-cols-2 gap-4 items-start">
        <CountList
          unidentified={data?.unidentified}
          title="Piattaforma"
          counts={data?.by_platform}
          format={platformLabel}
        />
        <CountList
          unidentified={data?.unidentified}
          title="Versione dell'app"
          counts={data?.by_app_version}
        />
        <CountList
          unidentified={data?.unidentified}
          title="Sistema operativo"
          counts={data?.by_os_version}
          format={osLabel}
        />
        <CountList
          unidentified={data?.unidentified}
          title="Lingua"
          counts={data?.by_language}
          format={languageLabel}
        />
        <CountList
          unidentified={data?.unidentified}
          title="Dispositivo"
          counts={data?.by_device}
        />
      </div>
    </div>
  )
}

export default InstallationsTab
