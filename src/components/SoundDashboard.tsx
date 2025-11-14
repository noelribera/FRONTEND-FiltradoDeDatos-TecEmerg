import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import type { DataSource } from '../App';
import { Badge } from './ui/badge';
import { Volume2, VolumeX, Volume1 } from 'lucide-react';

type SoundDashboardProps = {
  dataSources: DataSource[];
};

export function SoundDashboard({ dataSources }: SoundDashboardProps) {
  const [soundData, setSoundData] = useState<any[]>([]);
  const [frequencyData, setFrequencyData] = useState<any[]>([]);
  const [currentLevel, setCurrentLevel] = useState(0);

  useEffect(() => {
    const generateSoundData = () => {
      // Check if we have file data from any source
      const fileSource = dataSources.find(ds => ds.isFile && ds.fileData);
      
      if (fileSource && fileSource.fileData) {
        // Use uploaded file data
        const fileData = fileSource.fileData.slice(0, 30).map((row: any, idx: number) => {
          const keys = Object.keys(row);
          // Try to find relevant fields (flexible mapping)
          const timeField = keys.find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('timestamp')) || keys[0];
          const valueField = keys.find(k => k.toLowerCase().includes('sound') || k.toLowerCase().includes('nivel') || k.toLowerCase().includes('value')) || keys[1];
          
          return {
            time: row[timeField] || `T${idx}`,
            nivel: Number(row[valueField]) || 50,
            pico: Number(row[valueField]) * 1.2 || 60,
            promedio: Number(row[valueField]) * 0.9 || 45
          };
        });
        setSoundData(fileData);
        setCurrentLevel(fileData[fileData.length - 1]?.nivel || 50);
      } else {
        // Generate simulated data
        const now = new Date();
        const data = Array.from({ length: 30 }, (_, i) => {
          const time = new Date(now.getTime() - (29 - i) * 30000);
          return {
            time: time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            nivel: 40 + Math.random() * 40,
            pico: 50 + Math.random() * 30,
            promedio: 45 + Math.random() * 25
          };
        });
        setSoundData(data);
        setCurrentLevel(data[data.length - 1].nivel);
      }

      // Datos de frecuencia (siempre simulados)
      const freqData = [
        { frecuencia: '20Hz', amplitud: 30 + Math.random() * 40 },
        { frecuencia: '100Hz', amplitud: 40 + Math.random() * 30 },
        { frecuencia: '500Hz', amplitud: 50 + Math.random() * 25 },
        { frecuencia: '1kHz', amplitud: 45 + Math.random() * 30 },
        { frecuencia: '5kHz', amplitud: 35 + Math.random() * 35 },
        { frecuencia: '10kHz', amplitud: 25 + Math.random() * 40 },
        { frecuencia: '20kHz', amplitud: 20 + Math.random() * 30 }
      ];
      setFrequencyData(freqData);
    };

    generateSoundData();
    const interval = setInterval(generateSoundData, 3000);
    return () => clearInterval(interval);
  }, [dataSources]);

  const getSoundLevelStatus = (level: number) => {
    if (level < 50) return { label: 'Bajo', color: 'bg-green-500', icon: VolumeX };
    if (level < 70) return { label: 'Moderado', color: 'bg-yellow-500', icon: Volume1 };
    return { label: 'Alto', color: 'bg-red-500', icon: Volume2 };
  };

  const status = getSoundLevelStatus(currentLevel);
  const StatusIcon = status.icon;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-gray-900 mb-2">Monitor de Sonido</h2>
        <p className="text-gray-600">Análisis en tiempo real de niveles de ruido</p>
      </div>

      {/* Current Level */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Nivel Actual de Sonido</p>
              <div className="flex items-center gap-4">
                <p className="text-gray-900">{currentLevel.toFixed(1)} dB</p>
                <Badge variant="secondary" className="gap-2">
                  <div className={`h-2 w-2 ${status.color} rounded-full`} />
                  {status.label}
                </Badge>
              </div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <StatusIcon className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Historial de Niveles</CardTitle>
            <CardDescription>Últimos 15 minutos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={soundData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis label={{ value: 'dB', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="nivel" stroke="#3b82f6" name="Nivel Actual" strokeWidth={2} />
                <Line type="monotone" dataKey="pico" stroke="#ef4444" name="Picos" strokeWidth={2} />
                <Line type="monotone" dataKey="promedio" stroke="#22c55e" name="Promedio" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Análisis de Frecuencias</CardTitle>
            <CardDescription>Espectro de frecuencias actual</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={frequencyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="frecuencia" />
                <YAxis label={{ value: 'Amplitud (dB)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Bar dataKey="amplitud" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Radar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Distribución Espacial del Sonido</CardTitle>
          <CardDescription>Niveles por zona de monitoreo</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={[
              { zona: 'Norte', nivel: 50 + Math.random() * 30 },
              { zona: 'Sur', nivel: 45 + Math.random() * 35 },
              { zona: 'Este', nivel: 55 + Math.random() * 25 },
              { zona: 'Oeste', nivel: 48 + Math.random() * 32 },
              { zona: 'Centro', nivel: 60 + Math.random() * 20 },
              { zona: 'Subsuelo', nivel: 40 + Math.random() * 30 }
            ]}>
              <PolarGrid />
              <PolarAngleAxis dataKey="zona" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar name="Nivel de Sonido" dataKey="nivel" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
