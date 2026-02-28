import { Badge, Space, Typography } from 'antd'
import { LinkOutlined } from '@ant-design/icons'

const { Text } = Typography

export default function Header() {
  return (
    <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-5xl h-full mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <span className="font-semibold text-white">PancakeSwap Monitor</span>
        </div>

        {/* Right */}
        <Space size="middle">
          <Badge status="success" text={<Text type="secondary" className="text-xs">BSC Mainnet</Text>} />
          <a
            href="https://pancakeswap.finance"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-cyan-400 transition-colors"
          >
            PancakeSwap <LinkOutlined className="text-[10px]" />
          </a>
        </Space>
      </div>
    </header>
  )
}
