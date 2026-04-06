const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

export const uploadImage = async (imageDataUrl) => {
  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary 환경변수가 설정되지 않았습니다.')
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
  const formData = new FormData()
  formData.append('file', imageDataUrl)
  formData.append('upload_preset', uploadPreset)

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
  })

  const data = await response.json()

  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message ?? 'Cloudinary 업로드에 실패했습니다.')
  }

  return data.secure_url
}
