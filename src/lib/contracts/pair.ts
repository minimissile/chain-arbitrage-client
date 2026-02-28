import type { Address } from 'viem'
import { publicClient } from '@/lib/client'
import { PAIR_ABI } from '@/config/contracts'

export interface PairReserves {
  reserve0: bigint
  reserve1: bigint
  blockTimestampLast: number
}

export async function getReserves(pairAddress: Address): Promise<PairReserves> {
  const [reserve0, reserve1, blockTimestampLast] = await publicClient.readContract({
    address: pairAddress,
    abi: PAIR_ABI,
    functionName: 'getReserves',
  })

  return { reserve0, reserve1, blockTimestampLast }
}

export async function getToken0(pairAddress: Address): Promise<Address> {
  return publicClient.readContract({
    address: pairAddress,
    abi: PAIR_ABI,
    functionName: 'token0',
  })
}

export async function getToken1(pairAddress: Address): Promise<Address> {
  return publicClient.readContract({
    address: pairAddress,
    abi: PAIR_ABI,
    functionName: 'token1',
  })
}
