"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sprout, LayoutDashboard, Upload, BarChart3, FileText, LogOut } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem("agroinnova_user")
    if (!userData) {
      router.push("/")
    } else {
      setUser(JSON.parse(userData))
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("agroinnova_user")
    router.push("/")
  }

  if (!user) {
    return null
  }

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Panel de Control" },
    { href: "/dashboard/upload", icon: Upload, label: "Cargar Datos" },
    { href: "/dashboard/analytics", icon: BarChart3, label: "Análisis" },
    { href: "/dashboard/reports", icon: FileText, label: "Reportes" },
  ]

  return (
    <div className="min-h-screen flex bg-black">
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-[#0a0a0a] via-[#0d0d0d] to-[#080808] border-r border-gray-800 flex flex-col shadow-lg">
        <div className="p-6 border-b border-gray-800 bg-gradient-to-r from-primary/10 to-transparent">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-primary/80 p-2.5 rounded-xl shadow-md">
              <Sprout className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg text-white">AGROINNOVA</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 transition-all duration-200 text-white",
                    isActive
                      ? "bg-gradient-to-r from-primary/20 to-primary/10 text-primary font-semibold shadow-sm border border-primary/30 hover:bg-primary/25"
                      : "hover:bg-gray-800 hover:text-primary text-gray-300"
                  )}
                >
                  <item.icon className={cn("h-5 w-5", isActive && "text-primary")} />
                  {item.label}
                </Button>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-800 bg-gray-900/50">
          <div className="mb-3 px-3 py-2 bg-gray-800/50 rounded-lg border border-gray-700/50">
            <p className="font-semibold text-sm text-white">{user.name}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
          <Button 
            variant="outline" 
            className="w-full justify-start gap-3 bg-gray-800/50 hover:bg-red-900/20 hover:text-red-400 hover:border-red-800/50 transition-colors text-gray-300 border-gray-700" 
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            Cerrar Sesión
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto bg-black">
        <div className="p-8">{children}</div>
      </main>
    </div>
  )
}
