import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const requiredKeys = Object.keys(firebaseConfig)
export const missingFirebaseKeys = requiredKeys.filter((key) => !firebaseConfig[key])
export const isFirebaseConfigured = missingFirebaseKeys.length === 0

if (!isFirebaseConfigured) {
  console.warn(`Firebase 환경변수가 비어 있습니다: ${missingFirebaseKeys.join(', ')}`)
}

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null
export const db = app ? getFirestore(app) : null
