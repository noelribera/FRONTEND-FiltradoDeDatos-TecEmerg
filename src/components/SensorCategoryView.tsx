import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { SoundChart } from './SoundChart';
import { TemperatureChart } from './TemperatureChart';
import { UndergroundChart } from './UndergroundChart';
import { SensorData } from '../App';

interface SensorCategoryViewProps {
  data: SensorData[];
  activeCategory: 'temperature' | 'sound' | 'underground';
}

export function SensorCategoryView({ data, activeCategory }: SensorCategoryViewProps) {
  const [selectedSensor, setSelectedSensor] = useState<number>(0);

  // Función para transformar datos para un sensor específico
  const getSensorData = (sensorIndex: number): SensorData[] => {
    return data.map(item => {
      // Aquí necesitamos adaptar según tu estructura real de datos
      // Esto es un ejemplo - ajusta según cómo vengan tus datos
      return {
        timestamp: item.timestamp,
        sound: Array.isArray(item.sound) ? item.sound[sensorIndex] : item.sound,
        temperature: Array.isArray(item.temperature) ? item.temperature[sensorIndex] : item.temperature,
        underground: Array.isArray(item.underground) ? item.underground[sensorIndex] : item.underground,
      };
    }).filter(item => 
      item[activeCategory] !== undefined && item[activeCategory] !== null
    );
  };

  const renderChart = () => {
    const sensorData = getSensorData(selectedSensor);
    
    switch (activeCategory) {
      case 'sound':
        return <SoundChart data={sensorData} height={400} showDetails={true} />;
      case 'temperature':
        return <TemperatureChart data={sensorData} height={400} showDetails={true} />;
      case 'underground':
        return <UndergroundChart data={sensorData} height={400} showDetails={true} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {/* Selector de sensores */}
      <Card>
        <CardHeader>
          <CardTitle>Seleccionar Sensor</CardTitle>
        </CardHeader>
        <CardContent >
          <Tabs value={selectedSensor.toString()} onValueChange={(value:string) => setSelectedSensor(parseInt(value))}>
            <TabsList  className="grid grid-cols-4 gap-1 w-full max-w-md mx-auto">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((sensorIndex) => (
                <TabsTrigger  key={sensorIndex} value={sensorIndex.toString()}>
                  Sensor {sensorIndex + 1}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* Gráfico del sensor seleccionado */}
      <Card>
        <CardHeader>
          <CardTitle>
            {activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} - Sensor {selectedSensor + 1}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderChart()}
        </CardContent>
      </Card>
    </div>
  );
}