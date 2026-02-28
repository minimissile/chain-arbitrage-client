import { useState } from 'react'
import { isAddress } from 'viem'
import { Input, Button, Tag, Space, Alert } from 'antd'
import { PlusOutlined, SearchOutlined, CheckOutlined, LoadingOutlined } from '@ant-design/icons'
import { findBestPair } from '@/lib/price'
import { useTokenStore } from '@/store/token-store'
import { PRESET_TOKENS } from '@/config/tokens'
import type { Address } from 'viem'

export default function TokenInput() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const addToken = useTokenStore((s) => s.addToken)
  const watchedTokens = useTokenStore((s) => s.watchedTokens)

  async function handleAdd() {
    const address = input.trim()
    if (!isAddress(address)) {
      setError('Invalid address format')
      return
    }
    setError('')
    setLoading(true)
    try {
      const watched = await findBestPair(address as Address)
      if (!watched) {
        setError('No liquidity pool found for this token')
        return
      }
      addToken(watched)
      setInput('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch token data')
    } finally {
      setLoading(false)
    }
  }

  async function handlePreset(address: Address) {
    const exists = watchedTokens.some(
      (t) => t.info.address.toLowerCase() === address.toLowerCase()
    )
    if (exists) return

    setError('')
    setLoading(true)
    try {
      const watched = await findBestPair(address)
      if (!watched) {
        setError('No liquidity pool found')
        return
      }
      addToken(watched)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch')
    } finally {
      setLoading(false)
    }
  }

  const isTokenAdded = (address: string) =>
    watchedTokens.some((t) => t.info.address.toLowerCase() === address.toLowerCase())

  return (
    <div className="card p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">Add Token</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Enter contract address or use quick add
          </p>
        </div>
        <Tag color="cyan" className="text-xs">Live</Tag>
      </div>

      {/* Input Section */}
      <Space.Compact className="w-full">
        <Input
          placeholder="0x..."
          prefix={<SearchOutlined className="text-[var(--text-muted)]" />}
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setError('')
          }}
          onPressEnter={() => !loading && handleAdd()}
          disabled={loading}
          className="font-mono"
          size="large"
          style={{ flex: 1 }}
        />
        <Button
          type="primary"
          size="large"
          onClick={handleAdd}
          disabled={loading || !input.trim()}
          icon={loading ? <LoadingOutlined /> : <PlusOutlined />}
        >
          Add Token
        </Button>
      </Space.Compact>

      {error && (
        <Alert message={error} type="error" showIcon className="animate-fade-in" />
      )}

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-[var(--border-subtle)]" />
        <span className="text-xs text-[var(--text-muted)]">Popular tokens</span>
        <div className="flex-1 h-px bg-[var(--border-subtle)]" />
      </div>

      {/* Quick Add Tokens */}
      <div className="flex items-center gap-2 flex-wrap">
        {PRESET_TOKENS.map((t) => {
          const added = isTokenAdded(t.address)
          return (
            <Tag
              key={t.address}
              color={added ? 'cyan' : 'default'}
              icon={added ? <CheckOutlined /> : null}
              className={`cursor-pointer text-xs px-3 py-1 ${loading ? 'opacity-50' : ''}`}
              onClick={() => !loading && !added && handlePreset(t.address)}
              style={{ margin: 0 }}
            >
              {t.symbol}
            </Tag>
          )
        })}
      </div>
    </div>
  )
}
