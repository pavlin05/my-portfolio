import React from 'react'
import { getContentStats } from './adminApi'
import { CountList, LoadError, StatGrid, StatTile } from './DashboardParts'
import { speciesLabel, visitTypeLabel } from './labels'
import { useAdminData } from './useAdminData'

const ContentTab: React.FC = () => {
  const { data, failed } = useAdminData(getContentStats)

  return (
    <div className="flex flex-col gap-6">
      {failed && <LoadError />}
      <StatGrid>
        <StatTile
          label="Animali per utente"
          value={data?.pets_per_user}
          hint={data && `${data.users_with_pets} utenti ne hanno almeno uno`}
        />
        <StatTile label="Visite per utente" value={data?.visits_per_user} />
        <StatTile
          label="Farmaci per utente"
          value={data?.medications_per_user}
        />
        <StatTile label="Note per utente" value={data?.notes_per_user} />
      </StatGrid>
      <div className="grid md:grid-cols-2 gap-4 items-start">
        <CountList
          title="Animali per specie"
          counts={data?.by_species}
          format={speciesLabel}
        />
        <CountList
          title="Visite per tipo"
          counts={data?.by_visit_type}
          format={visitTypeLabel}
        />
      </div>
    </div>
  )
}

export default ContentTab
