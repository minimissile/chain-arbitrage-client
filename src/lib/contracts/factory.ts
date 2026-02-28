import type { Address } from 'viem'
import { publicClient } from '@/lib/client'
import { FACTORY_ABI, PANCAKE_FACTORY_V2 } from '@/config/contracts'

const ZERO_ADDRESS: Address = '0x0000000000000000000000000000000000000000'

export async function getPairAddress(
  tokenA: Address,
  tokenB: Address,
): Promise<Address | null> {
  const pair = await publicClient.readContract({
    address: PANCAKE_FACTORY_V2,
    abi: FACTORY_ABI,
    functionName: 'getPair',
    args: [tokenA, tokenB],
  })

  if (pair === ZERO_ADDRESS) return null
  return pair
}
