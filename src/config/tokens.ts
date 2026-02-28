import type { Address } from 'viem'
import type { TokenInfo } from '@/types'
import { WBNB, BUSD, USDT } from './contracts'

export const PRESET_BASE_TOKENS: TokenInfo[] = [
  { address: WBNB, name: 'Wrapped BNB', symbol: 'WBNB', decimals: 18 },
  { address: BUSD, name: 'Binance USD', symbol: 'BUSD', decimals: 18 },
  { address: USDT, name: 'Tether USD', symbol: 'USDT', decimals: 18 },
]

export interface PresetToken {
  address: Address
  name: string
  symbol: string
}

export const PRESET_TOKENS: PresetToken[] = [
  { address: '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82', name: 'PancakeSwap Token', symbol: 'CAKE' },
  { address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8', name: 'Binance-Peg Ethereum', symbol: 'ETH' },
  { address: '0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c', name: 'Binance-Peg BTCB', symbol: 'BTCB' },
  { address: '0x1D2F0da169ceB9fC7B3144628dB156f3F6c60dBE', name: 'Binance-Peg XRP', symbol: 'XRP' },
  { address: '0x3EE2200Efb3400fAbB9AacF31297cBdD1d435D47', name: 'Binance-Peg Cardano', symbol: 'ADA' },
  { address: '0xF8A0BF9cF54Bb92F17374d9e9A321E6a111a51bD', name: 'ChainLink Token', symbol: 'LINK' },
]
