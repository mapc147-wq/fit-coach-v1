import { create } from 'zustand'
import { DEFAULT_DB } from '../lib/defaultData'
import { pushToCloud, subscribeToCloud } from '../lib/firebase'

const LOCAL_KEY = 'fce_react_1'
const TS_KEY = 'fce_react_ts'

function loadLocal() {
  try {
    const d = localStorage.getItem(LOCAL_KEY)
    return d ? JSON.parse(d) : null
  } catch { return null }
}

function saveLocal(db) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(db)) } catch {}
}

export const useStore = create((set, get) => ({
  // ── STATE ──
  DB: loadLocal() || DEFAULT_DB,
  afiliadoIdx: 0,
  syncStatus: 'offline', // connecting | synced | saving | offline | error
  unsub: null,

  // ── SELECTORS ──
  afiliado: () => get().DB[get().afiliadoIdx],

  // ── AFILIADO ──
  setAfiliadoIdx: (idx) => set({ afiliadoIdx: idx }),

  // ── DB MUTATIONS ──
  saveDB: (newDB) => {
    saveLocal(newDB)
    localStorage.setItem(TS_KEY, String(Date.now()))
    set({ DB: newDB })
    pushToCloud(newDB, (status) => set({ syncStatus: status }))
  },

  updateAfiliado: (updater) => {
    const { DB, afiliadoIdx, saveDB } = get()
    const newDB = DB.map((a, i) => i === afiliadoIdx ? { ...a, ...updater(a) } : a)
    saveDB(newDB)
  },

  addAfiliado: (afiliado) => {
    const { DB, saveDB } = get()
    const newDB = [...DB, afiliado]
    saveDB(newDB)
    set({ afiliadoIdx: newDB.length - 1 })
  },

  removeAfiliado: (idx) => {
    const { DB, saveDB } = get()
    if (DB.length <= 1) return
    const newDB = DB.filter((_, i) => i !== idx)
    saveDB(newDB)
    set({ afiliadoIdx: 0 })
  },

  // ── FIREBASE SYNC ──
  initSync: () => {
    const { unsub, DB } = get()
    if (unsub) unsub()

    set({ syncStatus: 'connecting' })

    const unsubscribe = subscribeToCloud(
      (remoteDB, remoteTS) => {
        const localTS = parseInt(localStorage.getItem(TS_KEY) || '0')
        if (remoteTS >= localTS) {
          saveLocal(remoteDB)
          localStorage.setItem(TS_KEY, String(remoteTS))
          set({ DB: remoteDB, syncStatus: 'synced' })
        } else {
          set({ syncStatus: 'synced' })
        }
      },
      (status) => set({ syncStatus: status })
    )

    set({ unsub: unsubscribe })

    // Push local data on first connect if cloud is empty
    pushToCloud(DB, (status) => set({ syncStatus: status }))
  },

  setSyncStatus: (syncStatus) => set({ syncStatus }),
}))
