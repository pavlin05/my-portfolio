// Names shown in the dashboard. Species, visit types, sex and frequency are the
// ones of the app (animio-app, localization/it/translation.json).

export const UNIDENTIFIED = 'Non identificato'

const species: Record<string, string> = {
  dog: 'Cane',
  cat: 'Gatto',
  rabbit: 'Coniglio',
  hamster: 'Criceto',
  guinea_pig: "Porcellino d'India",
  parrot: 'Pappagallo',
  canary: 'Canarino',
  turtle: 'Tartaruga',
  fish: 'Pesce',
  ferret: 'Furetto',
  chinchilla: 'Cincillà',
  hedgehog: 'Riccio',
  mouse: 'Topo',
  rat: 'Ratto',
  lizard: 'Lucertola',
  snake: 'Serpente',
  frog: 'Rana',
  budgerigar: 'Cocorita',
  dove: 'Colomba',
  tortoise: 'Testuggine',
}

const visitTypes: Record<string, string> = {
  checkup: 'Visita di controllo',
  vaccine: 'Vaccinazione',
  surgery: 'Intervento chirurgico',
  dental: 'Igiene dentale',
  follow_up: 'Visita di follow-up',
  emergency: 'Emergenza',
  exam: 'Esame diagnostico',
  neutering: 'Sterilizzazione',
  therapy: 'Terapia',
  nutrition: 'Consulenza nutrizionale',
  behavior: 'Valutazione comportamentale',
  other: 'Altro',
}

const genders: Record<string, string> = {
  female: 'Femmina',
  male: 'Maschio',
}

const frequencies: Record<string, string> = {
  once: 'Una volta',
  daily: 'Giornaliero',
  weekly: 'Settimanale',
  monthly: 'Mensile',
  yearly: 'Annuale',
}

const platforms: Record<string, string> = {
  ios: 'iOS',
  android: 'Android',
  web: 'Web',
}

export const providers: Record<string, string> = {
  email: 'Email',
  google: 'Google',
  facebook: 'Facebook',
}

const languageNames = new Intl.DisplayNames('it', { type: 'language' })

export const speciesLabel = (code: string) => species[code] ?? code
export const visitTypeLabel = (code: string) => visitTypes[code] ?? code
export const genderLabel = (code: string) => genders[code] ?? code
export const frequencyLabel = (code: string) => frequencies[code] ?? code
export const platformLabel = (code: string) => platforms[code] ?? code
export const providerLabel = (code: string) => providers[code] ?? code

// "ios 19.1" -> "iOS 19.1"
export const osLabel = (os: string) =>
  os.replace(/^\w+/, (platform) => platformLabel(platform))

export const languageLabel = (code: string) => {
  try {
    const name = languageNames.of(code) ?? code
    return name.charAt(0).toUpperCase() + name.slice(1)
  } catch {
    return code // not a valid language code
  }
}

const number = new Intl.NumberFormat('it-IT')
const percent = new Intl.NumberFormat('it-IT', {
  style: 'percent',
  maximumFractionDigits: 0,
})
const date = new Intl.DateTimeFormat('it-IT', { dateStyle: 'medium' })

export const formatNumber = (value: number) => number.format(value)
export const formatPercent = (part: number, total: number) =>
  percent.format(total ? part / total : 0)
export const formatDate = (iso: string | null) =>
  iso ? date.format(new Date(iso)) : '–'
