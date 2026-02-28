import type { Address } from 'viem'
import type { WatchedToken, PriceData } from '@/types'
import { BASE_TOKENS } from '@/config/contracts'
import { PRESET_BASE_TOKENS } from '@/config/tokens'
import { getPairAddress } from '@/lib/contracts/factory'
import { getReserves, getToken0 } from '@/lib/contracts/pair'
import { getTokenInfo } from '@/lib/contracts/erc20'

/**
 * 从储备量计算价格
 * price = (baseReserve / 10^baseDecimals) / (targetReserve / 10^targetDecimals)
 */
export function calculatePriceFromReserves(
  reserve0: bigint,
  reserve1: bigint,
  decimals0: number,
  decimals1: number,
  isToken0: boolean,
): number {
  // 目标代币是 token0 时，价格 = reserve1/reserve0（调整精度）
  // 目标代币是 token1 时，价格 = reserve0/reserve1（调整精度）
  const targetReserve = isToken0 ? reserve0 : reserve1
  const baseReserve = isToken0 ? reserve1 : reserve0
  const targetDecimals = isToken0 ? decimals0 : decimals1
  const baseDecimals = isToken0 ? decimals1 : decimals0

  if (targetReserve === 0n) return 0

  // 使用 18 位精度进行 BigInt 运算
  const PRECISION = 10n ** 18n
  const price =
    (baseReserve * PRECISION * 10n ** BigInt(targetDecimals)) /
    (targetReserve * 10n ** BigInt(baseDecimals))

  return Number(price) / 1e18
}

/**
 * 查找代币的最佳交易对
 * 按优先级尝试 WBNB -> BUSD -> USDT
 */
export async function findBestPair(
  tokenAddress: Address,
): Promise<WatchedToken | null> {
  const tokenInfo = await getTokenInfo(tokenAddress)

  for (let i = 0; i < BASE_TOKENS.length; i++) {
    const baseAddress = BASE_TOKENS[i]
    if (baseAddress.toLowerCase() === tokenAddress.toLowerCase()) continue

    const pairAddress = await getPairAddress(tokenAddress, baseAddress)
    if (!pairAddress) continue

    // 检查是否有流动性
    const { reserve0, reserve1 } = await getReserves(pairAddress)
    if (reserve0 === 0n || reserve1 === 0n) continue

    const token0 = await getToken0(pairAddress)
    const isToken0 = token0.toLowerCase() === tokenAddress.toLowerCase()
    const baseToken = PRESET_BASE_TOKENS[i]

    return { info: tokenInfo, pairAddress, baseToken, isToken0 }
  }

  return null
}

/**
 * 获取代币当前价格
 */
export async function fetchTokenPrice(watched: WatchedToken): Promise<PriceData> {
  const { reserve0, reserve1 } = await getReserves(watched.pairAddress)

  const price = calculatePriceFromReserves(
    reserve0,
    reserve1,
    watched.isToken0 ? watched.info.decimals : watched.baseToken.decimals,
    watched.isToken0 ? watched.baseToken.decimals : watched.info.decimals,
    watched.isToken0,
  )

  // 如果基础代币是 WBNB，需要再获取 WBNB 的 USD 价格
  let priceUSD = price
  if (watched.baseToken.symbol === 'WBNB') {
    const bnbPrice = await getBNBPrice()
    priceUSD = price * bnbPrice
  }

  return {
    price,
    priceUSD,
    baseSymbol: watched.baseToken.symbol,
    timestamp: Date.now(),
  }
}

/**
 * 获取 BNB 的 USD 价格（通过 WBNB/BUSD 交易对）
 */
async function getBNBPrice(): Promise<number> {
  const WBNB = BASE_TOKENS[0]
  const BUSD = BASE_TOKENS[1]

  const pairAddress = await getPairAddress(WBNB, BUSD)
  if (!pairAddress) return 0

  const { reserve0, reserve1 } = await getReserves(pairAddress)
  const token0 = await getToken0(pairAddress)
  const isWBNBToken0 = token0.toLowerCase() === WBNB.toLowerCase()

  return calculatePriceFromReserves(reserve0, reserve1, 18, 18, isWBNBToken0)
}
