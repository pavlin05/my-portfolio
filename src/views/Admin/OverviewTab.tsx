import React from 'react'
import { getOverview } from './adminApi'
import { LoadError, StatGrid, StatTile } from './DashboardParts'
import SignupsChart from './SignupsChart'
import { useAdminData } from './useAdminData'

const OverviewTab: React.FC = () => {
  const { data, failed } = useAdminData(getOverview)
  const tracked = data && `su ${data.users_tracked} utenti identificati`

  return (
    <div className="flex flex-col gap-6">
      {failed && <LoadError />}
      <StatGrid>
        <StatTile label="Utenti" value={data?.users_total} />
        <StatTile
          label="Nuovi in 30 giorni"
          value={data?.users_new_30d}
          hint={data && `${data.users_new_7d} negli ultimi 7`}
        />
        <StatTile
          label="Attivi in 7 giorni"
          value={data?.users_active_7d}
          hint={tracked}
        />
        <StatTile
          label="Attivi in 30 giorni"
          value={data?.users_active_30d}
          hint={tracked}
        />
        <StatTile label="Animali" value={data?.pets_total} />
        <StatTile label="Visite" value={data?.visits_total} />
        <StatTile label="Farmaci" value={data?.medications_total} />
        <StatTile label="Note" value={data?.notes_total} />
      </StatGrid>
      <SignupsChart />
    </div>
  )
}

export default OverviewTab
