import { createPublicClient, http, type PublicClient, fallback } from 'viem'
import { bsc } from 'viem/chains'
import { BSC_RPC_URLS } from '@/config/rpc'

const transports = BSC_RPC_URLS.map((url) => http(url, { timeout: 10_000 }))

export const publicClient: PublicClient = createPublicClient({
  chain: bsc,
  transport: fallback(transports, { rank: true }),
})
