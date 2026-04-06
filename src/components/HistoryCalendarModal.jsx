import { useState } from 'react'

function HistoryCalendarModal({
  initialDate,
  isOpen,
  onApply,
  onClose,
}) {
  const [selectedDate, setSelectedDate] = useState(initialDate)

  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-shell">
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-panel">
        <div className="modal-header">
          <strong>기록 날짜 선택</strong>
          <button type="button" className="modal-close" onClick={onClose}>
            닫기
          </button>
        </div>

        <p className="modal-copy">보고 싶은 날짜를 고르면 그날의 슬롯 기록으로 이동합니다.</p>

        <input
          className="history-date-input history-date-input--modal"
          type="date"
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
        />

        <div className="modal-actions">
          <button type="button" className="history-btn history-btn--ghost" onClick={onClose}>
            취소
          </button>
          <button type="button" className="history-btn" onClick={() => onApply(selectedDate)}>
            이 날짜 보기
          </button>
        </div>
      </div>
    </div>
  )
}

export default HistoryCalendarModal
