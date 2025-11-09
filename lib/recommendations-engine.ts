import type { AnalysisResult } from "./analysis-engine"

export interface Recommendation {
  id: string
  type: "success" | "warning" | "info" | "action"
  category: "inventory" | "pricing" | "marketing" | "operations" | "growth"
  title: string
  description: string
  impact: "high" | "medium" | "low"
  actionItems: string[]
}

export class RecommendationsEngine {
  private analysis: AnalysisResult

  constructor(analysis: AnalysisResult) {
    this.analysis = analysis
  }

  generateRecommendations(): Recommendation[] {
    const recommendations: Recommendation[] = []

    // Analyze top products
    recommendations.push(...this.analyzeTopProducts())

    // Analyze low performing products
    recommendations.push(...this.analyzeLowPerformingProducts())

    // Analyze branch performance
    recommendations.push(...this.analyzeBranchPerformance())

    // Analyze trends
    recommendations.push(...this.analyzeTrends())

    // Analyze pricing opportunities
    recommendations.push(...this.analyzePricingOpportunities())

    return recommendations
  }

  private analyzeTopProducts(): Recommendation[] {
    const recommendations: Recommendation[] = []
    const topProducts = this.analysis.topProducts.slice(0, 3)

    if (topProducts.length > 0) {
      const topProduct = topProducts[0]

      recommendations.push({
        id: "top-product-stock",
        type: "success",
        category: "inventory",
        title: `${topProduct.product} es tu producto estrella`,
        description: `Este producto representa el ${topProduct.percentageOfTotal.toFixed(1)}% de tus ingresos totales. Asegúrate de mantener un inventario adecuado para no perder ventas.`,
        impact: "high",
        actionItems: [
          "Aumentar el stock de seguridad en un 20-30%",
          "Establecer alertas de inventario bajo",
          "Considerar promociones cruzadas con productos complementarios",
        ],
      })
    }

    // Check if top products are concentrated
    const top3Percentage = topProducts.reduce((sum, p) => sum + p.percentageOfTotal, 0)
    if (top3Percentage > 60) {
      recommendations.push({
        id: "diversification",
        type: "warning",
        category: "growth",
        title: "Alta concentración en pocos productos",
        description: `Los 3 productos principales representan el ${top3Percentage.toFixed(1)}% de tus ingresos. Esto puede ser riesgoso si la demanda cambia.`,
        impact: "medium",
        actionItems: [
          "Explorar nuevas variedades de productos agrícolas",
          "Realizar encuestas a clientes sobre productos de interés",
          "Probar productos estacionales para diversificar",
        ],
      })
    }

    return recommendations
  }

  private analyzeLowPerformingProducts(): Recommendation[] {
    const recommendations: Recommendation[] = []
    const lowProducts = this.analysis.lowPerformingProducts

    if (lowProducts.length > 0) {
      const lowestProduct = lowProducts[0]

      recommendations.push({
        id: "low-performing-action",
        type: "warning",
        category: "inventory",
        title: `${lowestProduct.product} tiene baja rotación`,
        description: `Este producto solo representa el ${lowestProduct.percentageOfTotal.toFixed(1)}% de tus ventas. Considera estrategias para mejorar su rendimiento o reducir inventario.`,
        impact: "medium",
        actionItems: [
          "Reducir el inventario de este producto",
          "Implementar promociones o descuentos temporales",
          "Evaluar si el producto sigue siendo relevante para tus clientes",
          "Considerar reemplazarlo con productos de mayor demanda",
        ],
      })
    }

    return recommendations
  }

  private analyzeBranchPerformance(): Recommendation[] {
    const recommendations: Recommendation[] = []
    const branches = this.analysis.branchComparison

    if (branches.length >= 2) {
      const bestBranch = branches[0]
      const worstBranch = branches[branches.length - 1]

      const performanceGap = ((bestBranch.totalRevenue - worstBranch.totalRevenue) / bestBranch.totalRevenue) * 100

      if (performanceGap > 30) {
        recommendations.push({
          id: "branch-performance-gap",
          type: "action",
          category: "operations",
          title: `Gran diferencia de rendimiento entre sucursales`,
          description: `${bestBranch.branch} supera a ${worstBranch.branch} por ${performanceGap.toFixed(1)}%. Hay oportunidades de mejora significativas.`,
          impact: "high",
          actionItems: [
            `Replicar las mejores prácticas de ${bestBranch.branch} en otras sucursales`,
            "Capacitar al personal de sucursales con menor rendimiento",
            "Analizar diferencias en ubicación, horarios y estrategias de venta",
            "Considerar ajustar el inventario según la demanda local",
          ],
        })
      }

      // Analyze product mix differences
      const bestProducts = bestBranch.topProducts.map((p) => p.product)
      const worstProducts = worstBranch.topProducts.map((p) => p.product)
      const commonProducts = bestProducts.filter((p) => worstProducts.includes(p))

      if (commonProducts.length < 2) {
        recommendations.push({
          id: "branch-product-mix",
          type: "info",
          category: "marketing",
          title: "Diferentes productos lideran en cada sucursal",
          description: `Las sucursales tienen preferencias de productos distintas. Personaliza el inventario según la demanda local.`,
          impact: "medium",
          actionItems: [
            "Ajustar el inventario de cada sucursal según sus productos top",
            "Realizar promociones localizadas",
            "Estudiar las preferencias demográficas de cada zona",
          ],
        })
      }
    }

    return recommendations
  }

  private analyzeTrends(): Recommendation[] {
    const recommendations: Recommendation[] = []
    const { growthRate, seasonalPattern } = this.analysis.trends

    if (growthRate > 10) {
      recommendations.push({
        id: "positive-growth",
        type: "success",
        category: "growth",
        title: `Excelente crecimiento del ${growthRate.toFixed(1)}%`,
        description:
          "Tus ventas están en tendencia positiva. Es el momento ideal para expandir y optimizar operaciones.",
        impact: "high",
        actionItems: [
          "Considerar aumentar la capacidad de producción o inventario",
          "Explorar nuevos canales de distribución",
          "Invertir en marketing para acelerar el crecimiento",
          "Evaluar la posibilidad de abrir nuevas sucursales",
        ],
      })
    } else if (growthRate < -5) {
      recommendations.push({
        id: "negative-growth",
        type: "warning",
        category: "operations",
        title: `Decrecimiento del ${Math.abs(growthRate).toFixed(1)}%`,
        description: "Tus ventas están disminuyendo. Es importante tomar acciones correctivas pronto.",
        impact: "high",
        actionItems: [
          "Realizar encuestas de satisfacción a clientes",
          "Revisar precios y compararlos con la competencia",
          "Mejorar la calidad del servicio y atención al cliente",
          "Implementar campañas de retención de clientes",
        ],
      })
    }

    if (seasonalPattern === "Alta variabilidad") {
      recommendations.push({
        id: "seasonal-planning",
        type: "info",
        category: "operations",
        title: "Patrón estacional marcado detectado",
        description: "Tus ventas varían significativamente entre periodos. Planifica mejor tu inventario y recursos.",
        impact: "medium",
        actionItems: [
          "Aumentar inventario antes de periodos de alta demanda",
          "Reducir costos fijos durante temporadas bajas",
          "Ofrecer productos complementarios en temporada baja",
          "Planificar campañas de marketing según la estacionalidad",
        ],
      })
    }

    return recommendations
  }

  private analyzePricingOpportunities(): Recommendation[] {
    const recommendations: Recommendation[] = []
    const products = this.analysis.topProducts

    // Find products with high volume but potentially low margins
    const highVolumeProducts = products.filter((p) => p.salesCount > 10)

    if (highVolumeProducts.length > 0) {
      const avgPrice = highVolumeProducts.reduce((sum, p) => sum + p.averagePrice, 0) / highVolumeProducts.length

      const lowPriceProducts = highVolumeProducts.filter((p) => p.averagePrice < avgPrice * 0.7)

      if (lowPriceProducts.length > 0) {
        recommendations.push({
          id: "pricing-optimization",
          type: "action",
          category: "pricing",
          title: "Oportunidad de optimización de precios",
          description: `Algunos productos de alta demanda tienen precios por debajo del promedio. Considera ajustes estratégicos.`,
          impact: "medium",
          actionItems: [
            "Realizar pruebas de precio en productos de alta demanda",
            "Analizar la elasticidad de precios de tus productos",
            "Considerar aumentos graduales del 5-10%",
            "Ofrecer paquetes o combos para aumentar el ticket promedio",
          ],
        })
      }
    }

    // Check average transaction value
    const avgTransaction = this.analysis.summary.averageTransaction
    if (avgTransaction < 50000) {
      recommendations.push({
        id: "increase-ticket",
        type: "action",
        category: "marketing",
        title: "Oportunidad de aumentar el ticket promedio",
        description: `Tu venta promedio es relativamente baja. Implementa estrategias para aumentar el valor por transacción.`,
        impact: "medium",
        actionItems: [
          "Ofrecer descuentos por volumen (ej: 3x2, compra más ahorra más)",
          "Crear paquetes de productos complementarios",
          "Implementar programa de fidelización",
          "Capacitar al personal en técnicas de venta cruzada",
        ],
      })
    }

    return recommendations
  }
}

export function generateRecommendations(analysis: AnalysisResult): Recommendation[] {
  const engine = new RecommendationsEngine(analysis)
  return engine.generateRecommendations()
}
