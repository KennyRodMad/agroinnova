"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { PeriodAnalysis } from "@/lib/analysis-engine"

interface TrendsChartProps {
  data: PeriodAnalysis[]
}

export function TrendsChart({ data }: TrendsChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const formatPeriod = (period: string) => {
    const [year, month] = period.split("-")
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
    return `${months[Number.parseInt(month) - 1]} ${year.slice(2)}`
  }

  const chartData = data.map((item) => ({
    period: formatPeriod(item.period),
    ingresos: item.totalRevenue,
    ventas: item.totalSales,
  }))

  return (
    <Card className="border border-gray-800 bg-linear-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-bold text-white">Tendencia de Ingresos</CardTitle>
        <CardDescription className="text-sm text-gray-400">Evolución de ventas e ingresos en el tiempo</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={380}>
          <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <defs>
              {/* Paleta vibrante: azul -> cian */}
              <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                <stop offset="50%" stopColor="#06b6d4" stopOpacity={0.12} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.18} />
            <XAxis 
              dataKey="period" 
              className="text-xs" 
              tick={{ fill: "#cbd5e1", fontSize: 11 }}
            />
            <YAxis 
              className="text-xs" 
              tick={{ fill: "#cbd5e1", fontSize: 11 }} 
              tickFormatter={formatCurrency}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(6,8,15,0.88)",
                border: "2px solid rgba(6,182,212,0.9)",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(2,6,23,0.6)",
                padding: "12px",
              }}
              formatter={(value: number) => [formatCurrency(value), "Ingresos"]}
              labelStyle={{ fontWeight: "700", marginBottom: "4px", color: "#e6f3ff" }}
            />
            <Area
              type="monotone"
              dataKey="ingresos"
              stroke="url(#strokeGradient)"
              strokeWidth={3.5}
              fillOpacity={1}
              fill="url(#colorIngresos)"
              dot={{ fill: "#ffffff", stroke: "#06b6d4", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#0ea5e9", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
