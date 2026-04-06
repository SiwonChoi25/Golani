import { START_HOUR } from '../constants/app'
import { formatHourText } from '../utils/date'

function MainScreen({
  canSwipeNext,
  canSwipePrev,
  currentHour,
  currentUser,
  dateText,
  isFirebaseConfigured,
  isHistoryView,
  isWithinActiveHours,
  onCloseHistory,
  onEmptyMyCardClick,
  onNextSlot,
  onOpenHistory,
  onPrevSlot,
  postsByUser,
  selectedSlot,
  slotDots,
  usersToRender,
  visibleSlot,
  warningText,
}) {
  return (
    <div className="container">
      <div className="top-bar top-bar-logged-in">
        <div className="top-status-spacer" />
        <h2 className="date date--light">{dateText}</h2>
        <div className="top-status-spacer" />
      </div>

      {!isFirebaseConfigured && (
        <div className="status-box">
          <div className="status-title">실시간 동기화가 비활성화되어 있습니다</div>
          <div className="status-subtitle">{warningText}</div>
        </div>
      )}

      {!isHistoryView && !isWithinActiveHours && currentHour < START_HOUR && (
        <div className="status-box">
          <div className="status-title">아직 시작 전입니다</div>
          <div className="status-subtitle">오늘은 {START_HOUR}:00부터 기록할 수 있어요.</div>
        </div>
      )}

      {!isHistoryView && !isWithinActiveHours && currentHour >= START_HOUR && (
        <div className="status-box">
          <div className="status-title">오늘 기록이 종료되었습니다</div>
          <div className="status-subtitle">내일 다시 시작할 수 있어요.</div>
        </div>
      )}

      <div className="progress-row">
        {slotDots.map((hour) => {
          const isDone = hour < currentHour
          const isCurrent = hour === currentHour && isWithinActiveHours

          return (
            <div
              key={hour}
              className={`progress-dot ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}`}
              title={`${hour}:00`}
            />
          )
        })}
      </div>

      <div className="slot-header">
        <button
          className="slot-nav-btn"
          type="button"
          onClick={onPrevSlot}
          disabled={!canSwipePrev}
        >
          이전
        </button>
        <div className="slot-label">{selectedSlot}:00 슬롯</div>
        <button
          className="slot-nav-btn"
          type="button"
          onClick={onNextSlot}
          disabled={!canSwipeNext}
        >
          다음
        </button>
      </div>

      <div className="grid">
        {usersToRender.map((user) => {
          const post = postsByUser.get(user.id) ?? postsByUser.get(user.name)
          const isMyCard = user.id === currentUser.id
          const canCaptureHere =
            !isHistoryView && isMyCard && selectedSlot === visibleSlot && isWithinActiveHours && !post
          const timeText = post?.capturedTime ?? formatHourText(post?.hourSlot)

          return (
            <button
              key={user.id}
              type="button"
              className={`card ${isMyCard ? 'my-card' : ''} ${canCaptureHere ? 'card--capture' : ''}`}
              onClick={canCaptureHere ? onEmptyMyCardClick : undefined}
              disabled={!canCaptureHere}
            >
              {post?.imageUrl ? (
                <div className="photo-wrapper">
                  <img src={post.imageUrl} alt={user.name} className="photo" />
                  <div className="overlay">
                    <span className="card-name">{user.name}</span>
                    <span className="card-time">{timeText}</span>
                    <span className="card-caption">{post.caption ?? ''}</span>
                  </div>
                </div>
              ) : (
                <div className={`placeholder ${canCaptureHere ? 'placeholder--capture' : ''}`}>
                  <span className="name">{user.name}</span>
                  <span className="empty">
                    {canCaptureHere
                      ? '눌러서 촬영'
                      : selectedSlot === visibleSlot
                        ? '이 슬롯은 아직 비어 있습니다'
                        : '이 슬롯 기록이 없습니다'}
                  </span>
                </div>
              )}
            </button>
          )
        })}
      </div>

      <div className="history-toolbar history-toolbar--bottom">
        {isHistoryView ? (
          <>
            <button className="history-btn" type="button" onClick={onOpenHistory}>
              다른 날짜 보기
            </button>
            <button className="history-btn" type="button" onClick={onCloseHistory}>
              오늘 기록 보기
            </button>
          </>
        ) : (
          <button className="history-btn history-btn--full" type="button" onClick={onOpenHistory}>
            모든 기록 보기
          </button>
        )}
      </div>
    </div>
  )
}

export default MainScreen
