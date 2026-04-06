import { SAVED_PROFILE_KEY } from '../constants/app'

export const loadSavedProfile = () => {
  try {
    const saved = localStorage.getItem(SAVED_PROFILE_KEY)
    if (!saved) {
      return null
    }

    const parsed = JSON.parse(saved)
    if (!parsed?.userId || !parsed?.name) {
      return null
    }

    return parsed
  } catch (error) {
    console.error('저장된 사용자 정보를 읽지 못했습니다.', error)
    return null
  }
}

export const saveSavedProfile = (profile) => {
  localStorage.setItem(SAVED_PROFILE_KEY, JSON.stringify(profile))
}

export const clearSavedProfile = () => {
  localStorage.removeItem(SAVED_PROFILE_KEY)
}
