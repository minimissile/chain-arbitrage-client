import type { Address } from 'viem'

export interface TokenInfo {
  address: Address
  name: string
  symbol: string
  decimals: number
}

export interface PairInfo {
  pairAddress: Address
  token0: Address
  token1: Address
  reserve0: bigint
  reserve1: bigint
  baseToken: TokenInfo
}

export interface PriceData {
  price: number
  priceUSD: number
  baseSymbol: string
  timestamp: number
}

export interface PricePoint {
  time: number
  value: number
}

export interface WatchedToken {
  info: TokenInfo
  pairAddress: Address
  baseToken: TokenInfo
  isToken0: boolean
}
