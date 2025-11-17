/*import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { DataUploader } from './components/DataUploader';
import { SoundChart } from './components/SoundChart';
import { TemperatureChart } from './components/TemperatureChart';
import { UndergroundChart } from './components/UndergroundChart';
import { RealTimeMetrics } from './components/RealTimeMetrics';
import { LoginPage } from './components/LoginPage';
import { DashboardHeader } from './components/DashboardHeader';
import { useAuth } from './contexts/AuthContext';
import { Activity, Thermometer, Waves } from 'lucide-react';

export interface SensorData {
  timestamp: string;
  sound?: number;
  temperature?: number;
  underground?: number;
}

function DashboardContent() {
  const { user, isLoading, logout } = useAuth();
  const [data, setData] = useState<SensorData[]>([]);
  const [isRealTime, setIsRealTime] = useState(true);

  // Simular datos en tiempo real
  useEffect(() => {
    if (!isRealTime) return;

    const interval = setInterval(() => {
      const newDataPoint: SensorData = {
        timestamp: new Date().toISOString(),
        sound: Math.random() * 100,
        temperature: 18 + Math.random() * 15,
        underground: 10 + Math.random() * 20,
      };

      setData((prev) => {
        const updated = [...prev, newDataPoint];
        // Mantener solo los últimos 50 puntos
        return updated.slice(-50);
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isRealTime]);

  const handleDataLoaded = (newData: SensorData[]) => {
    setData(newData);
    setIsRealTime(false);
  };

  const handleResumeRealTime = () => {
    setData([]);
    setIsRealTime(true);
  };

  // Pantalla de carga
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Cargando aplicación...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario, mostrar login
  if (!user) {
    return <LoginPage />;
  }

  // Dashboard principal
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      
      <DashboardHeader {...({ user, onLogout: logout } as any)} />
      
      <div className="container mx-auto p-4 md:p-8">
        //Data Uploader
        <div className="mb-6">
          <DataUploader 
            onDataLoaded={handleDataLoaded}
            onResumeRealTime={handleResumeRealTime}
            isRealTime={isRealTime}
          />
        </div>

        //Real Time Metrics
        <RealTimeMetrics data={data} isRealTime={isRealTime} />

        //Main Dashboard
        <Tabs defaultValue="all" className="mt-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="sound">Sonido</TabsTrigger>
            <TabsTrigger value="temperature">Temperatura</TabsTrigger>
            <TabsTrigger value="underground">Soterrados</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4 mt-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle>Nivel de Sonido</CardTitle>
                  <Waves className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <SoundChart data={data} height={200} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle>Temperatura</CardTitle>
                  <Thermometer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <TemperatureChart data={data} height={200} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle>Sensores Soterrados</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <UndergroundChart data={data} height={200} />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Vista Combinada</CardTitle>
                <CardDescription>
                  Todos los sensores en un solo gráfico
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  <SoundChart data={data} height={250} showDetails />
                  <TemperatureChart data={data} height={250} showDetails />
                  <UndergroundChart data={data} height={250} showDetails />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sound" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Análisis de Sonido</CardTitle>
                <CardDescription>
                  Niveles de sonido en decibeles (dB)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SoundChart data={data} height={400} showDetails />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="temperature" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Análisis de Temperatura</CardTitle>
                <CardDescription>
                  Temperatura en grados Celsius (°C)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TemperatureChart data={data} height={400} showDetails />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="underground" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Análisis de Sensores Soterrados</CardTitle>
                <CardDescription>
                  Lecturas de sensores subterráneos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <UndergroundChart data={data} height={400} showDetails />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function App() {
  return <DashboardContent />;
}*/



import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { DataUploader } from './components/DataUploader';
import { SoundChart } from './components/SoundChart';
import { TemperatureChart } from './components/TemperatureChart';
import { UndergroundChart } from './components/UndergroundChart';
import { RealTimeMetrics } from './components/RealTimeMetrics';
import { LoginPage } from './components/LoginPage';
import { DashboardHeader } from './components/DashboardHeader';
import { useAuth } from './contexts/AuthContext';
import { Activity, Thermometer, Waves } from 'lucide-react';

export interface SensorData {
  timestamp: string;
  sound?: number;
  temperature?: number;
  underground?: number;
  sensorId?: number; // ← AGREGAR ESTA PROPIEDAD
}

// Nuevo tipo para datos de múltiples sensores
export interface MultiSensorData {
  timestamp: string;
  sound: number[];
  temperature: number[];
  underground: number[];
}

function DashboardContent() {
  const { user, isLoading, logout } = useAuth();
  const [data, setData] = useState<SensorData[]>([]);
  const [multiSensorData, setMultiSensorData] = useState<MultiSensorData[]>([]);
  const [isRealTime, setIsRealTime] = useState(true);
  const [selectedSensor, setSelectedSensor] = useState<number>(0);

  // Simular datos en tiempo real para 8 sensores
  useEffect(() => {
    if (!isRealTime) return;

    const interval = setInterval(() => {
      const newMultiDataPoint: MultiSensorData = {
        timestamp: new Date().toISOString(),
        sound: Array.from({ length: 8 }, () => Math.random() * 100),
        temperature: Array.from({ length: 8 }, () => 18 + Math.random() * 15),
        underground: Array.from({ length: 8 }, () => 10 + Math.random() * 20),
      };

      setMultiSensorData((prev) => {
        const updated = [...prev, newMultiDataPoint];
        return updated.slice(-50);
      });

      // También mantener compatibilidad con datos simples para el primer sensor
      const newDataPoint: SensorData = {
        timestamp: new Date().toISOString(),
        sound: newMultiDataPoint.sound[0],
        temperature: newMultiDataPoint.temperature[0],
        underground: newMultiDataPoint.underground[0],
      };

      setData((prev) => {
        const updated = [...prev, newDataPoint];
        return updated.slice(-50);
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isRealTime]);

  const handleDataLoaded = (newData: SensorData[]) => {
    setData(newData);
    setIsRealTime(false);
  };

  const handleResumeRealTime = () => {
    setData([]);
    setMultiSensorData([]);
    setIsRealTime(true);
  };

  // Función para obtener datos de un sensor específico
  // Función para obtener datos de un sensor específico
const getSensorData = (sensorIndex: number, category?: 'sound' | 'temperature' | 'underground'): SensorData[] => {
  // Si tenemos datos del backend (con sensorId)
  if (data.length > 0 && data[0].hasOwnProperty('sensorId')) {
    const sensorData = data.filter(item => (item as any).sensorId === sensorIndex);
    
    // Si se especifica una categoría, filtrar por ella
    if (category) {
      return sensorData.filter(item => item[category] !== undefined);
    }
    
    return sensorData;
  }
  
  // Si no hay datos del backend, mantener compatibilidad con datos antiguos
  // (solo para sensor 0 si no hay multi-sensor)
  if (sensorIndex === 0) {
    return data;
  }
  
  // Para otros sensores sin datos del backend, devolver array vacío
  return [];
};

  // Función para renderizar el gráfico según la categoría y sensor
const renderSensorChart = (category: 'sound' | 'temperature' | 'underground', sensorIndex: number) => {
  const sensorData = getSensorData(sensorIndex);
  
  // Si no hay datos, mostrar mensaje
  if (sensorData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No hay datos disponibles para el Sensor {sensorIndex + 1}
      </div>
    );
  }

  // Filtrar datos que tengan la categoría específica
  const filteredData = sensorData.filter(item => item[category] !== undefined);

  if (filteredData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        No hay datos de {category} para el Sensor {sensorIndex + 1}
      </div>
    );
  }

  switch (category) {
    case 'sound':
      return <SoundChart data={filteredData} height={400} showDetails={true} />;
    case 'temperature':
      return <TemperatureChart data={filteredData} height={400} showDetails={true} />;
    case 'underground':
      return <UndergroundChart data={filteredData} height={400} showDetails={true} />;
    default:
      return null;
  }
};

  // Pantalla de carga
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Cargando aplicación...</p>
        </div>
      </div>
    );
  }

  // Si no hay usuario, mostrar login
  if (!user) {
    return <LoginPage />;
  }

  // Dashboard principal
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <DashboardHeader {...({ user, onLogout: logout } as any)} />
      
      <div className="container mx-auto p-4 md:p-8">
        {/* Data Uploader */}
        <div className="mb-6">
          <DataUploader 
            onDataLoaded={handleDataLoaded}
            onResumeRealTime={handleResumeRealTime}
            isRealTime={isRealTime}
          />
        </div>

        {/* Real Time Metrics - Ahora con selector de sensor */}
        <RealTimeMetrics 
          data={data} 
          isRealTime={isRealTime} 
          selectedSensor={selectedSensor}
          onSensorSelect={setSelectedSensor}
        />

        {/* Selector de Sensor */}
        <Card className="mb-6 height-15">
          <CardHeader>
            <CardTitle>Seleccionar Sensor</CardTitle>
            <CardDescription>
              Elige qué sensor quieres visualizar (1-8)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs 
  value={selectedSensor.toString()} 
  onValueChange={(value: string) => setSelectedSensor(parseInt(value))}
>
  <TabsList className="grid grid-cols-4 gap-1 w-full max-w-md mx-auto">
    {[0, 1, 2, 3, 4, 5, 6, 7].map((sensorIndex) => (
      <TabsTrigger className="span-1" key={sensorIndex} value={sensorIndex.toString()}>
        Sensor {sensorIndex + 1}
      </TabsTrigger>
    ))}
  </TabsList>
</Tabs>
          </CardContent>
        </Card>

        {/* Main Dashboard */}
        <Tabs defaultValue="all" className="mt-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[500px]">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="sound">Sonido</TabsTrigger>
            <TabsTrigger value="temperature">Temperatura</TabsTrigger>
            <TabsTrigger value="underground">Soterrados</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4 mt-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-1 pb-2">
                  <CardTitle>Sonido - Sensor {selectedSensor + 1}</CardTitle>
                  <Waves className="h-1 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {renderSensorChart('sound', selectedSensor)}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle>Temperatura - Sensor {selectedSensor + 1}</CardTitle>
                  <Thermometer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {renderSensorChart('temperature', selectedSensor)}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle>Soterrados - Sensor {selectedSensor + 1}</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {renderSensorChart('underground', selectedSensor)}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="sound" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Análisis de Sonido - Sensor {selectedSensor + 1}</CardTitle>
                <CardDescription>
                  Niveles de sonido en decibeles (dB)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {renderSensorChart('sound', selectedSensor)}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="temperature" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Análisis de Temperatura - Sensor {selectedSensor + 1}</CardTitle>
                <CardDescription>
                  Temperatura en grados Celsius (°C)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {renderSensorChart('temperature', selectedSensor)}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="underground" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Análisis de Sensores Soterrados - Sensor {selectedSensor + 1}</CardTitle>
                <CardDescription>
                  Lecturas de sensores subterráneos
                </CardDescription>
              </CardHeader>
              <CardContent>
                {renderSensorChart('underground', selectedSensor)}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Vista de todos los sensores juntos */}
        
      </div>
      <Card className="mt-8 w-full">
  <CardHeader>
    <CardTitle>Comparación de Todos los Sensores</CardTitle>
    <CardDescription>
      Datos actuales de los 8 sensores
    </CardDescription>
  </CardHeader>
  <CardContent>
    <Tabs defaultValue="sound">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="sound">Sonido</TabsTrigger>
        <TabsTrigger value="temperature">Temperatura</TabsTrigger>
        <TabsTrigger value="underground">Soterrados</TabsTrigger>
      </TabsList>
      
      <TabsContent value="sound" className="mt-4">
        <div className="space-y-6"> {/* Cambiado de grid a space-y-6 */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((sensorIndex) => (
            <Card key={sensorIndex} className={`${selectedSensor === sensorIndex ? 'ring-2 ring-blue-500' : ''}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Waves className="h-5 w-5 text-blue-500" />
                  Sensor de Sonido {sensorIndex + 1}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <SoundChart data={getSensorData(sensorIndex,'sound')} height={200} showDetails={false} />
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="temperature" className="mt-4">
        <div className="space-y-6"> {/* Cambiado de grid a space-y-6 */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((sensorIndex) => (
            <Card key={sensorIndex} className={`${selectedSensor === sensorIndex ? 'ring-2 ring-blue-500' : ''}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Thermometer className="h-5 w-5 text-orange-500" />
                  Sensor de Temperatura {sensorIndex + 1}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <TemperatureChart data={getSensorData(sensorIndex,'temperature')} height={200} showDetails={false} />
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="underground" className="mt-4">
        <div className="space-y-6"> {/* Cambiado de grid a space-y-6 */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((sensorIndex) => (
            <Card key={sensorIndex} className={`${selectedSensor === sensorIndex ? 'ring-2 ring-blue-500' : ''}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-purple-500" />
                  Sensor Soterrado {sensorIndex + 1}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <UndergroundChart data={getSensorData(sensorIndex ,'underground')} height={200} showDetails={false} />
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>
    </Tabs>
  </CardContent>
</Card>
    </div>
    
  );
}

export default function App() {
  return <DashboardContent />;
}
