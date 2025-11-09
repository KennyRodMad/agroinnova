export interface SaleData {
  id: string
  date: string
  product: string
  quantity: number
  unitPrice: number
  branch: string
  source: string
  uploadedAt: string
  fileName?: string
}

export interface ProductAnalysis {
  product: string
  totalSales: number
  totalRevenue: number
  averagePrice: number
  salesCount: number
  percentageOfTotal: number
}

export interface PeriodAnalysis {
  period: string
  totalSales: number
  totalRevenue: number
  salesCount: number
  averageSale: number
}

export interface BranchAnalysis {
  branch: string
  totalSales: number
  totalRevenue: number
  salesCount: number
  topProducts: Array<{ product: string; quantity: number }>
  percentageOfTotal: number
}

export interface AnalysisResult {
  summary: {
    totalRevenue: number
    totalSales: number
    totalTransactions: number
    averageTransaction: number
    dateRange: { start: string; end: string }
  }
  topProducts: ProductAnalysis[]
  lowPerformingProducts: ProductAnalysis[]
  periodAnalysis: PeriodAnalysis[]
  branchComparison: BranchAnalysis[]
  trends: {
    bestMonth: string
    worstMonth: string
    growthRate: number
    seasonalPattern: string
  }
}

export class AnalysisEngine {
  private sales: SaleData[]

  constructor(sales: SaleData[]) {
    this.sales = sales
  }

  // Main analysis function
  analyze(): AnalysisResult {
    return {
      summary: this.calculateSummary(),
      topProducts: this.analyzeTopProducts(),
      lowPerformingProducts: this.analyzeLowPerformingProducts(),
      periodAnalysis: this.analyzePeriods(),
      branchComparison: this.analyzeBranches(),
      trends: this.analyzeTrends(),
    }
  }

  private calculateSummary() {
    const totalRevenue = this.sales.reduce((sum, sale) => sum + sale.quantity * sale.unitPrice, 0)
    const totalSales = this.sales.reduce((sum, sale) => sum + sale.quantity, 0)
    const totalTransactions = this.sales.length
    const averageTransaction = totalTransactions > 0 ? totalRevenue / totalTransactions : 0

    const dates = this.sales.map((s) => new Date(s.date)).sort((a, b) => a.getTime() - b.getTime())
    const dateRange = {
      start: dates.length > 0 ? dates[0].toISOString().split("T")[0] : "",
      end: dates.length > 0 ? dates[dates.length - 1].toISOString().split("T")[0] : "",
    }

    return {
      totalRevenue,
      totalSales,
      totalTransactions,
      averageTransaction,
      dateRange,
    }
  }

  private analyzeTopProducts(): ProductAnalysis[] {
    const productMap = new Map<string, { quantity: number; revenue: number; count: number; prices: number[] }>()

    this.sales.forEach((sale) => {
      const existing = productMap.get(sale.product) || { quantity: 0, revenue: 0, count: 0, prices: [] }
      existing.quantity += sale.quantity
      existing.revenue += sale.quantity * sale.unitPrice
      existing.count += 1
      existing.prices.push(sale.unitPrice)
      productMap.set(sale.product, existing)
    })

    const totalRevenue = this.sales.reduce((sum, sale) => sum + sale.quantity * sale.unitPrice, 0)

    const products: ProductAnalysis[] = Array.from(productMap.entries()).map(([product, data]) => ({
      product,
      totalSales: data.quantity,
      totalRevenue: data.revenue,
      averagePrice: data.prices.reduce((a, b) => a + b, 0) / data.prices.length,
      salesCount: data.count,
      percentageOfTotal: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
    }))

    return products.sort((a, b) => b.totalRevenue - a.totalRevenue).slice(0, 10)
  }

  private analyzeLowPerformingProducts(): ProductAnalysis[] {
    const productMap = new Map<string, { quantity: number; revenue: number; count: number; prices: number[] }>()

    this.sales.forEach((sale) => {
      const existing = productMap.get(sale.product) || { quantity: 0, revenue: 0, count: 0, prices: [] }
      existing.quantity += sale.quantity
      existing.revenue += sale.quantity * sale.unitPrice
      existing.count += 1
      existing.prices.push(sale.unitPrice)
      productMap.set(sale.product, existing)
    })

    const totalRevenue = this.sales.reduce((sum, sale) => sum + sale.quantity * sale.unitPrice, 0)

    const products: ProductAnalysis[] = Array.from(productMap.entries()).map(([product, data]) => ({
      product,
      totalSales: data.quantity,
      totalRevenue: data.revenue,
      averagePrice: data.prices.reduce((a, b) => a + b, 0) / data.prices.length,
      salesCount: data.count,
      percentageOfTotal: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
    }))

    return products.sort((a, b) => a.totalRevenue - b.totalRevenue).slice(0, 5)
  }

  private analyzePeriods(): PeriodAnalysis[] {
    const periodMap = new Map<string, { sales: number; revenue: number; count: number }>()

    this.sales.forEach((sale) => {
      const date = new Date(sale.date)
      const period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`

      const existing = periodMap.get(period) || { sales: 0, revenue: 0, count: 0 }
      existing.sales += sale.quantity
      existing.revenue += sale.quantity * sale.unitPrice
      existing.count += 1
      periodMap.set(period, existing)
    })

    const periods: PeriodAnalysis[] = Array.from(periodMap.entries())
      .map(([period, data]) => ({
        period,
        totalSales: data.sales,
        totalRevenue: data.revenue,
        salesCount: data.count,
        averageSale: data.count > 0 ? data.revenue / data.count : 0,
      }))
      .sort((a, b) => a.period.localeCompare(b.period))

    return periods
  }

  private analyzeBranches(): BranchAnalysis[] {
    const branchMap = new Map<
      string,
      { sales: number; revenue: number; count: number; products: Map<string, number> }
    >()

    this.sales.forEach((sale) => {
      const existing = branchMap.get(sale.branch) || { sales: 0, revenue: 0, count: 0, products: new Map() }
      existing.sales += sale.quantity
      existing.revenue += sale.quantity * sale.unitPrice
      existing.count += 1

      const productQty = existing.products.get(sale.product) || 0
      existing.products.set(sale.product, productQty + sale.quantity)

      branchMap.set(sale.branch, existing)
    })

    const totalRevenue = this.sales.reduce((sum, sale) => sum + sale.quantity * sale.unitPrice, 0)

    const branches: BranchAnalysis[] = Array.from(branchMap.entries()).map(([branch, data]) => {
      const topProducts = Array.from(data.products.entries())
        .map(([product, quantity]) => ({ product, quantity }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 3)

      return {
        branch,
        totalSales: data.sales,
        totalRevenue: data.revenue,
        salesCount: data.count,
        topProducts,
        percentageOfTotal: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
      }
    })

    return branches.sort((a, b) => b.totalRevenue - a.totalRevenue)
  }

  private analyzeTrends() {
    const periods = this.analyzePeriods()

    if (periods.length === 0) {
      return {
        bestMonth: "N/A",
        worstMonth: "N/A",
        growthRate: 0,
        seasonalPattern: "Datos insuficientes",
      }
    }

    const bestMonth = periods.reduce((max, p) => (p.totalRevenue > max.totalRevenue ? p : max), periods[0])
    const worstMonth = periods.reduce((min, p) => (p.totalRevenue < min.totalRevenue ? p : min), periods[0])

    // Calculate growth rate
    let growthRate = 0
    if (periods.length >= 2) {
      const firstPeriod = periods[0].totalRevenue
      const lastPeriod = periods[periods.length - 1].totalRevenue
      growthRate = firstPeriod > 0 ? ((lastPeriod - firstPeriod) / firstPeriod) * 100 : 0
    }

    // Determine seasonal pattern
    let seasonalPattern = "Estable"
    if (periods.length >= 3) {
      const avgRevenue = periods.reduce((sum, p) => sum + p.totalRevenue, 0) / periods.length
      const variance = periods.reduce((sum, p) => sum + Math.pow(p.totalRevenue - avgRevenue, 2), 0) / periods.length
      const stdDev = Math.sqrt(variance)

      if (stdDev / avgRevenue > 0.3) {
        seasonalPattern = "Alta variabilidad"
      } else if (stdDev / avgRevenue > 0.15) {
        seasonalPattern = "Variabilidad moderada"
      }
    }

    return {
      bestMonth: this.formatPeriod(bestMonth.period),
      worstMonth: this.formatPeriod(worstMonth.period),
      growthRate,
      seasonalPattern,
    }
  }

  private formatPeriod(period: string): string {
    const [year, month] = period.split("-")
    const months = [
      "Enero",
      "Febrero",
      "Marzo",
      "Abril",
      "Mayo",
      "Junio",
      "Julio",
      "Agosto",
      "Septiembre",
      "Octubre",
      "Noviembre",
      "Diciembre",
    ]
    return `${months[Number.parseInt(month) - 1]} ${year}`
  }
}

// Helper function to get sales data from localStorage
export function getSalesData(): SaleData[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem("agroinnova_sales")
  return data ? JSON.parse(data) : []
}

// Helper function to run analysis
export function runAnalysis(): AnalysisResult | null {
  const sales = getSalesData()
  if (sales.length === 0) return null

  const engine = new AnalysisEngine(sales)
  return engine.analyze()
}
