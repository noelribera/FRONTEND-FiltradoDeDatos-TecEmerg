import { useState, useRef } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { FileDown, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { SensorData } from '../App';
import { SoundChart } from './SoundChart';
import { TemperatureChart } from './TemperatureChart';
import { UndergroundChart } from './UndergroundChart';

interface ReportGeneratorProps {
  getSensorData: (sensorIndex: number, category?: 'sound' | 'temperature' | 'underground') => SensorData[];
}

export function ReportGenerator({ getSensorData }: ReportGeneratorProps) {
  const [selectedCategory, setSelectedCategory] = useState<'sound' | 'temperature' | 'underground'>('sound');
  const [isGenerating, setIsGenerating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  // Función para calcular estadísticas
  const calculateStats = (data: SensorData[], category: 'sound' | 'temperature' | 'underground') => {
    const values = data
      .map(d => d[category])
      .filter((v): v is number => v !== undefined && v !== null);
    
    if (values.length === 0) {
      return { max: 0, min: 0, avg: 0, count: 0 };
    }

    return {
      max: Math.max(...values),
      min: Math.min(...values),
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      count: values.length,
    };
  };

  // Función para generar el PDF con 2 gráficos por página
  const generatePDF = async () => {
    if (!reportRef.current) return;

    setIsGenerating(true);
    try {
      // Obtener todos los elementos de página
      const pageElements = reportRef.current.querySelectorAll('.pdf-page');
      
      if (pageElements.length === 0) {
        alert('No hay datos para generar el reporte');
        return;
      }

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;

      // Procesar cada página
      for (let i = 0; i < pageElements.length; i++) {
        const pageElement = pageElements[i] as HTMLElement;
        
        // Mover temporalmente el elemento al viewport
        const originalStyle = {
          position: pageElement.style.position,
          left: pageElement.style.left,
          top: pageElement.style.top,
          zIndex: pageElement.style.zIndex,
          visibility: pageElement.style.visibility,
        };

        pageElement.style.position = 'fixed';
        pageElement.style.left = '0';
        pageElement.style.top = '0';
        pageElement.style.zIndex = '9999';
        pageElement.style.visibility = 'visible';
        
        await new Promise(resolve => setTimeout(resolve, 500));

        const canvas = await html2canvas(pageElement, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          width: pageElement.scrollWidth,
          height: pageElement.scrollHeight,
        });

        // Restaurar estilo
        pageElement.style.position = originalStyle.position;
        pageElement.style.left = originalStyle.left;
        pageElement.style.top = originalStyle.top;
        pageElement.style.zIndex = originalStyle.zIndex;
        pageElement.style.visibility = originalStyle.visibility;

        const imgData = canvas.toDataURL('image/png');
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        
        // Calcular dimensiones para ajustar a la página completa
        const contentWidth = pdfWidth - (margin * 2);
        const contentHeight = pdfHeight - (margin * 2);
        const ratio = Math.min(contentWidth / imgWidth, contentHeight / imgHeight);
        const scaledWidth = imgWidth * ratio;
        const scaledHeight = imgHeight * ratio;

        // Agregar nueva página si no es la primera
        if (i > 0) {
          pdf.addPage();
        }

        // Agregar imagen centrada en la página
        const x = margin;
        const y = margin;
        pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight);
      }

      // Generar nombre de archivo
      const timestamp = new Date().toISOString().split('T')[0];
      const categoryNames = {
        sound: 'sonido',
        temperature: 'temperatura',
        underground: 'soterrados',
      };
      const filename = `reporte-${categoryNames[selectedCategory]}-${timestamp}.pdf`;

      pdf.save(filename);
    } catch (error) {
      console.error('Error al generar PDF:', error);
      alert('Error al generar el PDF. Por favor, inténtalo de nuevo.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Renderizar contenido del reporte por tipo de sensor con 2 gráficos por página
  const renderCategoryReport = () => {
    const categoryNames = {
      sound: 'Sonido',
      temperature: 'Temperatura',
      underground: 'Soterrados',
    };

    const categoryLabels = {
      sound: 'dB',
      temperature: '°C',
      underground: '',
    };

    const sensors = [0, 1, 2, 3, 4, 5, 6, 7];
    const allSensorData = sensors.map(sensorIndex => ({
      sensorIndex,
      data: getSensorData(sensorIndex, selectedCategory),
    })).filter(item => item.data.length > 0);

    // Calcular estadísticas generales
    const allValues = allSensorData
      .flatMap(item => item.data.map(d => d[selectedCategory]))
      .filter((v): v is number => v !== undefined && v !== null);

    const overallStats = allValues.length > 0 ? {
      max: Math.max(...allValues),
      min: Math.min(...allValues),
      avg: allValues.reduce((a, b) => a + b, 0) / allValues.length,
    } : { max: 0, min: 0, avg: 0 };

    // Dividir sensores en pares para mostrar 2 por página
    const sensorPairs: Array<Array<{ sensorIndex: number; data: SensorData[] }>> = [];
    for (let i = 0; i < allSensorData.length; i += 2) {
      sensorPairs.push(allSensorData.slice(i, i + 2));
    }

    // Separar el primer par para la página de encabezado
    const firstPair = sensorPairs.length > 0 ? sensorPairs[0] : [];
    const remainingPairs = sensorPairs.slice(1);

    // Función para renderizar un gráfico de sensor
    const renderSensorChart = (sensorIndex: number, sensorData: SensorData[], height: number = 180) => {
      const stats = calculateStats(sensorData, selectedCategory);
      
      return (
        <div key={sensorIndex} className="space-y-2" style={{ flex: '1', minHeight: '0' }}>
          <h3 className="text-lg font-semibold">Sensor {sensorIndex + 1}</h3>
          
          <div style={{ height: `${height}px`, width: '100%' }}>
            {selectedCategory === 'sound' && (
              <SoundChart data={sensorData} height={height} showDetails={false} />
            )}
            {selectedCategory === 'temperature' && (
              <TemperatureChart data={sensorData} height={height} showDetails={false} />
            )}
            {selectedCategory === 'underground' && (
              <UndergroundChart data={sensorData} height={height} showDetails={false} />
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 p-2 bg-slate-50 dark:bg-slate-900 rounded-lg">
            <div>
              <p className="text-xs text-muted-foreground">Máximo</p>
              <p className="text-sm font-bold">{stats.max.toFixed(2)} {categoryLabels[selectedCategory]}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Promedio</p>
              <p className="text-sm font-bold">{stats.avg.toFixed(2)} {categoryLabels[selectedCategory]}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Mínimo</p>
              <p className="text-sm font-bold">{stats.min.toFixed(2)} {categoryLabels[selectedCategory]}</p>
            </div>
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-4">
        {/* Página de encabezado con los primeros 2 gráficos */}
        <div 
          className="pdf-page" 
          style={{ 
            height: '297mm', 
            width: '210mm', 
            padding: '15mm', 
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '15px'
          }}
        >
          <div className="text-center border-b pb-3 mb-3">
            <h2 className="text-2xl font-bold">Reporte de Sensores de {categoryNames[selectedCategory]}</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Generado el {new Date().toLocaleDateString('es-ES', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>

          {/* Estadísticas generales */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg mb-3">
            <div>
              <p className="text-xs text-muted-foreground">Máximo General</p>
              <p className="text-xl font-bold">{overallStats.max.toFixed(2)} {categoryLabels[selectedCategory]}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Promedio General</p>
              <p className="text-xl font-bold">{overallStats.avg.toFixed(2)} {categoryLabels[selectedCategory]}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Mínimo General</p>
              <p className="text-xl font-bold">{overallStats.min.toFixed(2)} {categoryLabels[selectedCategory]}</p>
            </div>
          </div>

          {/* Primeros 2 gráficos */}
          {firstPair.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', flex: '1' }}>
              {firstPair.map(({ sensorIndex, data: sensorData }) => 
                renderSensorChart(sensorIndex, sensorData, 150)
              )}
            </div>
          )}
        </div>

        {/* Páginas con 2 gráficos cada una (restantes) */}
        {remainingPairs.map((pair, pairIndex) => (
          <div 
            key={pairIndex} 
            className="pdf-page" 
            style={{ 
              height: '297mm', 
              width: '210mm', 
              padding: '15mm', 
              backgroundColor: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}
          >
            {pair.map(({ sensorIndex, data: sensorData }) => 
              renderSensorChart(sensorIndex, sensorData, 180)
            )}
          </div>
        ))}

        {allSensorData.length === 0 && (
          <div className="pdf-page" style={{ height: '297mm', width: '210mm', padding: '15mm', backgroundColor: '#ffffff' }}>
            <div className="text-center py-8 text-muted-foreground">
              No hay datos disponibles para sensores de {categoryNames[selectedCategory]}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Generador de Reportes PDF</CardTitle>
        <CardDescription>
          Genera reportes detallados de los sensores en formato PDF
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Selector de tipo de sensor */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Tipo de Sensor</label>
          <Select
            value={selectedCategory}
            onValueChange={(value: 'sound' | 'temperature' | 'underground') => 
              setSelectedCategory(value)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sound">Sonido</SelectItem>
              <SelectItem value="temperature">Temperatura</SelectItem>
              <SelectItem value="underground">Soterrados</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Botón de generar PDF */}
        <Button
          onClick={generatePDF}
          disabled={isGenerating}
          className="w-full"
          size="lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generando PDF...
            </>
          ) : (
            <>
              <FileDown className="mr-2 h-4 w-4" />
              Generar Reporte PDF
            </>
          )}
        </Button>

        {/* Vista previa del reporte (oculta pero capturable para PDF) */}
        <div
          ref={reportRef}
          style={{
            position: 'fixed',
            left: '-10000px',
            top: '0',
            backgroundColor: '#ffffff',
            color: '#000000',
            zIndex: -1,
          }}
        >
          {renderCategoryReport()}
        </div>
      </CardContent>
    </Card>
  );
}


