import type { Address } from 'viem'
import type { TokenInfo } from '@/types'
import { publicClient } from '@/lib/client'
import { ERC20_ABI } from '@/config/contracts'

export async function getTokenInfo(address: Address): Promise<TokenInfo> {
  const [name, symbol, decimals] = await Promise.all([
    publicClient.readContract({
      address,
      abi: ERC20_ABI,
      functionName: 'name',
    }),
    publicClient.readContract({
      address,
      abi: ERC20_ABI,
      functionName: 'symbol',
    }),
    publicClient.readContract({
      address,
      abi: ERC20_ABI,
      functionName: 'decimals',
    }),
  ])

  return { address, name, symbol, decimals }
}
