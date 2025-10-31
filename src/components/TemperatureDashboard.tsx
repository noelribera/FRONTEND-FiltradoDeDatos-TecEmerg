import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ComposedChart, Bar } from 'recharts';
import type { DataSource } from '../App';
import { Badge } from './ui/badge';
import { Thermometer, TrendingUp, TrendingDown } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

type TemperatureDashboardProps = {
  dataSources: DataSource[];
};

export function TemperatureDashboard({ dataSources }: TemperatureDashboardProps) {
  const [tempData, setTempData] = useState<any[]>([]);
  const [zoneData, setZoneData] = useState<any[]>([]);
  const [currentTemp, setCurrentTemp] = useState(0);
  const [trend, setTrend] = useState<'up' | 'down' | 'stable'>('stable');

  useEffect(() => {
    const generateTempData = () => {
      // Check if we have file data from any source
      const fileSource = dataSources.find(ds => ds.isFile && ds.fileData);
      
      if (fileSource && fileSource.fileData) {
        // Use uploaded file data
        const fileData = fileSource.fileData.slice(0, 30).map((row: any, idx: number) => {
          const keys = Object.keys(row);
          const timeField = keys.find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('timestamp')) || keys[0];
          const tempField = keys.find(k => k.toLowerCase().includes('temp') || k.toLowerCase().includes('temperatura') || k.toLowerCase().includes('value')) || keys[1];
          const humidityField = keys.find(k => k.toLowerCase().includes('humid') || k.toLowerCase().includes('humedad'));
          
          const temp = Number(row[tempField]) || 22;
          return {
            time: row[timeField] || `T${idx}`,
            sensor1: temp + Math.random() * 2 - 1,
            sensor2: temp + Math.random() * 3 - 1.5,
            sensor3: temp + Math.random() * 2 - 1,
            promedio: temp,
            humedad: humidityField ? Number(row[humidityField]) : 45 + Math.random() * 20
          };
        });
        setTempData(fileData);
        
        const latest = fileData[fileData.length - 1] || { promedio: 22 };
        const previous = fileData[fileData.length - 2] || { promedio: 22 };
        setCurrentTemp(latest.promedio);
        
        if (latest.promedio > previous.promedio + 0.5) setTrend('up');
        else if (latest.promedio < previous.promedio - 0.5) setTrend('down');
        else setTrend('stable');
      } else {
        // Generate simulated data
        const now = new Date();
        const data = Array.from({ length: 30 }, (_, i) => {
          const time = new Date(now.getTime() - (29 - i) * 60000);
          const baseTemp = 22;
          return {
            time: time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
            sensor1: baseTemp + Math.random() * 8 - 2,
            sensor2: baseTemp + Math.random() * 10 - 3,
            sensor3: baseTemp + Math.random() * 6 - 1,
            promedio: baseTemp + Math.random() * 7 - 2,
            humedad: 45 + Math.random() * 20
          };
        });
        setTempData(data);
        
        const latest = data[data.length - 1];
        const previous = data[data.length - 2];
        setCurrentTemp(latest.promedio);
        
        if (latest.promedio > previous.promedio + 0.5) setTrend('up');
        else if (latest.promedio < previous.promedio - 0.5) setTrend('down');
        else setTrend('stable');
      }

      // Datos por zona (siempre simulados)
      const zones = [
        { zona: 'Zona A', temp: 20 + Math.random() * 8, humedad: 40 + Math.random() * 25 },
        { zona: 'Zona B', temp: 22 + Math.random() * 6, humedad: 45 + Math.random() * 20 },
        { zona: 'Zona C', temp: 19 + Math.random() * 9, humedad: 50 + Math.random() * 15 },
        { zona: 'Zona D', temp: 23 + Math.random() * 7, humedad: 42 + Math.random() * 23 }
      ];
      setZoneData(zones);
    };

    generateTempData();
    const interval = setInterval(generateTempData, 4000);
    return () => clearInterval(interval);
  }, [dataSources]);

  const getTempStatus = (temp: number) => {
    if (temp < 18) return { label: 'Frío', color: 'bg-blue-500' };
    if (temp < 25) return { label: 'Óptimo', color: 'bg-green-500' };
    if (temp < 30) return { label: 'Cálido', color: 'bg-yellow-500' };
    return { label: 'Caliente', color: 'bg-red-500' };
  };

  const status = getTempStatus(currentTemp);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Monitor de Temperatura</h2>
        <p className="text-gray-600">Seguimiento térmico en tiempo real</p>
      </div>

      {/* Current Temperature */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Temperatura Actual</p>
                <div className="flex items-center gap-3">
                  <p className="text-gray-900">{currentTemp.toFixed(1)}°C</p>
                  <Badge variant="secondary" className="gap-2">
                    <div className={`h-2 w-2 ${status.color} rounded-full`} />
                    {status.label}
                  </Badge>
                </div>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <Thermometer className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-2">Tendencia</p>
                <div className="flex items-center gap-2">
                  {trend === 'up' && <TrendingUp className="h-5 w-5 text-red-600" />}
                  {trend === 'down' && <TrendingDown className="h-5 w-5 text-blue-600" />}
                  <p className="text-gray-900">
                    {trend === 'up' ? 'Subiendo' : trend === 'down' ? 'Bajando' : 'Estable'}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div>
              <p className="text-sm text-gray-600 mb-2">Sensores Activos</p>
              <p className="text-gray-900">{dataSources.length} sensores</p>
              <p className="text-sm text-gray-500 mt-1">Todos operativos</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {currentTemp > 28 && (
        <Alert className="mb-8 border-orange-200 bg-orange-50">
          <Thermometer className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800">
            Alerta: La temperatura ha superado el umbral de 28°C
          </AlertDescription>
        </Alert>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Temperatura por Sensor</CardTitle>
            <CardDescription>Últimos 30 minutos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={tempData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis label={{ value: '°C', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sensor1" stroke="#3b82f6" name="Sensor 1" strokeWidth={2} />
                <Line type="monotone" dataKey="sensor2" stroke="#f97316" name="Sensor 2" strokeWidth={2} />
                <Line type="monotone" dataKey="sensor3" stroke="#22c55e" name="Sensor 3" strokeWidth={2} />
                <Line type="monotone" dataKey="promedio" stroke="#8b5cf6" name="Promedio" strokeWidth={2} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Temperatura y Humedad</CardTitle>
            <CardDescription>Relación térmica</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={tempData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis yAxisId="left" label={{ value: '°C', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: '%', angle: 90, position: 'insideRight' }} />
                <Tooltip />
                <Legend />
                <Area yAxisId="left" type="monotone" dataKey="promedio" fill="#f97316" stroke="#f97316" fillOpacity={0.3} name="Temperatura" />
                <Bar yAxisId="right" dataKey="humedad" fill="#3b82f6" name="Humedad" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Zone Data */}
      <Card>
        <CardHeader>
          <CardTitle>Temperatura por Zona</CardTitle>
          <CardDescription>Distribución actual de sensores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {zoneData.map((zone) => {
              const zoneStatus = getTempStatus(zone.temp);
              return (
                <div key={zone.zona} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-gray-900">{zone.zona}</p>
                    <div className={`h-2 w-2 ${zoneStatus.color} rounded-full`} />
                  </div>
                  <p className="text-gray-900 mb-1">{zone.temp.toFixed(1)}°C</p>
                  <p className="text-sm text-gray-600">Humedad: {zone.humedad.toFixed(0)}%</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
