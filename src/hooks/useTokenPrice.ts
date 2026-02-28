import { useQuery } from '@tanstack/react-query'
import type { WatchedToken, PriceData } from '@/types'
import { fetchTokenPrice } from '@/lib/price'

export function useTokenPrice(
  watched: WatchedToken | null,
  interval = 5000,
) {
  return useQuery<PriceData>({
    queryKey: ['tokenPrice', watched?.info.address, watched?.pairAddress],
    queryFn: () => fetchTokenPrice(watched!),
    enabled: !!watched,
    refetchInterval: interval,
    staleTime: 3000,
    retry: 2,
  })
}
