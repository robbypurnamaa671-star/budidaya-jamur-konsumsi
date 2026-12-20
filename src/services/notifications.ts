// Local reminders for scheduled activities. Nothing is scheduled until the user
// turns reminders on (Profil → Pengaturan) and grants permission, and only
// activities with "Ingatkan saya" switched on are scheduled. Nothing leaves the device.
import { Capacitor } from '@capacitor/core'
import { LocalNotifications, type LocalNotificationSchema } from '@capacitor/local-notifications'
import { parseDay } from '../lib/date'
import type { FarmingActivity, Prefs } from '../types/models'

const native = () => Capacitor.isNativePlatform()
export const notificationsSupported = native
const BASE = 5000 // ids 5000–5999 belong to this app's reminders
const MAX = 60

export async function permissionState(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
  if (!native()) return 'unsupported'
  try {
    const p = await LocalNotifications.checkPermissions()
    return p.display === 'granted' ? 'granted' : p.display === 'denied' ? 'denied' : 'prompt'
  } catch {
    return 'unsupported'
  }
}

export async function ensurePermission(): Promise<boolean> {
  if (!native()) return false
  try {
    let p = await LocalNotifications.checkPermissions()
    if (p.display !== 'granted') p = await LocalNotifications.requestPermissions()
    return p.display === 'granted'
  } catch {
    return false
  }
}

export function activityInstant(a: Pick<FarmingActivity, 'date' | 'time' | 'remindBefore'>): number {
  const d = parseDay(a.date)
  const [h, m] = (a.time || '07:00').split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d.getTime() - a.remindBefore * 60000
}

export interface Planned {
  at: number
  title: string
  body: string
}

/** Pure planner, also used by tests: the next MAX reminders that are switched on. */
export function planReminders(list: FarmingActivity[], prefs: Pick<Prefs, 'remindersOn'>, now: number, houseName: (id: string) => string): Planned[] {
  if (!prefs.remindersOn) return []
  return list
    .filter((a) => a.remind && !a.done && a.time)
    .map((a) => {
      const where = a.houseId ? houseName(a.houseId) : ''
      const when = a.remindBefore ? `${a.remindBefore >= 60 ? `${a.remindBefore / 60} jam` : `${a.remindBefore} menit`} lagi, pukul ${a.time}` : `Pukul ${a.time}`
      return { at: activityInstant(a), title: a.title, body: [when, where].filter(Boolean).join(' · ') + (a.note ? ` — ${a.note.slice(0, 80)}` : '') }
    })
    .filter((p) => p.at > now + 15000)
    .sort((a, b) => a.at - b.at)
    .slice(0, MAX)
}

let running: Promise<void> | null = null
export function syncReminders(list: FarmingActivity[], prefs: Prefs, houseName: (id: string) => string) {
  if (!native()) return Promise.resolve()
  const run = async () => {
    try {
      const pending = await LocalNotifications.getPending()
      const ours = pending.notifications.filter((n) => n.id >= BASE && n.id < BASE + 1000)
      if (ours.length) await LocalNotifications.cancel({ notifications: ours.map((n) => ({ id: n.id })) })
      const plan = planReminders(list, prefs, Date.now(), houseName)
      if (!plan.length) return
      if ((await LocalNotifications.checkPermissions()).display !== 'granted') return
      const items: LocalNotificationSchema[] = plan.map((p, i) => ({ id: BASE + i, title: p.title, body: p.body, schedule: { at: new Date(p.at), allowWhileIdle: true } }))
      await LocalNotifications.schedule({ notifications: items })
    } catch {
      /* reminders are optional */
    }
  }
  running = (running ?? Promise.resolve()).then(run)
  return running
}
