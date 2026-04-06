import { useEffect, useRef, useState } from 'react'

function CameraSheet({ isOpen, isBusy, onCapture, onClose }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const [cameraError, setCameraError] = useState('')

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    let cancelled = false

    const startCamera = async () => {
      try {
        setCameraError('')

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
          },
          audio: false,
        })

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }

        streamRef.current = stream

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play()
        }
      } catch (error) {
        console.error('카메라를 시작하지 못했습니다.', error)
        setCameraError('카메라를 열지 못했습니다. 브라우저 권한을 확인해 주세요.')
      }
    }

    startCamera()

    return () => {
      cancelled = true

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }
    }
  }, [isOpen])

  if (!isOpen) {
    return null
  }

  const handleCapture = async () => {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      setCameraError('카메라 화면을 아직 불러오는 중입니다.')
      return
    }

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')
    if (!context) {
      setCameraError('사진을 캡처할 수 없습니다.')
      return
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92))
    if (!blob) {
      setCameraError('사진 데이터를 만들지 못했습니다.')
      return
    }

    await onCapture(blob)
  }

  return (
    <div className="camera-sheet">
      <div className="camera-sheet__backdrop" onClick={onClose} />
      <div className="camera-sheet__panel">
        <div className="camera-sheet__header">
          <strong>사진 촬영</strong>
          <button type="button" className="camera-sheet__close" onClick={onClose}>
            닫기
          </button>
        </div>

        <div className="camera-sheet__preview">
          {cameraError ? (
            <div className="camera-sheet__error">{cameraError}</div>
          ) : (
            <video ref={videoRef} className="camera-sheet__video" playsInline muted autoPlay />
          )}
        </div>

        <div className="camera-sheet__actions">
          <button type="button" className="camera-sheet__capture" onClick={handleCapture} disabled={isBusy}>
            {isBusy ? '업로드 중...' : '촬영하기'}
          </button>
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  )
}

export default CameraSheet
