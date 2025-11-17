/*import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Upload, Link as LinkIcon, Play, AlertCircle, FileUp } from 'lucide-react';
import { SensorData } from '../App';
import { apiClient } from '../lib/apiClient';


interface DataUploaderProps {
  onDataLoaded: (data: SensorData[]) => void;
  onResumeRealTime: () => void;
  isRealTime: boolean;
}

export function DataUploader({ onDataLoaded, onResumeRealTime, isRealTime }: DataUploaderProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const parseCSV = (text: string): SensorData[] => {
    const lines = text.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    
    return lines.slice(1).map(line => {
      const values = line.split(',');
      const obj: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index]?.trim();
        if (header.includes('timestamp') || header.includes('fecha') || header.includes('time')) {
          obj.timestamp = value;
        } else if (header.includes('sound') || header.includes('sonido')) {
          obj.sound = parseFloat(value);
        } else if (header.includes('temp')) {
          obj.temperature = parseFloat(value);
        } else if (header.includes('underground') || header.includes('soterrado') || header.includes('subterraneo')) {
          obj.underground = parseFloat(value);
        }
      });
      
      if (!obj.timestamp) {
        obj.timestamp = new Date().toISOString();
      }
      
      return obj;
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
  const file = event.target.files?.[0];
  if (!file) return;

  setLoading(true);
  setError('');
  setSuccess('');

  try {
    // Usar el endpoint de upload del backend
    const response = await apiClient.uploadFile(file);
    
    setSuccess(`Archivo subido exitosamente: ${response.message}`);
    
    
    // Reset file input
    event.target.value = '';
  } catch (err: any) {
    setError(`Error al subir archivo: ${err.message}`);
    console.error(err);
  } finally {
    setLoading(false);
  }
};

  const handleLoadFromURL = async () => {
    if (!url) {
      setError('Por favor ingresa una URL válida');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(url);
      const contentType = response.headers.get('content-type');
      
      let parsedData: SensorData[] = [];

      if (contentType?.includes('application/json')) {
        const jsonData = await response.json();
        parsedData = Array.isArray(jsonData) ? jsonData : [jsonData];
      } else if (contentType?.includes('text/csv') || url.endsWith('.csv')) {
        const text = await response.text();
        parsedData = parseCSV(text);
      } else {
        const text = await response.text();
        try {
          const jsonData = JSON.parse(text);
          parsedData = Array.isArray(jsonData) ? jsonData : [jsonData];
        } catch {
          parsedData = parseCSV(text);
        }
      }

      onDataLoaded(parsedData);
      setSuccess(`Datos cargados exitosamente: ${parsedData.length} registros`);
      setError('');
    } catch (err) {
      setError('Error al cargar datos desde la URL. Verifica que la URL sea válida y accesible.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setSuccess('');
    setError('');
    // Datos de ejemplo
    const sampleData: SensorData[] = Array.from({ length: 30 }, (_, i) => ({
      timestamp: new Date(Date.now() - (30 - i) * 60000).toISOString(),
      sound: 50 + Math.random() * 40,
      temperature: 20 + Math.random() * 10,
      underground: 12 + Math.random() * 15,
    }));
    
    onDataLoaded(sampleData);
    setSuccess(`Datos de ejemplo cargados: ${sampleData.length} registros`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Cargar Datos
        </CardTitle>
        <CardDescription>
          Carga datos desde archivo local, URL externa o usa datos de ejemplo
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="file" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="file">Archivo Local</TabsTrigger>
            <TabsTrigger value="url">URL</TabsTrigger>
            <TabsTrigger value="sample">Ejemplo</TabsTrigger>
          </TabsList>

          <TabsContent value="file" className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              <FileUp className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="space-y-2">
                  <p className="text-slate-700 dark:text-slate-300">
                    Haz clic para seleccionar un archivo
                  </p>
                  <p className="text-sm text-slate-500">
                    Soporta archivos CSV y JSON
                  </p>
                </div>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={loading}
                />
              </label>
              {loading && (
                <div className="mt-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-slate-600 mt-2">Procesando archivo...</p>
                </div>
              )}
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p>Formatos de archivo soportados:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li><strong>CSV:</strong> Con encabezados (timestamp, sound/sonido, temp, underground/soterrado)</li>
                <li><strong>JSON:</strong> Array de objetos o un solo objeto con las propiedades mencionadas</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="url" className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="https://ejemplo.com/datos.json o .csv"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLoadFromURL()}
                />
              </div>
              <Button onClick={handleLoadFromURL} disabled={loading}>
                <LinkIcon className="w-4 h-4 mr-2" />
                {loading ? 'Cargando...' : 'Cargar'}
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              <p>Ejemplos de URLs públicas que puedes probar:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>URLs con datos JSON en formato de array</li>
                <li>URLs con archivos CSV accesibles públicamente</li>
                <li>APIs que retornen datos de sensores</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="sample" className="space-y-4">
            <div className="text-center py-4">
              <Button onClick={loadSampleData} size="lg">
                <Upload className="w-4 h-4 mr-2" />
                Cargar Datos de Ejemplo
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                Se cargarán 30 registros de ejemplo con datos simulados de sensores
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-4 space-y-2">
          {!isRealTime && (
            <Button variant="outline" onClick={onResumeRealTime} className="w-full">
              <Play className="w-4 h-4 mr-2" />
              Reanudar Tiempo Real
            </Button>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
              <AlertCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-600 dark:text-green-400">
                {success}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  );
}*/


import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Upload, Link as LinkIcon, Play, AlertCircle, FileUp } from 'lucide-react';
import { SensorData } from '../App';
import { apiClient } from '../lib/apiClient'; // ← AGREGAR ESTA IMPORTACIÓN

interface DataUploaderProps {
  onDataLoaded: (data: SensorData[]) => void;
  onResumeRealTime: () => void;
  isRealTime: boolean;
}

export function DataUploader({ onDataLoaded, onResumeRealTime, isRealTime }: DataUploaderProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const parseCSV = (text: string): SensorData[] => {
    const lines = text.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    
    return lines.slice(1).map(line => {
      const values = line.split(',');
      const obj: any = {};
      
      headers.forEach((header, index) => {
        const value = values[index]?.trim();
        if (header.includes('timestamp') || header.includes('fecha') || header.includes('time')) {
          obj.timestamp = value;
        } else if (header.includes('sound') || header.includes('sonido')) {
          obj.sound = parseFloat(value);
        } else if (header.includes('temp')) {
          obj.temperature = parseFloat(value);
        } else if (header.includes('underground') || header.includes('soterrado') || header.includes('subterraneo')) {
          obj.underground = parseFloat(value);
        }
      });
      
      if (!obj.timestamp) {
        obj.timestamp = new Date().toISOString();
      }
      
      return obj;
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Usar el endpoint de upload del backend
      const response = await apiClient.uploadFile(file);
      
      setSuccess(`Archivo subido exitosamente: ${response.message}`);
      
      // Opcional: Recargar datos después de subir archivo
      // Puedes llamar a onDataLoaded con datos procesados si el backend los devuelve
      
      // Reset file input
      event.target.value = '';
    } catch (err: any) {
      setError(`Error al subir archivo: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadFromURL = async () => {
    if (!url) {
      setError('Por favor ingresa una URL válida');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(url);
      const contentType = response.headers.get('content-type');
      
      let parsedData: SensorData[] = [];

      if (contentType?.includes('application/json')) {
        const jsonData = await response.json();
        parsedData = Array.isArray(jsonData) ? jsonData : [jsonData];
      } else if (contentType?.includes('text/csv') || url.endsWith('.csv')) {
        const text = await response.text();
        parsedData = parseCSV(text);
      } else {
        const text = await response.text();
        try {
          const jsonData = JSON.parse(text);
          parsedData = Array.isArray(jsonData) ? jsonData : [jsonData];
        } catch {
          parsedData = parseCSV(text);
        }
      }

      onDataLoaded(parsedData);
      setSuccess(`Datos cargados exitosamente: ${parsedData.length} registros`);
      setError('');
    } catch (err) {
      setError('Error al cargar datos desde la URL. Verifica que la URL sea válida y accesible.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    setSuccess('');
    setError('');
    // Datos de ejemplo
    const sampleData: SensorData[] = Array.from({ length: 30 }, (_, i) => ({
      timestamp: new Date(Date.now() - (30 - i) * 60000).toISOString(),
      sound: 50 + Math.random() * 40,
      temperature: 20 + Math.random() * 10,
      underground: 12 + Math.random() * 15,
    }));
    
    onDataLoaded(sampleData);
    setSuccess(`Datos de ejemplo cargados: ${sampleData.length} registros`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Cargar Datos
        </CardTitle>
        <CardDescription>
          Carga datos desde archivo local, URL externa o usa datos de ejemplo
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="file" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="file">Archivo Local</TabsTrigger>
            <TabsTrigger value="url">URL</TabsTrigger>
            <TabsTrigger value="sample">Ejemplo</TabsTrigger>
          </TabsList>

          <TabsContent value="file" className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              <FileUp className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <label htmlFor="file-upload" className="cursor-pointer">
                <div className="space-y-2">
                  <p className="text-slate-700 dark:text-slate-300">
                    Haz clic para seleccionar un archivo
                  </p>
                  <p className="text-sm text-slate-500">
                    Soporta archivos CSV, TXT y XLSX
                  </p>
                </div>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".csv,.txt,.xlsx,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={loading}
                />
              </label>
              {loading && (
                <div className="mt-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-slate-600 mt-2">Subiendo archivo...</p>
                </div>
              )}
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p>Los archivos se enviarán al backend para procesamiento</p>
            </div>
          </TabsContent>

          <TabsContent value="url" className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Input
                  placeholder="https://ejemplo.com/datos.json o .csv"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLoadFromURL()}
                />
              </div>
              <Button onClick={handleLoadFromURL} disabled={loading}>
                <LinkIcon className="w-4 h-4 mr-2" />
                {loading ? 'Cargando...' : 'Cargar'}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="sample" className="space-y-4">
            <div className="text-center py-4">
              <Button onClick={loadSampleData} size="lg">
                <Upload className="w-4 h-4 mr-2" />
                Cargar Datos de Ejemplo
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                Se cargarán 30 registros de ejemplo con datos simulados de sensores
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-4 space-y-2">
          {!isRealTime && (
            <Button variant="outline" onClick={onResumeRealTime} className="w-full">
              <Play className="w-4 h-4 mr-2" />
              Reanudar Tiempo Real
            </Button>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
              <AlertCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-600 dark:text-green-400">
                {success}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  );
}