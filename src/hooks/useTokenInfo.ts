import { useQuery } from '@tanstack/react-query'
import type { Address } from 'viem'
import { isAddress } from 'viem'
import { getTokenInfo } from '@/lib/contracts/erc20'

export function useTokenInfo(address: string | undefined) {
  return useQuery({
    queryKey: ['tokenInfo', address],
    queryFn: () => getTokenInfo(address as Address),
    enabled: !!address && isAddress(address),
    staleTime: 5 * 60 * 1000, // 5 分钟
    retry: 2,
  })
}
