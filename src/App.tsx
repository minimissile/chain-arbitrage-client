import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider, theme } from 'antd'
import Header from '@/components/Header'
import TokenInput from '@/components/TokenInput'
import TokenList from '@/components/TokenList'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      gcTime: 5 * 60 * 1000,
    },
  },
})

const darkTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: '#06b6d4',
    colorBgContainer: '#111113',
    colorBgElevated: '#1a1a1c',
    colorBorder: 'rgba(255, 255, 255, 0.1)',
    colorText: '#fafafa',
    colorTextSecondary: '#a1a1aa',
    borderRadius: 8,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={darkTheme}>
        <div className="min-h-screen flex flex-col bg-[var(--bg-base)]">
          <Header />
          
          <main className="flex-1 py-8">
            <div className="max-w-5xl mx-auto px-6 space-y-6">
              <div className="mb-6">
                <h1 className="text-2xl font-bold text-white mb-1">Token Monitor</h1>
                <p className="text-sm text-[var(--text-muted)]">
                  Track real-time prices of BEP-20 tokens on PancakeSwap
                </p>
              </div>
              
              <TokenInput />
              <TokenList />
            </div>
          </main>

          <footer className="py-4 border-t border-[var(--border-subtle)] text-center">
            <p className="text-xs text-[var(--text-muted)]">
              Real-time prices from PancakeSwap V2 on BSC
            </p>
          </footer>
        </div>
      </ConfigProvider>
    </QueryClientProvider>
  )
}

export default App
