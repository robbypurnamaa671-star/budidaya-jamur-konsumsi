// Data the user creates. Built-in educational content lives in src/data and is
// never stored in the database, so app updates can improve it freely.
// Every record has a unique id and createdAt/updatedAt timestamps (ISO strings).
// Dates without time are 'YYYY-MM-DD' in the device's local time zone.

export interface Stamped {
  id: string
  createdAt: string
  updatedAt: string
}

export type HouseCondition = 'baik' | 'perlu-perbaikan' | 'sedang-dibersihkan' | 'tidak-aktif'

/** Kumbung: a mushroom house / growing room. */
export interface MushroomHouse extends Stamped {
  name: string
  speciesId: string
  lengthM: number | null
  widthM: number | null
  capacity: number | null
  startDate: string
  description: string
  condition: HouseCondition
  archived: boolean
}

/** Baglog statuses, in process order. */
export const BAG_STATUSES = ['persiapan', 'sterilisasi', 'inokulasi', 'inkubasi', 'siap', 'produksi', 'tidak-produktif', 'kontaminasi', 'selesai'] as const
export type BagStatus = (typeof BAG_STATUSES)[number]
export type BagCounts = Record<BagStatus, number>

/** A batch of baglogs made or bought together. */
export interface BaglogBatch extends Stamped {
  code: string
  speciesId: string
  houseId: string
  /** Snapshot so lists still read well if the kumbung is deleted. */
  houseName: string
  total: number
  origin: 'buat' | 'beli'
  madeDate: string
  inoculationDate: string
  incubationDate: string
  spawnSource: string
  cost: number
  notes: string
  /** Overall stage of the batch, set by the user. */
  status: BagStatus
  /** How many bags are in each status. Always sums to `total`. */
  counts: BagCounts
  /** Bags marked not productive before they ever reached production (counted as failed). */
  failedEarly: number
  archived: boolean
}

export interface BaglogStatusRecord extends Stamped {
  batchId: string
  date: string
  kind: 'buat' | 'status' | 'pindah' | 'ubah'
  from: BagStatus | ''
  to: BagStatus | ''
  qty: number
  note: string
}

export type AirFlow = 'baik' | 'cukup' | 'kurang'
export type LightLevel = 'gelap' | 'redup' | 'cukup' | 'terang'
export type MediaCondition = 'normal' | 'terlalu-basah' | 'terlalu-kering' | 'bermasalah'

export interface EnvironmentalRecord extends Stamped {
  houseId: string
  /** Local date-time 'YYYY-MM-DDTHH:mm'. */
  at: string
  tempC: number | null
  humidity: number | null
  airflow: AirFlow | ''
  light: LightLevel | ''
  media: MediaCondition | ''
  note: string
}

export const ACTIVITY_TYPES = ['persiapan-media', 'sterilisasi', 'inokulasi', 'cek-inkubasi', 'kelembapan', 'cek-kontaminasi', 'perawatan', 'panen', 'pembersihan', 'lainnya'] as const
export type ActivityType = (typeof ACTIVITY_TYPES)[number]
export type Priority = 'rendah' | 'sedang' | 'tinggi'

/** Scheduled farming activity; `remind` makes it a local reminder. */
export interface FarmingActivity extends Stamped {
  title: string
  type: ActivityType
  date: string
  time: string
  houseId: string
  batchId: string
  note: string
  priority: Priority
  done: boolean
  doneAt: string
  remind: boolean
  /** Minutes before `time` to notify. */
  remindBefore: number
  /** Repeat: none, every day, every N days ('n' uses repeatEvery). Repeating creates the next one when done. */
  repeat: 'none' | 'daily' | 'weekly' | 'n'
  repeatEvery: number
}

export type Quality = 'A' | 'B' | 'C'

/** Actual harvest. Estimates are never stored here. */
export interface HarvestRecord extends Stamped {
  date: string
  speciesId: string
  houseId: string
  houseName: string
  batchId: string
  batchCode: string
  bags: number
  /** Weight in grams (the UI accepts g, kg or a custom unit converted to grams). */
  grams: number
  quality: Quality
  pricePerKg: number
  note: string
  /** Linked income transaction (created when the user chooses to record the sale). */
  incomeId: string
}

export type TxType = 'modal' | 'pengeluaran' | 'pemasukan'

export interface Transaction extends Stamped {
  type: TxType
  category: string
  amount: number
  date: string
  houseId: string
  houseName: string
  batchId: string
  batchCode: string
  note: string
  /** Set when the income came from a harvest record. */
  harvestId: string
}

export interface JournalEntry extends Stamped {
  title: string
  date: string
  body: string
  houseId: string
  batchId: string
  tags: string[]
  photoIds: string[]
}

export interface PhotoRecord {
  id: string
  blob: Blob
  type: string
  createdAt: string
}

export interface CalculatorHistory extends Stamped {
  calc: string
  title: string
  summary: string
  inputs: Record<string, string>
}

/** Reading progress / favourites for built-in content. id = `${kind}:${contentId}`. */
export interface ContentProgress {
  id: string
  read: boolean
  readAt: string
  favorite: boolean
  updatedAt: string
}

export const COLLECTIONS = ['houses', 'batches', 'statusRecords', 'envRecords', 'activities', 'harvests', 'transactions', 'journals', 'calcHistory', 'progress'] as const
export type CollectionName = (typeof COLLECTIONS)[number]

export interface AppData {
  houses: MushroomHouse[]
  batches: BaglogBatch[]
  statusRecords: BaglogStatusRecord[]
  envRecords: EnvironmentalRecord[]
  activities: FarmingActivity[]
  harvests: HarvestRecord[]
  transactions: Transaction[]
  journals: JournalEntry[]
  calcHistory: CalculatorHistory[]
  progress: ContentProgress[]
}

export interface Prefs {
  onboarded: boolean
  name: string
  theme: 'system' | 'light' | 'dark'
  fontSize: 'small' | 'normal' | 'large'
  remindersOn: boolean
  weightUnit: 'kg' | 'g'
  customUnitName: string
  customUnitGrams: number
  defaultPricePerKg: number
  reduceMotion: boolean
  lastBackupAt: string
}
