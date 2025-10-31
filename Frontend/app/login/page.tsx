"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { AlertCircle, Mail, Lock } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [step, setStep] = useState<"email" | "password">("email")

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) {
      setError("Por favor ingresa tu email")
      return
    }
    setError("")
    setStep("password")
  }

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!password) {
      setError("Por favor ingresa tu contraseña")
      return
    }
    setIsLoading(true)
    // Simular login
    setTimeout(() => {
      setIsLoading(false)
      // Aquí iría la lógica de autenticación real
      console.log("Login:", { email, password })
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-blue-600 mb-4">
            <div className="w-6 h-6 bg-white rounded-sm"></div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">SensorHub</h1>
          <p className="text-slate-400">Monitoreo en tiempo real</p>
        </div>

        {/* Login Card */}
        <Card className="bg-slate-800 border-slate-700 p-6 mb-6">
          <form onSubmit={step === "email" ? handleEmailSubmit : handlePasswordSubmit}>
            {step === "email" ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                    <Input
                      type="email"
                      placeholder="tu@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                      autoFocus
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                  Continuar
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4 p-3 bg-slate-700 rounded-lg">
                  <Mail className="w-4 h-4 text-blue-400" />
                  <span className="text-sm text-slate-300">{email}</span>
                  <button
                    type="button"
                    onClick={() => setStep("email")}
                    className="ml-auto text-xs text-blue-400 hover:text-blue-300"
                  >
                    Cambiar
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Contraseña</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 bg-slate-700 border-slate-600 text-white placeholder:text-slate-500"
                      autoFocus
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <span className="text-sm text-red-400">{error}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
                >
                  {isLoading ? "Ingresando..." : "Ingresar"}
                </Button>
              </div>
            )}
          </form>
        </Card>

        {/* Footer Links */}
        <div className="text-center space-y-2">
          <button className="text-sm text-blue-400 hover:text-blue-300">¿Olvidaste tu contraseña?</button>
          <p className="text-sm text-slate-400">
            ¿No tienes cuenta? <button className="text-blue-400 hover:text-blue-300">Regístrate</button>
          </p>
        </div>
      </div>
    </div>
  )
}
