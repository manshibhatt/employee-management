import { useCallback, useState } from 'react'

const TOAST_DURATION_MS = 2600

export function useToast() {
  const [notice, setNotice] = useState('')

  const notify = useCallback((text) => {
    setNotice(text)
    window.setTimeout(() => setNotice(''), TOAST_DURATION_MS)
  }, [])

  return { notice, notify }
}
