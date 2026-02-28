import { useEffect, useRef } from 'react'
import { createChart, AreaSeries, type IChartApi, type ISeriesApi, ColorType, type UTCTimestamp } from 'lightweight-charts'
import { usePriceHistory } from '@/hooks/usePriceHistory'
import { useTokenStore } from '@/store/token-store'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

export default function PriceChart() {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null)

  const selectedAddress = useTokenStore((s) => s.selectedAddress)
  const watchedTokens = useTokenStore((s) => s.watchedTokens)
  const selected = watchedTokens.find(
    (t) => t.info.address.toLowerCase() === selectedAddress?.toLowerCase(),
  )

  const { history } = usePriceHistory(selectedAddress ?? undefined)

  useEffect(() => {
    if (!chartContainerRef.current) return

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#545d69',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.03)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.03)' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 280,
      timeScale: {
        timeVisible: true,
        secondsVisible: true,
        borderColor: 'rgba(255, 255, 255, 0.06)',
        fixLeftEdge: true,
        fixRightEdge: true,
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.06)',
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
      },
      crosshair: {
        horzLine: { 
          color: 'rgba(240, 185, 11, 0.3)',
          labelBackgroundColor: '#f0b90b',
        },
        vertLine: { 
          color: 'rgba(240, 185, 11, 0.3)',
          labelBackgroundColor: '#f0b90b',
        },
      },
      handleScale: false,
      handleScroll: false,
    })

    const series = chart.addSeries(AreaSeries, {
      lineColor: '#f0b90b',
      topColor: 'rgba(240, 185, 11, 0.25)',
      bottomColor: 'rgba(240, 185, 11, 0.0)',
      lineWidth: 2,
      crosshairMarkerRadius: 4,
      crosshairMarkerBackgroundColor: '#f0b90b',
      crosshairMarkerBorderColor: '#08090c',
      crosshairMarkerBorderWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    })

    chartRef.current = chart
    seriesRef.current = series

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth })
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!seriesRef.current) return

    if (history.length === 0) {
      seriesRef.current.setData([])
      return
    }

    const seen = new Set<number>()
    const deduplicated = history.filter((p) => {
      if (seen.has(p.time)) return false
      seen.add(p.time)
      return true
    }).sort((a, b) => a.time - b.time)

    seriesRef.current.setData(
      deduplicated.map((p) => ({
        time: p.time as UTCTimestamp,
        value: p.value,
      })),
    )

    chartRef.current?.timeScale().scrollToRealTime()
  }, [history])

  if (!selected) {
    return (
      <Card className="border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 backdrop-blur-sm h-[400px] flex flex-col">
        <CardContent className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--bg-tertiary)] to-[var(--bg-elevated)] flex items-center justify-center mb-4 shadow-inner">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.5">
              <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" />
            </svg>
          </div>
          <p className="text-[var(--text-primary)] font-semibold text-base mb-1">No token selected</p>
          <p className="text-sm text-[var(--text-tertiary)] text-center">
            Click on a token from the list to view its price chart
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 backdrop-blur-sm overflow-hidden hover-lift">
      <CardHeader className="py-4 px-5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-hover)] flex items-center justify-center text-xs font-bold text-[var(--bg-primary)] shadow-lg shadow-[var(--accent-muted)]">
              {selected.info.symbol.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-[var(--text-primary)]">{selected.info.symbol}</span>
                <span className="text-[var(--text-tertiary)]">/ USD</span>
              </div>
              <p className="text-xs text-[var(--text-tertiary)] truncate max-w-[180px]">{selected.info.name}</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-0">
            <span className="font-mono mr-1">{history.length}</span>
            points
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-5">
        <div ref={chartContainerRef} />
      </CardContent>
    </Card>
  )
}
