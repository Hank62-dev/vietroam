import { useEffect, useState } from 'react'

/** An address for showing a stored picture. Released again when the picture leaves the screen. */
export function useObjectUrl(blob: Blob | undefined) {
  const [url, setUrl] = useState<string>()
  useEffect(() => {
    if (!blob) return
    const next = URL.createObjectURL(blob)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address has to be made and released together
    setUrl(next)
    return () => { URL.revokeObjectURL(next); setUrl(undefined) }
  }, [blob])
  return url
}
