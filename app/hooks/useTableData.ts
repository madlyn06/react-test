import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import useSWR from 'swr'

import type { User } from '~/types/users'

const DATA_URL = 'https://microsoftedge.github.io/Demos/json-dummy-data/5MB.json'
const LOCAL_STORAGE_KEY = `table-edits:${DATA_URL}`
const LOCAL_DATA_KEY = `table-data:${DATA_URL}`
const LOCAL_VISIBLE_KEY = `table-visible:${DATA_URL}`

const fetcher = async (url: string): Promise<User[]> => {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status}`)
  }
  return res.json()
}

type UseTableDataOptions = {
  initialPageSize?: number
  filterPredicate?: (item: User) => boolean
}

type UseTableDataReturn = {
  data: User[]
  total: number
  isLoading: boolean
  isValidating: boolean
  error: unknown
  hasMore: boolean
  loadMore: () => void
  reset: () => void
  sentinelRef: (node: HTMLDivElement | null) => void
  saveEdit: (id: string, partial: Partial<User>) => void
  revertEdit: (id: string) => void
  clearEdits: () => void
  getEdit: (id: string) => Partial<User> | undefined
  addUser: (user: User) => void
}

export function useTableData(options: UseTableDataOptions = {}): UseTableDataReturn {
  const { initialPageSize = 10, filterPredicate } = options

  const {
    data: fetchedData,
    isLoading,
    isValidating,
    error
  } = useSWR<User[]>(DATA_URL, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true
  })

  const [visibleCount, setVisibleCount] = useState<number>(() => {
    if (typeof window === 'undefined') return initialPageSize
    const raw = window.localStorage.getItem(LOCAL_VISIBLE_KEY)
    const parsed = raw ? Number(raw) : NaN
    return Number.isFinite(parsed) && parsed > 0 ? parsed : initialPageSize
  })
  const [baseData, setBaseData] = useState<User[] | null>(() => {
    if (typeof window === 'undefined') return null
    try {
      const raw = window.localStorage.getItem(LOCAL_DATA_KEY)
      return raw ? (JSON.parse(raw) as User[]) : null
    } catch {
      return null
    }
  })
  const [editsById, setEditsById] = useState<Record<string, Partial<User>>>(() => {
    if (typeof window === 'undefined') return {}
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY)
      return raw ? (JSON.parse(raw) as Record<string, Partial<User>>) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    // Do not override if we already restored from localStorage
    if (!window.localStorage.getItem(LOCAL_VISIBLE_KEY)) {
      setVisibleCount(initialPageSize)
    }
  }, [initialPageSize])

  // Initialize/refresh base data once fetch resolves
  useEffect(() => {
    if (!fetchedData) return
    if (!baseData || baseData.length === 0) {
      setBaseData(fetchedData)
    }
  }, [fetchedData, baseData])

  // Persist base data changes
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!baseData) return
    try {
      window.localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(baseData))
    } catch {
      // ignore
    }
  }, [baseData])

  // Persist visible count
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(LOCAL_VISIBLE_KEY, String(visibleCount))
    } catch {
      // ignore
    }
  }, [visibleCount])

  const mergedAllData = useMemo(() => {
    const source = baseData ?? fetchedData ?? []
    const merged = source.map((item) => ({ ...item, ...(editsById[item.id] ?? {}) }))
    return filterPredicate ? merged.filter(filterPredicate) : merged
  }, [baseData, fetchedData, editsById, filterPredicate])

  const data = useMemo(() => {
    if (!mergedAllData) return []
    return mergedAllData.slice(0, visibleCount)
  }, [mergedAllData, visibleCount])

  const total = mergedAllData.length
  const hasMore = total > visibleCount

  const loadMore = useCallback(() => {
    if (!hasMore) return
    const next = Math.min(visibleCount + initialPageSize, total)
    setVisibleCount(next)
  }, [hasMore, visibleCount, initialPageSize, total])

  const reset = () => setVisibleCount(initialPageSize)

  // Persist edits to localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(editsById))
    } catch {
      // ignore storage errors
    }
  }, [editsById])

  const saveEdit = useCallback((id: string, partial: Partial<User>) => {
    setEditsById((prev) => ({ ...prev, [id]: { ...(prev[id] ?? {}), ...partial } }))
  }, [])

  const revertEdit = useCallback((id: string) => {
    setEditsById((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const clearEdits = useCallback(() => {
    setEditsById({})
  }, [])

  const getEdit = useCallback((id: string) => editsById[id], [editsById])

  const addUser = useCallback(
    (user: User) => {
      setBaseData((prev) => {
        const current = prev ?? fetchedData ?? []
        // avoid duplicate id
        const exists = current.some((x) => x.id === user.id)
        const next = exists ? current.map((x) => (x.id === user.id ? user : x)) : [user, ...current]
        return next
      })
      // Optionally reveal newly added item in current page
      setVisibleCount((prev) => Math.max(prev, 1))
    },
    [fetchedData]
  )

  const observerRef = useRef<IntersectionObserver | null>(null)
  const sentinelElementRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!sentinelElementRef.current) return

    if (observerRef.current) {
      observerRef.current.disconnect()
    }

    observerRef.current = new IntersectionObserver((entries) => {
      const entry = entries[0]
      if (entry.isIntersecting && !isLoading && !isValidating) {
        loadMore()
      }
    })

    observerRef.current.observe(sentinelElementRef.current)

    return () => {
      observerRef.current?.disconnect()
    }
  }, [isLoading, isValidating, loadMore])

  const sentinelRef = useCallback((node: HTMLDivElement | null) => {
    sentinelElementRef.current = node
  }, [])

  return {
    data,
    total,
    isLoading,
    isValidating,
    error,
    hasMore,
    loadMore,
    reset,
    sentinelRef,
    saveEdit,
    revertEdit,
    clearEdits,
    getEdit,
    addUser
  }
}

export default useTableData
