import { useEffect, useRef, useState } from 'react'
import { Table, Button, Tag, Empty, Tooltip, Typography, Badge } from 'antd'
import { DeleteOutlined, CaretUpOutlined, CaretDownOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import type { WatchedToken } from '@/types'
import { useTokenPrice } from '@/hooks/useTokenPrice'
import { addPricePoint } from '@/hooks/usePriceHistory'
import { useTokenStore } from '@/store/token-store'

const { Text } = Typography

interface TokenData {
  key: string
  watched: WatchedToken
}

function PriceCell({ watched }: { watched: WatchedToken }) {
  const { data: priceData } = useTokenPrice(watched)

  function formatPrice(n: number): string {
    if (n === 0) return '$0.00'
    if (n >= 1000) return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    if (n >= 1) return `$${n.toFixed(2)}`
    const str = n.toFixed(10)
    const match = str.match(/^0\.(0*)([1-9]\d*)/)
    if (match) {
      const zeros = match[1].length
      return `$0.${'0'.repeat(zeros)}${match[2].slice(0, 4)}`
    }
    return `$${n.toFixed(6)}`
  }

  if (!priceData) return <span className="text-[var(--text-muted)]">--</span>

  return (
    <span className="font-mono font-semibold text-white">
      {formatPrice(priceData.priceUSD)}
    </span>
  )
}

function BasePriceCell({ watched }: { watched: WatchedToken }) {
  const { data: priceData } = useTokenPrice(watched)

  function formatBasePrice(n: number): string {
    if (n >= 1) return n.toFixed(4)
    return n.toPrecision(4)
  }

  if (!priceData) return <span className="text-[var(--text-muted)]">--</span>

  return (
    <span className="font-mono text-xs text-[var(--text-muted)]">
      {formatBasePrice(priceData.price)} <Text type="secondary">{priceData.baseSymbol}</Text>
    </span>
  )
}

function ChangeCell({ watched }: { watched: WatchedToken }) {
  const { data: priceData } = useTokenPrice(watched)
  const [priceChange, setPriceChange] = useState(0)
  const prevPriceRef = useRef<number | null>(null)

  useEffect(() => {
    if (priceData) {
      addPricePoint(watched.info.address, {
        time: Math.floor(priceData.timestamp / 1000),
        value: priceData.priceUSD,
      })

      if (prevPriceRef.current != null) {
        const change = ((priceData.priceUSD - prevPriceRef.current) / prevPriceRef.current) * 100
        setPriceChange(change)
      }
      prevPriceRef.current = priceData.priceUSD
    }
  }, [priceData, watched.info.address])

  const isUp = priceChange >= 0

  return (
    <Tag
      color={isUp ? 'success' : 'error'}
      icon={isUp ? <CaretUpOutlined /> : <CaretDownOutlined />}
      className="font-mono"
    >
      {Math.abs(priceChange).toFixed(2)}%
    </Tag>
  )
}

function TimeCell({ watched }: { watched: WatchedToken }) {
  const { data: priceData } = useTokenPrice(watched)

  if (!priceData) return <span className="text-[var(--text-muted)]">--</span>

  return (
    <span className="font-mono text-xs text-[var(--text-muted)]">
      {new Date(priceData.timestamp).toLocaleTimeString('en-US', { hour12: false })}
    </span>
  )
}

export default function TokenList() {
  const watchedTokens = useTokenStore((s) => s.watchedTokens)
  const selectedAddress = useTokenStore((s) => s.selectedAddress)
  const removeToken = useTokenStore((s) => s.removeToken)
  const selectToken = useTokenStore((s) => s.selectToken)

  const columns: ColumnsType<TokenData> = [
    {
      title: 'Token',
      dataIndex: 'watched',
      key: 'token',
      render: (watched: WatchedToken) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[var(--bg-muted)] flex items-center justify-center text-sm font-semibold text-[var(--text-secondary)]">
            {watched.info.symbol.slice(0, 2)}
          </div>
          <div>
            <div className="font-semibold text-white">{watched.info.symbol}</div>
            <Text type="secondary" className="text-xs">{watched.info.name}</Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Price',
      dataIndex: 'watched',
      key: 'price',
      align: 'right',
      render: (watched: WatchedToken) => <PriceCell watched={watched} />,
    },
    {
      title: 'Base',
      dataIndex: 'watched',
      key: 'base',
      align: 'right',
      responsive: ['md'],
      render: (watched: WatchedToken) => <BasePriceCell watched={watched} />,
    },
    {
      title: 'Change',
      dataIndex: 'watched',
      key: 'change',
      align: 'right',
      render: (watched: WatchedToken) => <ChangeCell watched={watched} />,
    },
    {
      title: 'Updated',
      dataIndex: 'watched',
      key: 'updated',
      align: 'right',
      responsive: ['lg'],
      render: (watched: WatchedToken) => <TimeCell watched={watched} />,
    },
    {
      title: '',
      key: 'actions',
      width: 60,
      render: (_, record) => (
        <Tooltip title="Remove token">
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              removeToken(record.watched.info.address)
            }}
          />
        </Tooltip>
      ),
    },
  ]

  const dataSource: TokenData[] = watchedTokens.map((watched) => ({
    key: watched.info.address,
    watched,
  }))

  if (watchedTokens.length === 0) {
    return (
      <div className="card p-12 text-center">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div>
              <p className="text-[var(--text-secondary)] mb-1">No tokens monitored</p>
              <p className="text-xs text-[var(--text-muted)]">
                Add a token contract address above to start tracking real-time prices
              </p>
            </div>
          }
        />
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-white">Monitored Tokens</h2>
          <Badge count={watchedTokens.length} color="cyan" />
        </div>
      </div>

      <Table
        columns={columns}
        dataSource={dataSource}
        pagination={false}
        size="middle"
        rowClassName={(record) =>
          selectedAddress?.toLowerCase() === record.watched.info.address.toLowerCase()
            ? 'bg-cyan-950/30'
            : 'cursor-pointer'
        }
        onRow={(record) => ({
          onClick: () => selectToken(record.watched.info.address),
        })}
      />
    </div>
  )
}
