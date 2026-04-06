import { useEffect, useMemo, useRef, useState } from 'react'
import {
  addDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import './App.css'
import AppCameraSheet from './components/CameraSheet'
import AuthScreen from './components/AuthScreen'
import HistoryCalendarModal from './components/HistoryCalendarModal'
import MainScreen from './components/MainScreen'
import { END_HOUR, START_HOUR } from './constants/app'
import { db, isFirebaseConfigured, missingFirebaseKeys } from './firebase'
import { uploadImage } from './services/cloudinary'
import { hashPin, isValidPin } from './utils/auth'
import { formatDateKey, formatTimeText } from './utils/date'
import { resizeImage } from './utils/image'
import { loadSavedProfile, saveSavedProfile } from './utils/storage'
import { buildPostsMapBySlot, sortUsers } from './utils/users'

const MAX_USERS = 6

const getFirebaseWarningText = () =>
  `Firebase 설정이 비어 있어 사용자를 불러올 수 없습니다. (${missingFirebaseKeys.join(', ')})`

function AppShell() {
  const fileInputRef = useRef(null)
  const [now, setNow] = useState(new Date())
  const [registeredUsers, setRegisteredUsers] = useState([])
  const [posts, setPosts] = useState([])
  const [savedProfile, setSavedProfile] = useState(() => loadSavedProfile())
  const [currentUser, setCurrentUser] = useState(null)
  const [authError, setAuthError] = useState('')
  const [isAuthLoading, setIsAuthLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false)
  const [isHistoryView, setIsHistoryView] = useState(false)
  const [historyDate, setHistoryDate] = useState(() => formatDateKey(new Date()))
  const [selectedSlot, setSelectedSlot] = useState(START_HOUR)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  const todayKey = useMemo(() => formatDateKey(now), [now])
  const firebaseWarningText = useMemo(() => getFirebaseWarningText(), [])
  const activeDateKey = isHistoryView ? historyDate : todayKey
  const activeDateText = activeDateKey.replaceAll('-', '.')

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      return undefined
    }

    const usersCollection = collection(db, 'users')
    const unsubscribe = onSnapshot(usersCollection, (snapshot) => {
      const nextUsers = sortUsers(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          name: doc.data().name,
          createdAtMs: doc.data().createdAtMs ?? 0,
        })),
      )

      setRegisteredUsers(nextUsers)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!currentUser || !isFirebaseConfigured || !db) {
      return undefined
    }

    const postsQuery = query(collection(db, 'posts'), where('date', '==', activeDateKey))
    const unsubscribe = onSnapshot(postsQuery, (snapshot) => {
      setPosts(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })),
      )
    })

    return () => unsubscribe()
  }, [activeDateKey, currentUser])

  const currentHour = now.getHours()
  const isWithinActiveHours = currentHour >= START_HOUR && currentHour <= END_HOUR
  const currentSlot = isWithinActiveHours ? currentHour : null
  const totalSlots = END_HOUR - START_HOUR + 1
  const visibleSlot = currentSlot ?? (currentHour < START_HOUR ? START_HOUR : END_HOUR)

  const usersToRender = useMemo(() => {
    if (!currentUser) {
      return []
    }

    if (registeredUsers.length === 0) {
      return [currentUser]
    }

    return registeredUsers
  }, [currentUser, registeredUsers])

  const postsBySlot = useMemo(() => buildPostsMapBySlot(posts), [posts])
  const maxNavigableSlot = isHistoryView ? END_HOUR : visibleSlot

  useEffect(() => {
    if (isHistoryView) {
      setSelectedSlot(START_HOUR)
      return
    }

    setSelectedSlot(visibleSlot)
  }, [isHistoryView, visibleSlot])

  const currentSlotPosts = postsBySlot.get(visibleSlot) ?? new Map()
  const currentUserPost = currentUser
    ? currentSlotPosts.get(currentUser.id) ?? currentSlotPosts.get(currentUser.name)
    : null

  const hasSubmittedCurrentSlot =
    !isHistoryView &&
    currentUserPost?.hourSlot === visibleSlot &&
    currentUserPost?.date === todayKey

  const canSwipePrev = selectedSlot > START_HOUR
  const canSwipeNext = selectedSlot < maxNavigableSlot

  const changeSlot = (direction) => {
    setSelectedSlot((prev) => {
      const nextSlot = prev + direction
      if (nextSlot < START_HOUR || nextSlot > maxNavigableSlot) {
        return prev
      }

      return nextSlot
    })
  }

  const handleSetupOrLogin = async ({ name, pin }) => {
    const trimmedName = name.trim()

    if (!trimmedName) {
      setAuthError('이름을 입력해 주세요.')
      return
    }

    if (!isValidPin(pin)) {
      setAuthError('PIN은 숫자 4자리여야 합니다.')
      return
    }

    if (!isFirebaseConfigured || !db) {
      setAuthError(firebaseWarningText)
      return
    }

    try {
      setIsAuthLoading(true)
      setAuthError('')

      const snapshot = await getDocs(query(collection(db, 'users'), where('name', '==', trimmedName)))
      const pinHash = await hashPin(pin)

      if (!snapshot.empty) {
        const userDoc = snapshot.docs[0]

        if (userDoc.data().pinHash !== pinHash) {
          setAuthError('PIN이 일치하지 않습니다.')
          return
        }

        const profile = { userId: userDoc.id, name: userDoc.data().name }
        saveSavedProfile(profile)
        setSavedProfile(profile)
        setCurrentUser({ id: userDoc.id, name: userDoc.data().name })
        return
      }

      const allUsers = await getDocs(collection(db, 'users'))
      if (allUsers.size >= MAX_USERS) {
        setAuthError('현재는 6명까지만 사용할 수 있습니다.')
        return
      }

      const docRef = await addDoc(collection(db, 'users'), {
        name: trimmedName,
        pinHash,
        createdAt: serverTimestamp(),
        createdAtMs: Date.now(),
      })

      const profile = { userId: docRef.id, name: trimmedName }
      saveSavedProfile(profile)
      setSavedProfile(profile)
      setCurrentUser({ id: docRef.id, name: trimmedName })
    } catch (error) {
      console.error('사용자 확인에 실패했습니다.', error)
      setAuthError('입장 처리에 실패했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsAuthLoading(false)
    }
  }

  const handleQuickLogin = async ({ name, pin }) => {
    const trimmedName = name.trim()

    if (!trimmedName) {
      setAuthError('저장된 이름을 찾지 못했습니다.')
      return
    }

    if (!isValidPin(pin)) {
      setAuthError('PIN은 숫자 4자리여야 합니다.')
      return
    }

    if (!isFirebaseConfigured || !db) {
      setAuthError(firebaseWarningText)
      return
    }

    try {
      setIsAuthLoading(true)
      setAuthError('')

      const snapshot = await getDocs(query(collection(db, 'users'), where('name', '==', trimmedName)))

      if (snapshot.empty) {
        setAuthError('등록된 이름을 찾지 못했습니다.')
        return
      }

      const userDoc = snapshot.docs[0]
      const pinHash = await hashPin(pin)

      if (userDoc.data().pinHash !== pinHash) {
        setAuthError('PIN이 일치하지 않습니다.')
        return
      }

      const profile = { userId: userDoc.id, name: userDoc.data().name }
      saveSavedProfile(profile)
      setSavedProfile(profile)
      setCurrentUser({ id: userDoc.id, name: userDoc.data().name })
    } catch (error) {
      console.error('PIN 확인에 실패했습니다.', error)
      setAuthError('입장 처리에 실패했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsAuthLoading(false)
    }
  }

  const handleAuthSubmit = async ({ name, pin }) => {
    if (savedProfile) {
      await handleQuickLogin({ name, pin })
      return
    }

    await handleSetupOrLogin({ name, pin })
  }

  const uploadFromSource = async (source) => {
    if (!visibleSlot || !currentUser) {
      return
    }

    if (!isFirebaseConfigured || !db) {
      alert(firebaseWarningText)
      return
    }

    if (hasSubmittedCurrentSlot) {
      alert('이번 시간대 사진은 이미 제출했습니다.')
      return
    }

    try {
      setIsUploading(true)

      const imageDataUrl = await resizeImage(source)
      const inputCaption = window.prompt('사진 코멘트를 입력해 주세요. (최대 20자)', '') ?? ''
      const caption = inputCaption.trim().slice(0, 20)
      const imageUrl = await uploadImage(imageDataUrl)
      const capturedTime = formatTimeText(new Date())

      await addDoc(collection(db, 'posts'), {
        userId: currentUser.id,
        name: currentUser.name,
        date: todayKey,
        hourSlot: visibleSlot,
        capturedTime,
        imageUrl,
        caption,
        createdAt: serverTimestamp(),
      })

      setIsCameraOpen(false)
    } catch (error) {
      console.error('업로드에 실패했습니다.', error)
      alert('업로드에 실패했습니다. 설정과 네트워크 상태를 확인해 주세요.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleCameraClick = () => {
    if (!isWithinActiveHours) {
      alert(`촬영 가능 시간은 ${START_HOUR}:00 ~ ${END_HOUR}:59 입니다.`)
      return
    }

    if (!isFirebaseConfigured || !db) {
      alert(firebaseWarningText)
      return
    }

    if (hasSubmittedCurrentSlot) {
      alert('이번 시간대 사진은 이미 제출했습니다.')
      return
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      fileInputRef.current?.click()
      return
    }

    setIsCameraOpen(true)
  }

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    await uploadFromSource(file)
    event.target.value = ''
  }

  const handleCapture = async (blob) => {
    await uploadFromSource(blob)
  }

  const slotDots = Array.from({ length: totalSlots }, (_, index) => START_HOUR + index)

  if (!currentUser) {
    return (
      <AuthScreen
        key={savedProfile?.name ?? 'none'}
        authError={authError}
        firebaseWarningText={firebaseWarningText}
        isBusy={isAuthLoading}
        onSubmit={handleAuthSubmit}
        savedProfile={savedProfile}
      />
    )
  }

  return (
    <>
      <MainScreen
        currentHour={currentHour}
        currentUser={currentUser}
        dateText={activeDateText}
        isFirebaseConfigured={isFirebaseConfigured}
        isHistoryView={isHistoryView}
        isWithinActiveHours={isWithinActiveHours}
        canSwipeNext={canSwipeNext}
        canSwipePrev={canSwipePrev}
        onCloseHistory={() => {
          setIsHistoryView(false)
          setHistoryDate(todayKey)
        }}
        onEmptyMyCardClick={handleCameraClick}
        onNextSlot={() => changeSlot(1)}
        onOpenHistory={() => setIsHistoryModalOpen(true)}
        onPrevSlot={() => changeSlot(-1)}
        postsByUser={postsBySlot.get(selectedSlot) ?? new Map()}
        selectedSlot={selectedSlot}
        slotDots={slotDots}
        usersToRender={usersToRender}
        visibleSlot={visibleSlot}
        warningText={firebaseWarningText}
      />

      <AppCameraSheet
        isOpen={isCameraOpen}
        isBusy={isUploading}
        onCapture={handleCapture}
        onClose={() => {
          if (!isUploading) {
            setIsCameraOpen(false)
          }
        }}
      />

      <HistoryCalendarModal
        key={historyDate}
        initialDate={historyDate}
        isOpen={isHistoryModalOpen}
        onApply={(nextDate) => {
          setHistoryDate(nextDate)
          setIsHistoryView(true)
          setIsHistoryModalOpen(false)
        }}
        onClose={() => setIsHistoryModalOpen(false)}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </>
  )
}

export default AppShell

