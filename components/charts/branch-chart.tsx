"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import type { BranchAnalysis } from "@/lib/analysis-engine"

interface BranchChartProps {
  data: BranchAnalysis[]
}

const COLORS = [
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // indigo
  "#f97316", // orange
  "#10b981", // green
]

export function BranchChart({ data }: BranchChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const chartData = data.map((item, index) => ({
    name: item.branch,
    value: item.totalRevenue,
    percentage: item.percentageOfTotal,
    color: COLORS[index % COLORS.length],
  }))

  return (
    <Card className="border border-gray-800 bg-linear-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-bold text-white">Distribución por Sucursal</CardTitle>
        <CardDescription className="text-sm text-gray-400">Participación de cada sucursal en ingresos totales</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={380}>
          <PieChart>
            <defs>
              {chartData.map((entry, index) => (
                <linearGradient key={`gradient-${index}`} id={`gradient-${index}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                  <stop offset="100%" stopColor={entry.color} stopOpacity={0.7} />
                </linearGradient>
              ))}
            </defs>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={(entry: any) => `${entry.name}: ${Number(entry.percentage ?? entry.payload?.percentage ?? 0).toFixed(1)}%`}
              outerRadius={120}
              innerRadius={40}
              fill="#8884d8"
              dataKey="value"
              stroke="hsl(var(--card))"
              strokeWidth={3}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={`url(#gradient-${index})`}
                  style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))" }}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(6,8,15,0.88)",
                border: `2px solid ${chartData[0]?.color ?? '#06b6d4'}`,
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(2,6,23,0.6)",
                padding: "12px",
              }}
              formatter={(value: number) => formatCurrency(value)}
              labelStyle={{ fontWeight: "700", marginBottom: "4px", color: "#e6f3ff" }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap justify-center gap-4 mt-6">
          {chartData.map((item, index) => (
            <div 
              key={item.name} 
              className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg border border-border/50"
            >
              <div 
                className="w-4 h-4 rounded-full shadow-sm" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-sm font-semibold">{item.name}</span>
              <span className="text-xs text-muted-foreground">({item.percentage.toFixed(1)}%)</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
