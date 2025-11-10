"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { ProductAnalysis } from "@/lib/analysis-engine"

interface ProductsChartProps {
  data: ProductAnalysis[]
}

export function ProductsChart({ data }: ProductsChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const chartData = data.slice(0, 8).map((item) => ({
    producto: item.product.length > 12 ? item.product.slice(0, 12) + "..." : item.product,
    ingresos: item.totalRevenue,
    unidades: item.totalSales,
  }))

  return (
    <Card className="border border-gray-800 bg-linear-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-bold text-white">Top Productos por Ingresos</CardTitle>
        <CardDescription className="text-sm text-gray-400">Los 8 productos con mayor generación de ingresos</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <defs>
              {/* Ingresos: morado/indigo para contraste */}
              <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.98} />
                <stop offset="50%" stopColor="#8b5cf6" stopOpacity={0.75} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.45} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.18} />
            <XAxis 
              dataKey="producto" 
              className="text-xs" 
              tick={{ fill: "#cbd5e1", fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              className="text-xs" 
              tick={{ fill: "#cbd5e1", fontSize: 11 }} 
              tickFormatter={formatCurrency}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(6,8,15,0.88)",
                border: "2px solid rgba(139,92,246,0.9)",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(2,6,23,0.6)",
                padding: "12px",
              }}
              formatter={(value: number, name: string) => [
                name === "ingresos" ? formatCurrency(value) : value,
                name === "ingresos" ? "Ingresos" : "Unidades",
              ]}
              labelStyle={{ fontWeight: "700", marginBottom: "4px", color: "#e6f3ff" }}
            />
            <Bar 
              dataKey="ingresos" 
              fill="url(#colorIngresos)" 
              radius={[10, 10, 0, 0]}
              stroke="#7c3aed"
              strokeWidth={2}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
