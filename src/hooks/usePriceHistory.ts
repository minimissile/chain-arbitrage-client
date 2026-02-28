import { useCallback, useSyncExternalStore } from 'react'
import type { PricePoint } from '@/types'

const MAX_POINTS = 200

// 每个代币地址对应一个价格历史
const historyMap = new Map<string, PricePoint[]>()
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((l) => l())
}

function subscribe(callback: () => void) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function addPricePoint(address: string, point: PricePoint) {
  const key = address.toLowerCase()
  const prev = historyMap.get(key) ?? []
  const history = [...prev, point]
  if (history.length > MAX_POINTS) {
    history.splice(0, history.length - MAX_POINTS)
  }
  historyMap.set(key, history)
  notify()
}

export function usePriceHistory(address: string | undefined) {
  const key = address?.toLowerCase() ?? ''

  const getSnapshot = useCallback(() => {
    return historyMap.get(key) ?? emptyArray
  }, [key])

  const history = useSyncExternalStore(subscribe, getSnapshot)

  const clearHistory = useCallback(() => {
    historyMap.delete(key)
    notify()
  }, [key])

  return { history, clearHistory }
}

const emptyArray: PricePoint[] = []
