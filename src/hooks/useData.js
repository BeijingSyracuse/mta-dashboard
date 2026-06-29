import { useState, useEffect, useRef } from 'react'

export function useData(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const abortRef = useRef(null)

  useEffect(() => {
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)

    fetcher()
      .then(d => { if (!controller.signal.aborted) { setData(d); setLoading(false) } })
      .catch(e => { if (!controller.signal.aborted) { setError(e.message); setLoading(false) } })

    return () => controller.abort()
  }, deps)

  return { data, loading, error }
}
