import { App as CapApp } from '@capacitor/app'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Keyboard } from '@capacitor/keyboard'
import { BookOpen, House, Sprout, UserRound, Wheat } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { HashRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router'
import { TermHost } from './components/common'
import { ConfirmHost, Toasts } from './components/ui'
import Home from './features/home/HomeScreen'
import Onboarding from './features/onboarding/Onboarding'
import { popBackHandler } from './services/back'
import { syncReminders } from './services/notifications'
import { getData, getPrefs, houseName, useData, usePrefs, useStorageError } from './services/store'
import { cx } from './lib/util'

const loaders = {
  Belajar: () => import('./features/learn/LearnHub'),
  Stages: () => import('./features/learn/StagesScreen'),
  Stage: () => import('./features/learn/StageScreen'),
  Lesson: () => import('./features/learn/LessonScreen'),
  Species: () => import('./features/learn/SpeciesList'),
  SpeciesDetail: () => import('./features/learn/SpeciesDetail'),
  Problems: () => import('./features/learn/ProblemList'),
  ProblemDetail: () => import('./features/learn/ProblemDetail'),
  Articles: () => import('./features/learn/ArticleList'),
  Article: () => import('./features/learn/ArticleScreen'),
  Simulasi: () => import('./features/learn/SimulationScreen'),
  Glossary: () => import('./features/learn/GlossaryScreen'),
  Favorites: () => import('./features/learn/FavoritesScreen'),
  Budidaya: () => import('./features/farm/FarmHub'),
  Houses: () => import('./features/farm/HouseList'),
  HouseForm: () => import('./features/farm/HouseForm'),
  HouseDetail: () => import('./features/farm/HouseDetail'),
  Batches: () => import('./features/farm/BatchList'),
  BatchForm: () => import('./features/farm/BatchForm'),
  BatchDetail: () => import('./features/farm/BatchDetail'),
  Env: () => import('./features/farm/EnvScreen'),
  EnvForm: () => import('./features/farm/EnvForm'),
  Schedule: () => import('./features/schedule/ScheduleScreen'),
  ActivityForm: () => import('./features/schedule/ActivityForm'),
  Journal: () => import('./features/journal/JournalList'),
  JournalForm: () => import('./features/journal/JournalForm'),
  JournalView: () => import('./features/journal/JournalView'),
  Calcs: () => import('./features/calc/CalcList'),
  Calc: () => import('./features/calc/CalcScreen'),
  Panen: () => import('./features/harvest/HarvestHub'),
  HarvestForm: () => import('./features/harvest/HarvestForm'),
  Stats: () => import('./features/harvest/StatsScreen'),
  Finance: () => import('./features/finance/FinanceScreen'),
  TxForm: () => import('./features/finance/TxForm'),
  Profil: () => import('./features/profile/ProfileScreen'),
  Settings: () => import('./features/profile/SettingsScreen'),
  Data: () => import('./features/profile/DataScreen'),
  History: () => import('./features/profile/HistoryScreen'),
  About: () => import('./features/profile/AboutScreen'),
}
const L = Object.fromEntries(Object.entries(loaders).map(([k, v]) => [k, lazy(v)])) as unknown as { [K in keyof typeof loaders]: React.LazyExoticComponent<React.ComponentType> }

const starts = (p: string, ...xs: string[]) => xs.some((x) => p === x || p.startsWith(x + '/'))
const TABS = [
  { to: '/', label: 'Beranda', icon: House, match: (p: string) => p === '/' },
  { to: '/belajar', label: 'Belajar', icon: BookOpen, match: (p: string) => starts(p, '/belajar') },
  { to: '/budidaya', label: 'Budidaya', icon: Sprout, match: (p: string) => starts(p, '/budidaya', '/kalkulator') },
  { to: '/panen', label: 'Panen', icon: Wheat, match: (p: string) => starts(p, '/panen', '/keuangan') },
  { to: '/profil', label: 'Profil', icon: UserRound, match: (p: string) => starts(p, '/profil') },
]
const ROOTS = new Set(TABS.map((t) => t.to))
/** Form screens hide the bottom bar so the keyboard and save button have room. */
const FULLSCREEN = [/\/baru$/, /\/edit$/, /^\/budidaya\/kondisi\/catat/]

function useAppearance() {
  const { theme, fontSize, reduceMotion } = usePrefs()
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#142019' : '#f8f6ef')
      if (Capacitor.isNativePlatform()) SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  useEffect(() => {
    const root = document.documentElement
    for (const s of ['small', 'large']) root.classList.toggle(`fs-${s}`, fontSize === s)
    root.classList.toggle('reduce-motion', reduceMotion)
  }, [fontSize, reduceMotion])
}

function useAndroidBack() {
  const nav = useNavigate()
  const loc = useLocation()
  const path = useRef(loc.pathname)
  useEffect(() => {
    path.current = loc.pathname
  }, [loc.pathname])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const sub = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (popBackHandler()) return
      const p = path.current
      if (p === '/') CapApp.exitApp()
      else if (ROOTS.has(p) || !canGoBack) nav('/', { replace: true })
      else nav(-1)
    })
    return () => {
      sub.then((s) => s.remove())
    }
  }, [nav])
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const a = Keyboard.addListener('keyboardWillShow', () => setOpen(true))
    const b = Keyboard.addListener('keyboardWillHide', () => setOpen(false))
    return () => {
      a.then((h) => h.remove())
      b.then((h) => h.remove())
    }
  }, [])
  return open
}

/** Keep scheduled reminders in step with activities and settings; refresh on resume. */
function useReminderSync() {
  const activities = useData((d) => d.activities)
  const { remindersOn } = usePrefs()
  useEffect(() => {
    const t = setTimeout(() => syncReminders(getData().activities, getPrefs(), (id) => houseName(id)), 500)
    return () => clearTimeout(t)
  }, [activities, remindersOn])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const sub = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) syncReminders(getData().activities, getPrefs(), (id) => houseName(id))
    })
    return () => {
      sub.then((h) => h.remove())
    }
  }, [])
}

function BottomNav({ hidden }: { hidden: boolean }) {
  const { pathname } = useLocation()
  if (hidden || FULLSCREEN.some((r) => r.test(pathname))) return null
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-bg/95 backdrop-blur" aria-label="Navigasi utama">
      <div className="mx-auto flex max-w-3xl">
        {TABS.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <Link key={to} to={to} replace={ROOTS.has(pathname)} aria-current={active ? 'page' : undefined} className={cx('flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 py-1 text-[0.6875rem] font-semibold', active ? 'text-accent-strong' : 'text-muted')}>
              <span className={cx('flex h-8 w-full max-w-14 items-center justify-center rounded-full transition', active && 'bg-accent-soft')}>
                <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span className="max-w-full truncate px-0.5">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function Shell() {
  const { onboarded } = usePrefs()
  useAppearance()
  useAndroidBack()
  useReminderSync()
  const kb = useKeyboardOpen()
  const storageError = useStorageError()
  const loc = useLocation()
  useEffect(() => {
    const t = setTimeout(() => Object.values(loaders).forEach((l) => l().catch(() => {})), 1500)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
  return (
    <div className="px-safe min-h-full">
      {storageError && (
        <div role="alert" className="pt-safe fixed inset-x-0 top-0 z-40 bg-danger px-4 py-2 text-center text-sm text-white">
          Gagal menyimpan ke memori perangkat. Kosongkan sebagian ruang, lalu buat cadangan di Profil.
        </div>
      )}
      <Suspense fallback={<div className="p-8 text-center text-muted">Memuat…</div>}>
        {/* Keyed by path so screens reset their state when only a route param changes. */}
        <Routes key={loc.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/belajar" element={<L.Belajar />} />
          <Route path="/belajar/panduan" element={<L.Stages />} />
          <Route path="/belajar/panduan/:stage" element={<L.Stage />} />
          <Route path="/belajar/materi/:id" element={<L.Lesson />} />
          <Route path="/belajar/jamur" element={<L.Species />} />
          <Route path="/belajar/jamur/:id" element={<L.SpeciesDetail />} />
          <Route path="/belajar/masalah" element={<L.Problems />} />
          <Route path="/belajar/masalah/:id" element={<L.ProblemDetail />} />
          <Route path="/belajar/bisnis" element={<L.Articles />} />
          <Route path="/belajar/tips" element={<L.Articles />} />
          <Route path="/belajar/artikel/:id" element={<L.Article />} />
          <Route path="/belajar/simulasi" element={<L.Simulasi />} />
          <Route path="/belajar/glosarium" element={<L.Glossary />} />
          <Route path="/belajar/favorit" element={<L.Favorites />} />
          <Route path="/budidaya" element={<L.Budidaya />} />
          <Route path="/budidaya/kumbung" element={<L.Houses />} />
          <Route path="/budidaya/kumbung/baru" element={<L.HouseForm />} />
          <Route path="/budidaya/kumbung/:id" element={<L.HouseDetail />} />
          <Route path="/budidaya/kumbung/:id/edit" element={<L.HouseForm />} />
          <Route path="/budidaya/batch" element={<L.Batches />} />
          <Route path="/budidaya/batch/baru" element={<L.BatchForm />} />
          <Route path="/budidaya/batch/:id" element={<L.BatchDetail />} />
          <Route path="/budidaya/batch/:id/edit" element={<L.BatchForm />} />
          <Route path="/budidaya/kondisi" element={<L.Env />} />
          <Route path="/budidaya/kondisi/catat" element={<L.EnvForm />} />
          <Route path="/budidaya/kondisi/catat/:id" element={<L.EnvForm />} />
          <Route path="/budidaya/jadwal" element={<L.Schedule />} />
          <Route path="/budidaya/jadwal/baru" element={<L.ActivityForm />} />
          <Route path="/budidaya/jadwal/:id/edit" element={<L.ActivityForm />} />
          <Route path="/budidaya/jurnal" element={<L.Journal />} />
          <Route path="/budidaya/jurnal/baru" element={<L.JournalForm />} />
          <Route path="/budidaya/jurnal/:id" element={<L.JournalView />} />
          <Route path="/budidaya/jurnal/:id/edit" element={<L.JournalForm />} />
          <Route path="/kalkulator" element={<L.Calcs />} />
          <Route path="/kalkulator/:id" element={<L.Calc />} />
          <Route path="/panen" element={<L.Panen />} />
          <Route path="/panen/baru" element={<L.HarvestForm />} />
          <Route path="/panen/:id/edit" element={<L.HarvestForm />} />
          <Route path="/panen/statistik" element={<L.Stats />} />
          <Route path="/keuangan" element={<L.Finance />} />
          <Route path="/keuangan/baru" element={<L.TxForm />} />
          <Route path="/keuangan/:id/edit" element={<L.TxForm />} />
          <Route path="/profil" element={<L.Profil />} />
          <Route path="/profil/pengaturan" element={<L.Settings />} />
          <Route path="/profil/data" element={<L.Data />} />
          <Route path="/profil/riwayat" element={<L.History />} />
          <Route path="/profil/tentang" element={<L.About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <BottomNav hidden={kb} />
      <ConfirmHost />
      <TermHost />
      <Toasts />
      {!onboarded && <Onboarding />}
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
