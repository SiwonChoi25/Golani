export const isValidPin = (pin) => /^\d{4}$/.test(pin)

export const hashPin = async (pin) => {
  const encoder = new TextEncoder()
  const buffer = await window.crypto.subtle.digest('SHA-256', encoder.encode(pin))

  return Array.from(new Uint8Array(buffer))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')
}
