import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { WatchedToken } from '@/types'

interface TokenStore {
  watchedTokens: WatchedToken[]
  selectedAddress: string | null
  addToken: (token: WatchedToken) => void
  removeToken: (address: string) => void
  selectToken: (address: string | null) => void
}

export const useTokenStore = create<TokenStore>()(
  persist(
    (set, get) => ({
      watchedTokens: [],
      selectedAddress: null,

      addToken: (token) => {
        const exists = get().watchedTokens.some(
          (t) => t.info.address.toLowerCase() === token.info.address.toLowerCase(),
        )
        if (exists) return
        set((state) => ({
          watchedTokens: [...state.watchedTokens, token],
          selectedAddress: token.info.address,
        }))
      },

      removeToken: (address) => {
        set((state) => {
          const filtered = state.watchedTokens.filter(
            (t) => t.info.address.toLowerCase() !== address.toLowerCase(),
          )
          return {
            watchedTokens: filtered,
            selectedAddress:
              state.selectedAddress?.toLowerCase() === address.toLowerCase()
                ? (filtered[0]?.info.address ?? null)
                : state.selectedAddress,
          }
        })
      },

      selectToken: (address) => set({ selectedAddress: address }),
    }),
    {
      name: 'chain-arbitrage-watched-tokens',
    },
  ),
)
