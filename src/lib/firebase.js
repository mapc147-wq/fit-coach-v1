import { initializeApp } from 'firebase/app'
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyDHDwRTRu3-qTZfTvCFajLMWXKE6wh4po8",
  authDomain: "fit-coach-app-9875b.firebaseapp.com",
  projectId: "fit-coach-app-9875b",
  storageBucket: "fit-coach-app-9875b.firebasestorage.app",
  messagingSenderId: "770756979582",
  appId: "1:770756979582:web:c4dd1e761ebe94e995212f"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)

export const DB_DOC = 'fitcoach/data'

let saveTimer = null

export function pushToCloud(data, onStatus) {
  clearTimeout(saveTimer)
  onStatus?.('saving')
  saveTimer = setTimeout(async () => {
    try {
      await setDoc(doc(db, 'fitcoach', 'data'), {
        DB: data,
        updatedAt: Date.now(),
        updatedBy: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop'
      })
      onStatus?.('synced')
    } catch (e) {
      console.warn('Firebase push error:', e)
      onStatus?.('error')
    }
  }, 800)
}

export function subscribeToCloud(callback, onStatus) {
  onStatus?.('connecting')
  return onSnapshot(
    doc(db, 'fitcoach', 'data'),
    (snap) => {
      if (snap.exists()) {
        const remote = snap.data()
        if (remote?.DB?.length > 0) callback(remote.DB, remote.updatedAt || 0)
      }
      onStatus?.('synced')
    },
    (err) => {
      console.warn('Firebase listen error:', err)
      onStatus?.('error')
    }
  )
}
