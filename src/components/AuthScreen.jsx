import { useState } from 'react'
import { isFirebaseConfigured } from '../firebase'

function AuthScreen({
  authError,
  firebaseWarningText,
  isBusy,
  onSubmit,
  savedProfile,
}) {
  const [name, setName] = useState('')
  const [pin, setPin] = useState('')
  const [quickPin, setQuickPin] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    await onSubmit({ name, pin })
  }

  const handleQuickLoginSubmit = async (event) => {
    event.preventDefault()
    await onSubmit({
      name: savedProfile?.name ?? '',
      pin: quickPin,
    })
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-hero">
          <p className="auth-kicker">Golani</p>
          <p className="auth-copy">
            이 사이트를 홈 화면에 추가하면 앱처럼 사용할 수 있어요. 링크 대신 홈 화면 아이콘으로 들어오면 더 편하게 쓸 수 있어요.
          </p>
        </div>

        {!isFirebaseConfigured && <div className="auth-error">{firebaseWarningText}</div>}

        {savedProfile ? (
          <form className="auth-form" onSubmit={handleQuickLoginSubmit}>
            <div className="auth-chip">저장된 이름: {savedProfile.name}</div>
            <label className="auth-label" htmlFor="quick-pin">
              4자리 PIN
            </label>
            <input
              id="quick-pin"
              className="auth-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={quickPin}
              onChange={(event) => setQuickPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="숫자 4자리"
            />
            {authError && <div className="auth-error">{authError}</div>}
            <button className="auth-submit" type="submit" disabled={isBusy || !isFirebaseConfigured}>
              {isBusy ? '확인 중...' : '입장하기'}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-chip">처음 접속한 기기예요</div>
            <label className="auth-label" htmlFor="setup-name">
              이름
            </label>
            <input
              id="setup-name"
              className="auth-input"
              type="text"
              maxLength={12}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="예: 민지"
            />
            <label className="auth-label" htmlFor="setup-pin">
              4자리 PIN
            </label>
            <input
              id="setup-pin"
              className="auth-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="숫자 4자리"
            />
            <p className="auth-note">같은 이름이 이미 있으면 기존 사용자로 입장하고, 없으면 새로 등록됩니다.</p>
            {authError && <div className="auth-error">{authError}</div>}
            <button className="auth-submit" type="submit" disabled={isBusy || !isFirebaseConfigured}>
              {isBusy ? '확인 중...' : '계속하기'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default AuthScreen
