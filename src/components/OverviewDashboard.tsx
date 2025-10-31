import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Activity, Thermometer, Layers, TrendingUp, Upload } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { DataSource } from '../App';
import { DataPreviewCard } from './DataPreviewCard';

type OverviewDashboardProps = {
  dataSources: DataSource[];
};

export function OverviewDashboard({ dataSources }: OverviewDashboardProps) {
  const [realtimeData, setRealtimeData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    soundAvg: 0,
    tempAvg: 0,
    undergroundAvg: 0,
    alerts: 0
  });

  useEffect(() => {
    // Generar datos en tiempo real simulados
    const generateData = () => {
      const now = new Date();
      const newData = Array.from({ length: 20 }, (_, i) => {
        const time = new Date(now.getTime() - (19 - i) * 60000);
        return {
          time: time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
          sonido: 45 + Math.random() * 30,
          temperatura: 20 + Math.random() * 10,
          soterrado: 15 + Math.random() * 20
        };
      });
      setRealtimeData(newData);

      // Calcular estadísticas
      const latest = newData[newData.length - 1];
      setStats({
        soundAvg: Math.round(latest.sonido * 10) / 10,
        tempAvg: Math.round(latest.temperatura * 10) / 10,
        undergroundAvg: Math.round(latest.soterrado * 10) / 10,
        alerts: Math.floor(Math.random() * 3)
      });
    };

    generateData();
    const interval = setInterval(generateData, 5000);
    return () => clearInterval(interval);
  }, []);

  const statCards = [
    {
      title: 'Nivel de Sonido',
      value: `${stats.soundAvg} dB`,
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Temperatura Promedio',
      value: `${stats.tempAvg}°C`,
      icon: Thermometer,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Sensores Soterrados',
      value: `${stats.undergroundAvg} u`,
      icon: Layers,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Alertas Activas',
      value: stats.alerts.toString(),
      icon: TrendingUp,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Vista General del Sistema</h2>
        <p className="text-gray-600">Monitoreo en tiempo real de todos los sensores</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-lg`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Tendencias en Tiempo Real</CardTitle>
            <CardDescription>Últimos 20 minutos de datos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={realtimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sonido" stroke="#3b82f6" name="Sonido (dB)" strokeWidth={2} />
                <Line type="monotone" dataKey="temperatura" stroke="#f97316" name="Temperatura (°C)" strokeWidth={2} />
                <Line type="monotone" dataKey="soterrado" stroke="#22c55e" name="Soterrado" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Área de Cobertura</CardTitle>
            <CardDescription>Visualización de áreas monitoreadas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={realtimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="sonido" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} name="Sonido" />
                <Area type="monotone" dataKey="temperatura" stackId="2" stroke="#f97316" fill="#f97316" fillOpacity={0.6} name="Temperatura" />
                <Area type="monotone" dataKey="soterrado" stackId="3" stroke="#22c55e" fill="#22c55e" fillOpacity={0.6} name="Soterrado" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* File Data Previews */}
      {dataSources.filter(ds => ds.isFile && ds.fileData).length > 0 && (
        <div className="mb-8">
          <h3 className="text-gray-900 mb-4">Archivos Cargados</h3>
          <div className="grid grid-cols-1 gap-6">
            {dataSources
              .filter(ds => ds.isFile && ds.fileData)
              .map(source => (
                <DataPreviewCard key={source.id} dataSource={source} />
              ))}
          </div>
        </div>
      )}

      {/* Data Sources Status */}
      <Card>
        <CardHeader>
          <CardTitle>Estado de Fuentes de Datos</CardTitle>
          <CardDescription>Conexiones activas: {dataSources.length}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {dataSources.map((source) => (
              <div key={source.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  {source.isFile ? (
                    <Upload className="h-4 w-4 text-blue-600" />
                  ) : (
                    <div className="h-2 w-2 bg-green-500 rounded-full" />
                  )}
                  <div>
                    <p className="text-gray-900">{source.name}</p>
                    <p className="text-sm text-gray-500">
                      {source.isFile 
                        ? `Archivo local (${source.fileData?.length || 0} registros)`
                        : source.url}
                    </p>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  {source.type.toUpperCase()} • {source.category}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
