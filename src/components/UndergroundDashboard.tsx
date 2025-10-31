import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from 'recharts';
import type { DataSource } from '../App';
import { Badge } from './ui/badge';
import { Layers, Activity, AlertTriangle } from 'lucide-react';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';

type UndergroundDashboardProps = {
  dataSources: DataSource[];
};

export function UndergroundDashboard({ dataSources }: UndergroundDashboardProps) {
  const [sensorData, setSensorData] = useState<any[]>([]);
  const [depthData, setDepthData] = useState<any[]>([]);
  const [vibrationData, setVibrationData] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {
    const generateData = () => {
      const now = new Date();
      
      // Check if we have file data from any source
      const fileSource = dataSources.find(ds => ds.isFile && ds.fileData);
      
      if (fileSource && fileSource.fileData) {
        // Use uploaded file data
        const fileData = fileSource.fileData.slice(0, 25).map((row: any, idx: number) => {
          const keys = Object.keys(row);
          const timeField = keys.find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('timestamp')) || keys[0];
          const pressureField = keys.find(k => k.toLowerCase().includes('presion') || k.toLowerCase().includes('pressure') || k.toLowerCase().includes('value'));
          const humidityField = keys.find(k => k.toLowerCase().includes('humid') || k.toLowerCase().includes('humedad'));
          const stabilityField = keys.find(k => k.toLowerCase().includes('estab') || k.toLowerCase().includes('stability'));
          
          return {
            time: row[timeField] || `T${idx}`,
            presion: pressureField ? Number(row[pressureField]) : 15 + Math.random() * 15,
            humedad: humidityField ? Number(row[humidityField]) : 60 + Math.random() * 25,
            estabilidad: stabilityField ? Number(row[stabilityField]) : 70 + Math.random() * 20
          };
        });
        setSensorData(fileData);
      } else {
        // Generate simulated data
        const historical = Array.from({ length: 25 }, (_, i) => {
          const time = new Date(now.getTime() - (24 - i) * 120000);
          return {
            time: time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
            presion: 15 + Math.random() * 15,
            humedad: 60 + Math.random() * 25,
            estabilidad: 70 + Math.random() * 20
          };
        });
        setSensorData(historical);
      }

      // Datos por profundidad
      const depths = Array.from({ length: 10 }, (_, i) => ({
        profundidad: i * 5,
        temperatura: 18 - i * 0.5 + Math.random() * 2,
        presion: 10 + i * 2 + Math.random() * 3,
        densidad: 1.2 + i * 0.1 + Math.random() * 0.2
      }));
      setDepthData(depths);

      // Datos de vibración
      const vibrations = Array.from({ length: 30 }, (_, i) => ({
        x: i,
        y: Math.random() * 10,
        intensidad: Math.random() * 100
      }));
      setVibrationData(vibrations);

      // Generar alertas aleatorias
      const newAlerts: string[] = [];
      if (Math.random() > 0.7) newAlerts.push('Vibración detectada en Sensor 3');
      if (Math.random() > 0.8) newAlerts.push('Nivel de humedad elevado en profundidad 15m');
      setAlerts(newAlerts);
    };

    generateData();
    const interval = setInterval(generateData, 5000);
    return () => clearInterval(interval);
  }, [dataSources]);

  const latestData = sensorData[sensorData.length - 1] || { presion: 0, humedad: 0, estabilidad: 0 };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Sensores Soterrados</h2>
        <p className="text-gray-600">Monitoreo subterráneo en tiempo real</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">Presión del Suelo</p>
              <Layers className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-gray-900 mb-2">{latestData.presion?.toFixed(1)} kPa</p>
            <Progress value={latestData.presion * 3} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">Humedad Subterránea</p>
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-gray-900 mb-2">{latestData.humedad?.toFixed(1)}%</p>
            <Progress value={latestData.humedad} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-600">Estabilidad</p>
              <div className={latestData.estabilidad > 80 ? 'bg-green-50' : 'bg-yellow-50'} className="p-2 rounded-lg">
                <AlertTriangle className={`h-5 w-5 ${latestData.estabilidad > 80 ? 'text-green-600' : 'text-yellow-600'}`} />
              </div>
            </div>
            <p className="text-gray-900 mb-2">{latestData.estabilidad?.toFixed(1)}%</p>
            <Badge variant={latestData.estabilidad > 80 ? 'default' : 'secondary'}>
              {latestData.estabilidad > 80 ? 'Estable' : 'Monitorear'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="mb-8 space-y-3">
          {alerts.map((alert, idx) => (
            <Alert key={idx} className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">{alert}</AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Métricas en Tiempo Real</CardTitle>
            <CardDescription>Últimos 50 minutos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={sensorData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="presion" stroke="#22c55e" name="Presión (kPa)" strokeWidth={2} />
                <Line type="monotone" dataKey="humedad" stroke="#3b82f6" name="Humedad (%)" strokeWidth={2} />
                <Line type="monotone" dataKey="estabilidad" stroke="#8b5cf6" name="Estabilidad (%)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Perfil de Profundidad</CardTitle>
            <CardDescription>Mediciones verticales</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={depthData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="profundidad" type="category" label={{ value: 'Profundidad (m)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="temperatura" fill="#f97316" name="Temperatura (°C)" />
                <Bar dataKey="presion" fill="#22c55e" name="Presión (kPa)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Vibration Map */}
      <Card>
        <CardHeader>
          <CardTitle>Mapa de Vibraciones</CardTitle>
          <CardDescription>Detección sísmica micro</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" dataKey="x" name="Tiempo" />
              <YAxis type="number" dataKey="y" name="Amplitud" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter name="Vibraciones" data={vibrationData} fill="#3b82f6" />
            </ScatterChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Sensor Grid */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Estado de Sensores Individuales</CardTitle>
          <CardDescription>Red de monitoreo subterráneo</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }, (_, i) => {
              const isActive = Math.random() > 0.1;
              return (
                <div key={i} className={`p-4 rounded-lg ${isActive ? 'bg-green-50' : 'bg-gray-50'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm">Sensor {i + 1}</p>
                    <div className={`h-2 w-2 ${isActive ? 'bg-green-500' : 'bg-gray-400'} rounded-full ${isActive ? 'animate-pulse' : ''}`} />
                  </div>
                  <p className="text-xs text-gray-600">
                    Prof: {(5 + i * 5)}m
                  </p>
                  <p className="text-xs text-gray-600">
                    {isActive ? 'Activo' : 'Inactivo'}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
