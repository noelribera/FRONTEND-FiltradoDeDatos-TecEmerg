import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from '../lib/apiClient';
import { SensorData } from '../App';

// Extender la interfaz para incluir sensorId
interface SensorDataWithId extends SensorData {
  sensorId?: number;
}

interface SensorDataContextType {
  sensorData: SensorDataWithId[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refreshData: () => Promise<void>;
  getSensorStats: (tipo: string) => Promise<any>;
}

const SensorDataContext = createContext<SensorDataContextType | undefined>(undefined);

export function SensorDataProvider({ children }: { children: ReactNode }) {
  const [sensorData, setSensorData] = useState<SensorDataWithId[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchSensorData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('📡 Obteniendo datos de sensores desde backend...');
      
      // Obtener datos de los 3 tipos de sensores
      const [soundData, temperatureData, undergroundData] = await Promise.all([
        apiClient.getSensorData('sound', 50),
        apiClient.getSensorData('temperature', 50),
        apiClient.getSensorData('underground', 50)
      ]);

      // Combinar y transformar datos
      const combinedData: SensorDataWithId[] = [];
      
      // Procesar datos de sonido
      if (soundData && Array.isArray(soundData)) {
        soundData.forEach((item: any) => {
          combinedData.push({
            timestamp: item.timestamp,
            sound: item.value,
            sensorId: item.sensorId || 0
          });
        });
      }

      // Procesar datos de temperatura
      if (temperatureData && Array.isArray(temperatureData)) {
        temperatureData.forEach((item: any) => {
          combinedData.push({
            timestamp: item.timestamp,
            temperature: item.value,
            sensorId: item.sensorId || 0
          });
        });
      }

      // Procesar datos soterrados
      if (undergroundData && Array.isArray(undergroundData)) {
        undergroundData.forEach((item: any) => {
          combinedData.push({
            timestamp: item.timestamp,
            underground: item.value,
            sensorId: item.sensorId || 0
          });
        });
      }

      // Ordenar por timestamp
      combinedData.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      
      setSensorData(combinedData);
      setLastUpdated(new Date());
      console.log(`✅ Datos cargados: ${combinedData.length} registros`);
      
    } catch (error: any) {
      console.error('❌ Error al obtener datos:', error);
      setError(error.message || 'Error al conectar con el servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    await fetchSensorData();
  };

  const getSensorStats = async (tipo: string) => {
    try {
      return await apiClient.getSensorStats(tipo);
    } catch (error) {
      console.error(`Error al obtener stats para ${tipo}:`, error);
      throw error;
    }
  };

  useEffect(() => {
    fetchSensorData();

    // Actualizar datos cada 10 segundos
    const interval = setInterval(fetchSensorData, 10000);

    return () => clearInterval(interval);
  }, []);

  const value: SensorDataContextType = {
    sensorData,
    isLoading,
    error,
    lastUpdated,
    refreshData,
    getSensorStats
  };

  return (
    <SensorDataContext.Provider value={value}>
      {children}
    </SensorDataContext.Provider>
  );
}

export function useSensorData() {
  const context = useContext(SensorDataContext);
  if (context === undefined) {
    throw new Error('useSensorData debe ser usado dentro de un SensorDataProvider');
  }
  return context;
}