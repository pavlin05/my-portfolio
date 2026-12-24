import React, { useCallback, useEffect, useRef, useState } from 'react'
import { FiArrowLeft } from 'react-icons/fi'
import { LuPawPrint } from 'react-icons/lu'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/shadcn/badge'
import { Card } from '../../components/shadcn/card'
import { Skeleton } from '../../components/shadcn/skeleton'
import Typography from '../../components/Ui/Typography'
import {
  getUserDetail,
  petPhotoUrl,
  type UserDetail,
  type UserMedication,
  type UserPet,
} from './adminApi'
import {
  formatDate,
  formatNumber,
  frequencyLabel,
  genderLabel,
  languageLabel,
  platformLabel,
  providerLabel,
  speciesLabel,
  UNIDENTIFIED,
  visitTypeLabel,
} from './labels'
import { useAdminData } from './useAdminData'

const Facts: React.FC<{ facts: [string, React.ReactNode][] }> = ({ facts }) => (
  <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-3">
    {facts.map(([label, value]) => (
      <div key={label} className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="wrap-anywhere">{value}</dd>
      </div>
    ))}
  </dl>
)

const Group: React.FC<{
  title: string
  empty: string
  children: React.ReactNode[]
}> = ({ title, empty, children }) => (
  <section className="flex flex-col gap-3">
    <h2 className="font-display text-xl font-bold text-heading">
      {title} ({children.length})
    </h2>
    {children.length === 0 && <p className="text-muted-foreground">{empty}</p>}
    {children}
  </section>
)

// Visits or medications of a pet.
const Rows: React.FC<{
  title: string
  empty: string
  children: React.ReactNode[]
}> = ({ title, empty, children }) => (
  <div className="flex flex-col gap-1 min-w-0">
    <h4 className="font-bold">
      {title} ({children.length})
    </h4>
    {children.length === 0 ? (
      <p className="text-muted-foreground">{empty}</p>
    ) : (
      <ul className="divide-y">{children}</ul>
    )}
  </div>
)

const medicationPeriod = (medication: UserMedication) => {
  const start = formatDate(medication.start_date)
  if (medication.frequency === 'once') return start
  return medication.end_date
    ? `${start} – ${formatDate(medication.end_date)}`
    : `Dal ${start}, senza data di fine`
}

const PetPhoto: React.FC<{ pet: UserPet }> = ({ pet }) => {
  const [missing, setMissing] = useState(false)
  const className = 'size-20 shrink-0 rounded-lg bg-muted'

  if (missing)
    return (
      <div className={`${className} grid place-items-center`}>
        <LuPawPrint aria-hidden className="size-8 text-muted-foreground" />
      </div>
    )
  return (
    <img
      src={petPhotoUrl(pet.id)}
      alt={`Foto di ${pet.name || 'un animale senza nome'}`}
      width={80}
      height={80}
      className={`${className} object-cover`}
      onError={() => setMissing(true)}
    />
  )
}

const Pet: React.FC<{ pet: UserPet }> = ({ pet }) => (
  <Card className="p-5 gap-5">
    <div className="flex items-center gap-4">
      <PetPhoto pet={pet} />
      <h3 className="min-w-0 font-display text-lg font-bold text-heading wrap-anywhere">
        {pet.name || 'Senza nome'}
      </h3>
    </div>
    <Facts
      facts={[
        ['Specie', pet.species ? speciesLabel(pet.species) : UNIDENTIFIED],
        ['Razza', pet.breed || '–'],
        ['Sesso', pet.gender ? genderLabel(pet.gender) : '–'],
        ['Data di nascita', formatDate(pet.birth_date)],
        ['Peso', pet.weight === null ? '–' : `${formatNumber(pet.weight)} kg`],
        ['Aggiunto il', formatDate(pet.created_at)],
        ['Note', pet.notes],
        ['Ultima nota', formatDate(pet.last_note_at)],
      ]}
    />
    <div className="grid md:grid-cols-2 gap-6">
      <Rows title="Visite" empty="Nessuna visita.">
        {pet.visits.map((visit) => (
          <li
            key={visit.id}
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2"
          >
            <span>{visit.type ? visitTypeLabel(visit.type) : 'Visita'}</span>
            <span className="flex items-center gap-2 text-muted-foreground">
              {visit.date && new Date(visit.date) > new Date() && (
                <Badge variant="outline">In programma</Badge>
              )}
              {formatDate(visit.date)}
            </span>
          </li>
        ))}
      </Rows>
      <Rows title="Farmaci" empty="Nessun farmaco.">
        {pet.medications.map((medication) => (
          <li key={medication.id} className="flex flex-col py-2">
            <span className="wrap-anywhere">
              {[medication.name, medication.dosage].filter(Boolean).join(', ')}
            </span>
            <span className="text-muted-foreground">
              {medication.frequency &&
                `${frequencyLabel(medication.frequency)} · `}
              {medicationPeriod(medication)}
            </span>
          </li>
        ))}
      </Rows>
    </div>
  </Card>
)

const Content: React.FC<{ user: UserDetail }> = ({ user }) => (
  <>
    <Card className="p-5">
      <Facts
        facts={[
          ['Accede con', user.providers.map(providerLabel).join(', ') || '–'],
          ['Iscrizione', formatDate(user.created_at)],
          ['Ultimo login', formatDate(user.last_sign_in_at)],
        ]}
      />
    </Card>
    <Group title="Animali" empty="Nessun animale.">
      {user.pets.map((pet) => (
        <Pet key={pet.id} pet={pet} />
      ))}
    </Group>
    <Group title="Telefoni" empty={`${UNIDENTIFIED}.`}>
      {user.installations.map((phone, index) => (
        <Card key={index} className="p-5 gap-4">
          <h3 className="font-bold">{phone.device ?? UNIDENTIFIED}</h3>
          <Facts
            facts={[
              [
                'Sistema',
                `${platformLabel(phone.platform)} ${phone.os_version ?? ''}`,
              ],
              ["Versione dell'app", phone.app_version ?? UNIDENTIFIED],
              ['Lingua', phone.language ? languageLabel(phone.language) : '–'],
              ['Primo uso', formatDate(phone.first_seen_at)],
              ['Ultimo uso', formatDate(phone.last_seen_at)],
            ]}
          />
        </Card>
      ))}
    </Group>
  </>
)

// One user with pets, visits and medications, to give support. The database
// records each time it is opened, and never returns note texts or microchips.
const UserPage: React.FC<{ userId: string }> = ({ userId }) => {
  const load = useCallback(() => getUserDetail(userId), [userId])
  const { data, failed } = useAdminData(load)
  const heading = useRef<HTMLHeadingElement>(null)

  // A new page for keyboard and screen readers too.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          to="/animio/admin"
          className="inline-flex items-center gap-1 self-start text-link hover:underline"
        >
          <FiArrowLeft aria-hidden />
          Torna agli utenti
        </Link>
        <h1
          ref={heading}
          tabIndex={-1}
          className="font-display text-2xl sm:text-3xl font-bold text-heading wrap-anywhere outline-none"
        >
          {data ? (data.email ?? 'Senza email') : 'Utente'}
        </h1>
        <Typography className="text-sm text-muted-foreground">
          Da aprire solo per dare assistenza: ogni apertura viene registrata.
        </Typography>
      </div>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          Non riesco a leggere i dati. Controlla la connessione e ricarica la
          pagina.
        </p>
      )}
      {data === undefined && !failed && <Skeleton className="h-80" />}
      {data === null && <p>Questo utente non esiste.</p>}
      {data && <Content user={data} />}
    </div>
  )
}

export default UserPage
