import { LoginForm } from "@/components/login-form"
import { Sprout, TrendingUp, BarChart3 } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding and features */}
      <div className="hidden lg:flex lg:w-1/2 bg-linear-to-br from-primary via-primary/90 to-accent p-12 flex-col justify-between text-primary-foreground">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-primary-foreground/10 backdrop-blur-sm p-3 rounded-xl">
              <Sprout className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold">AGROINNOVA</h1>
          </div>

          <div className="space-y-8 mt-16">
            <div className="flex gap-4">
              <div className="bg-primary-foreground/10 backdrop-blur-sm p-3 rounded-xl h-fit">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Análisis Inteligente</h3>
                <p className="text-primary-foreground/80 leading-relaxed">
                  Identifica patrones de ventas, productos más vendidos y periodos de mayor demanda automáticamente.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="bg-primary-foreground/10 backdrop-blur-sm p-3 rounded-xl h-fit">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Reportes Visuales</h3>
                <p className="text-primary-foreground/80 leading-relaxed">
                  Dashboards interactivos y gráficos claros para tomar decisiones estratégicas informadas.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-sm text-primary-foreground/60">
          <p>Fortaleciendo microempresas agrícolas en Guamal, San Fernando y Talaigua</p>
        </div>
      </div>

      {/* Right side - Login form (fondo claro que combina con el degradado verde) */}
      <div className="flex-1 flex items-center justify-center p-8 bg-linear-to-br from-[#ecfff4] via-[#e6f9ec] to-[#dff5e6]">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <div className="inline-flex items-center gap-2 mb-4">
              <Sprout className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">AGROINNOVA</h1>
            </div>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
