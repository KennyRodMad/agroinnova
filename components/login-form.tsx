"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

export function LoginForm() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    // Simulate authentication
    setTimeout(() => {
      // Store user session in localStorage
      localStorage.setItem(
        "agroinnova_user",
        JSON.stringify({
          email,
          name: email.split("@")[0],
          loginTime: new Date().toISOString(),
        }),
      )

      toast({
        title: "Inicio de sesión exitoso",
        description: "Bienvenido a AGROINNOVA",
      })

      setIsLoading(false)
      router.push("/dashboard")
    }, 1000)
  }

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    // Simulate registration
    setTimeout(() => {
      // Store user in localStorage (in production, this would be in a database)
      const users = JSON.parse(localStorage.getItem("agroinnova_users") || "[]")
      users.push({ name, email, password })
      localStorage.setItem("agroinnova_users", JSON.stringify(users))

      // Auto login after registration
      localStorage.setItem(
        "agroinnova_user",
        JSON.stringify({
          email,
          name,
          loginTime: new Date().toISOString(),
        }),
      )

      toast({
        title: "Registro exitoso",
        description: "Tu cuenta ha sido creada correctamente",
      })

      setIsLoading(false)
      router.push("/dashboard")
    }, 1000)
  }

  return (
    // Usamos fondo claro para el formulario de inicio (combina con el degradado verde)
    <Card className="border-2 bg-white text-black">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold">Bienvenido</CardTitle>
        <CardDescription>
          {activeTab === 'login'
            ? 'Ingresa tus credenciales para acceder a la plataforma'
            : 'Rellena el formulario para crear tu cuenta. Después podrás iniciar sesión con tus credenciales.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
  <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'login' | 'register')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="login">Iniciar Sesión</TabsTrigger>
            <TabsTrigger value="register">Registrarse</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <Input id="email" name="email" type="email" placeholder="tu@email.com" required disabled={isLoading} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="register-name">Nombre Completo</Label>
                <Input
                  id="register-name"
                  name="name"
                  type="text"
                  placeholder="Juan Pérez"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-email">Correo Electrónico</Label>
                <Input
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="tu@email.com"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-password">Contraseña</Label>
                <Input
                  id="register-password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  required
                  minLength={6}
                  disabled={isLoading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Creando cuenta..." : "Crear Cuenta"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
