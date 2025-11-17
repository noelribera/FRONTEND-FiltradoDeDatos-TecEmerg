/*import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Waves, Thermometer, Activity, Clock } from 'lucide-react';
import { SensorData } from '../App';

interface RealTimeMetricsProps {
  data: SensorData[];
  isRealTime: boolean;
}

export function RealTimeMetrics({ data, isRealTime }: RealTimeMetricsProps) {
  const latestData = data[data.length - 1];

  const getAverage = (field: 'sound' | 'temperature' | 'underground') => {
    if (data.length === 0) return 0;
    const values = data.map(d => d[field]).filter(v => v !== undefined) as number[];
    return values.length > 0 
      ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)
      : '0';
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>
            {isRealTime ? 'En Vivo' : 'Estado'}
          </CardTitle>
          <Clock className={`h-4 w-4 ${isRealTime ? 'text-green-500 animate-pulse' : 'text-slate-400'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl ${isRealTime ? 'text-green-600' : 'text-slate-600'}`}>
            {isRealTime ? 'Tiempo Real' : 'Datos Cargados'}
          </div>
          <p className="text-xs text-muted-foreground">
            {data.length} puntos de datos
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Sonido</CardTitle>
          <Waves className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl text-blue-600">
            {latestData?.sound?.toFixed(1) || '0'} dB
          </div>
          <p className="text-xs text-muted-foreground">
            Promedio: {getAverage('sound')} dB
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Temperatura</CardTitle>
          <Thermometer className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl text-orange-600">
            {latestData?.temperature?.toFixed(1) || '0'}°C
          </div>
          <p className="text-xs text-muted-foreground">
            Promedio: {getAverage('temperature')}°C
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>Soterrados</CardTitle>
          <Activity className="h-4 w-4 text-purple-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl text-purple-600">
            {latestData?.underground?.toFixed(1) || '0'}
          </div>
          <p className="text-xs text-muted-foreground">
            Promedio: {getAverage('underground')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
*/


import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Waves, Thermometer, Activity, Clock } from 'lucide-react';
import { SensorData } from '../App';

interface RealTimeMetricsProps {
  data: SensorData[];
  isRealTime: boolean;
  selectedSensor: number;
  onSensorSelect: (sensorIndex: number) => void;
}

export function RealTimeMetrics({ data, isRealTime, selectedSensor, onSensorSelect }: RealTimeMetricsProps) {
  const latestData = data[data.length - 1];

  const getAverage = (field: 'sound' | 'temperature' | 'underground') => {
    if (data.length === 0) return 0;
    const values = data.map(d => d[field]).filter(v => v !== undefined) as number[];
    return values.length > 0 
      ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)
      : '0';
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {/*
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle>
            {isRealTime ? 'En Vivo' : 'Estado'}
          </CardTitle>
          <Clock className={`h-4 w-4 ${isRealTime ? 'text-green-500 animate-pulse' : 'text-slate-400'}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl ${isRealTime ? 'text-green-600' : 'text-slate-600'}`}>
            {isRealTime ? 'Tiempo Real' : 'Datos Cargados'}
          </div>
          <p className="text-xs text-muted-foreground">
            {data.length} puntos de datos
          </p>
        </CardContent>
      </Card>
      */}
      {/* Tarjetas para cada sensor */}
    {/*  {[0, 1, 2, 3, 4, 5, 6, 7].map((sensorIndex) => (
        <Card 
          key={sensorIndex} 
          className={`cursor-pointer transition-all ${
            selectedSensor === sensorIndex 
              ? 'ring-2 ring-blue-500 shadow-lg' 
              : 'hover:shadow-md'
          }`}
          onClick={() => onSensorSelect(sensorIndex)}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Sensor {sensorIndex + 1}</CardTitle>
            <div className="flex gap-1">
              <Waves className="h-3 w-3 text-blue-500" />
              <Thermometer className="h-3 w-3 text-orange-500" />
              <Activity className="h-3 w-3 text-purple-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-semibold">
              #{sensorIndex + 1}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {selectedSensor === sensorIndex ? 'Seleccionado' : 'Clic para seleccionar'}
            </p>
          </CardContent>
        </Card>
      ))}
      */}
    </div>
  );
}