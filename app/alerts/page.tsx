"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bell, AlertCircle, AlertTriangle, Info, CheckCircle, Trash2, MessageSquare } from "lucide-react"
import { useState } from "react"

// Mock alerts data
const alertsData = [
  {
    id: 1,
    sensor: "Zona A - Temperatura",
    message: "Temperatura superior a 28°C",
    severity: "high",
    timestamp: "hace 5 minutos",
    status: "active",
    zone: "Zona A",
    value: "28.5°C",
  },
  {
    id: 2,
    sensor: "Zona B - CO₂",
    message: "Nivel de CO₂ superior a 500 ppm",
    severity: "medium",
    timestamp: "hace 15 minutos",
    status: "active",
    zone: "Zona B",
    value: "520 ppm",
  },
  {
    id: 3,
    sensor: "Zona C - Humedad",
    message: "Humedad inferior a 40%",
    severity: "low",
    timestamp: "hace 1 hora",
    status: "acknowledged",
    zone: "Zona C",
    value: "38%",
  },
  {
    id: 4,
    sensor: "Zona A - Sonido",
    message: "Nivel de ruido superior a 85 dB",
    severity: "high",
    timestamp: "hace 2 horas",
    status: "resolved",
    zone: "Zona A",
    value: "87 dB",
  },
  {
    id: 5,
    sensor: "Zona B - Temperatura",
    message: "Temperatura inferior a 15°C",
    severity: "medium",
    timestamp: "hace 3 horas",
    status: "resolved",
    zone: "Zona B",
    value: "14.2°C",
  },
]

const severityConfig = {
  high: { color: "bg-red-500/20", textColor: "text-red-400", icon: AlertCircle, label: "Crítica" },
  medium: { color: "bg-yellow-500/20", textColor: "text-yellow-400", icon: AlertTriangle, label: "Media" },
  low: { color: "bg-blue-500/20", textColor: "text-blue-400", icon: Info, label: "Baja" },
}

const statusConfig = {
  active: { label: "Activa", color: "bg-red-500/20 text-red-400" },
  acknowledged: { label: "Reconocida", color: "bg-yellow-500/20 text-yellow-400" },
  resolved: { label: "Resuelta", color: "bg-green-500/20 text-green-400" },
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState(alertsData)
  const [filterStatus, setFilterStatus] = useState("all")

  const filteredAlerts = filterStatus === "all" ? alerts : alerts.filter((a) => a.status === filterStatus)

  const handleAcknowledge = (id) => {
    setAlerts(alerts.map((a) => (a.id === id ? { ...a, status: "acknowledged" } : a)))
  }

  const handleResolve = (id) => {
    setAlerts(alerts.map((a) => (a.id === id ? { ...a, status: "resolved" } : a)))
  }

  const handleDelete = (id) => {
    setAlerts(alerts.filter((a) => a.id !== id))
  }

  const activeCount = alerts.filter((a) => a.status === "active").length
  const highSeverityCount = alerts.filter((a) => a.severity === "high" && a.status === "active").length

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white">Alertas e Incidencias</h1>
          <p className="text-sm text-slate-400">{activeCount} alertas activas</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Alertas Activas</p>
                <p className="text-3xl font-bold text-white">{activeCount}</p>
              </div>
              <Bell className="w-8 h-8 text-blue-400" />
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Críticas</p>
                <p className="text-3xl font-bold text-red-400">{highSeverityCount}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Resueltas</p>
                <p className="text-3xl font-bold text-green-400">
                  {alerts.filter((a) => a.status === "resolved").length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </Card>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {["all", "active", "acknowledged", "resolved"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                filterStatus === status ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {status === "all"
                ? "Todas"
                : status === "active"
                  ? "Activas"
                  : status === "acknowledged"
                    ? "Reconocidas"
                    : "Resueltas"}
            </button>
          ))}
        </div>

        {/* Alerts List */}
        <div className="space-y-4 pb-24 md:pb-8">
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((alert) => {
              const SeverityIcon = severityConfig[alert.severity].icon
              return (
                <Card
                  key={alert.id}
                  className="bg-slate-800 border-slate-700 p-6 hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    {/* Severity Icon */}
                    <div className={`${severityConfig[alert.severity].color} p-3 rounded-lg flex-shrink-0`}>
                      <SeverityIcon className={`w-5 h-5 ${severityConfig[alert.severity].textColor}`} />
                    </div>

                    {/* Alert Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <p className="text-white font-semibold">{alert.sensor}</p>
                          <p className="text-slate-400 text-sm">{alert.message}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusConfig[alert.status].color}`}
                        >
                          {statusConfig[alert.status].label}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                        <span>Zona: {alert.zone}</span>
                        <span>Valor: {alert.value}</span>
                        <span>{alert.timestamp}</span>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 flex-wrap">
                        {alert.status === "active" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-slate-600 text-slate-300 hover:bg-slate-700 text-xs bg-transparent"
                              onClick={() => handleAcknowledge(alert.id)}
                            >
                              Reconocer
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-slate-600 text-slate-300 hover:bg-slate-700 text-xs bg-transparent"
                              onClick={() => handleResolve(alert.id)}
                            >
                              Resolver
                            </Button>
                          </>
                        )}

                        {alert.status === "acknowledged" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-600 text-slate-300 hover:bg-slate-700 text-xs bg-transparent"
                            onClick={() => handleResolve(alert.id)}
                          >
                            Resolver
                          </Button>
                        )}

                        <Button size="sm" variant="ghost" className="text-slate-400 hover:text-white text-xs">
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Comentar
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-slate-400 hover:text-red-400 text-xs ml-auto"
                          onClick={() => handleDelete(alert.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })
          ) : (
            <Card className="bg-slate-800 border-slate-700 p-12 text-center">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
              <p className="text-slate-300 text-lg">No hay alertas en este estado</p>
              <p className="text-slate-500 text-sm mt-2">Todo está funcionando correctamente</p>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
