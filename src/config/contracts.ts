import type { Address } from 'viem'

// PancakeSwap V2 合约地址
export const PANCAKE_FACTORY_V2: Address = '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73'
export const PANCAKE_ROUTER_V2: Address = '0x10ED43C718714eb63d5aA57B78B54704E256024E'

// 基础代币地址
export const WBNB: Address = '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c'
export const BUSD: Address = '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56'
export const USDT: Address = '0x55d398326f99059fF775485246999027B3197955'

// 用于查找交易对的基础代币列表（按优先级排序）
export const BASE_TOKENS: Address[] = [WBNB, BUSD, USDT]

// 最小 ABI 定义
export const ERC20_ABI = [
  {
    inputs: [],
    name: 'name',
    outputs: [{ type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'symbol',
    outputs: [{ type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

export const FACTORY_ABI = [
  {
    inputs: [
      { type: 'address', name: 'tokenA' },
      { type: 'address', name: 'tokenB' },
    ],
    name: 'getPair',
    outputs: [{ type: 'address', name: 'pair' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

export const PAIR_ABI = [
  {
    inputs: [],
    name: 'getReserves',
    outputs: [
      { type: 'uint112', name: 'reserve0' },
      { type: 'uint112', name: 'reserve1' },
      { type: 'uint32', name: 'blockTimestampLast' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'token0',
    outputs: [{ type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'token1',
    outputs: [{ type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const
