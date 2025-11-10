"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { ProductAnalysis } from "@/lib/analysis-engine"

interface SalesChartProps {
  data: ProductAnalysis[]
}

export function SalesChart({ data }: SalesChartProps) {
  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("es-CO").format(value)
  }

  const chartData = data.slice(0, 10).map((item) => ({
    producto: item.product.length > 10 ? item.product.slice(0, 10) + "..." : item.product,
    unidades: item.totalSales,
    transacciones: item.salesCount,
  }))

  return (
    <Card className="border border-gray-800 bg-linear-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-bold text-white">Volumen de Ventas por Producto</CardTitle>
        <CardDescription className="text-sm text-gray-400">Comparación de unidades vendidas y número de transacciones</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <defs>
              {/* Unidades: verde; Transacciones: ámbar */}
              <linearGradient id="colorUnidades" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.95} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.55} />
              </linearGradient>
              <linearGradient id="colorTransacciones" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.95} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.55} />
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
              tickFormatter={formatNumber}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(6,8,15,0.88)",
                border: "2px solid rgba(16,185,129,0.9)",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(2,6,23,0.6)",
                padding: "12px",
              }}
              formatter={(value: number, name: string) => [
                formatNumber(value),
                name === "unidades" ? "Unidades Vendidas" : "Transacciones",
              ]}
              labelStyle={{ fontWeight: "700", marginBottom: "4px", color: "#e6f3ff" }}
            />
            <Legend
              wrapperStyle={{ paddingTop: "20px" }}
              formatter={(value) => (value === "unidades" ? "Unidades Vendidas" : "Transacciones")}
              iconType="circle"
            />
            <Bar 
              dataKey="unidades" 
              fill="url(#colorUnidades)" 
              radius={[10, 10, 0, 0]}
              stroke="#059669"
              strokeWidth={1.25}
            />
            <Bar 
              dataKey="transacciones" 
              fill="url(#colorTransacciones)" 
              radius={[10, 10, 0, 0]}
              stroke="#d97706"
              strokeWidth={1.25}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
