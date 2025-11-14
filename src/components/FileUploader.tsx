import { useState } from 'react';
import { Upload, FileText, CheckCircle2 } from 'lucide-react';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { cn } from './ui/utils';

type FileUploaderProps = {
  onFileProcessed: (data: {
    name: string;
    type: 'csv' | 'json';
    category: 'sound' | 'temperature' | 'underground';
    content: any[];
  }) => void;
};

export function FileUploader({ onFileProcessed }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [category, setCategory] = useState<'sound' | 'temperature' | 'underground'>('sound');
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const parseCSV = (text: string): any[] => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    return lines.slice(1).map(line => {
      const values = line.split(',');
      const obj: any = {};
      headers.forEach((header, index) => {
        const value = values[index]?.trim();
        // Try to parse as number, otherwise keep as string
        obj[header] = !isNaN(Number(value)) ? Number(value) : value;
      });
      return obj;
    });
  };

  const processFile = async (file: File) => {
    const fileType = file.name.endsWith('.csv') ? 'csv' : 'json';
    const text = await file.text();
    
    let content: any[];
    
    try {
      if (fileType === 'csv') {
        content = parseCSV(text);
      } else {
        const parsed = JSON.parse(text);
        // Handle both array and object with data array
        content = Array.isArray(parsed) ? parsed : parsed.data || [parsed];
      }
      
      onFileProcessed({
        name: file.name,
        type: fileType,
        category,
        content
      });
      
      setUploadedFile(file.name);
      setTimeout(() => setUploadedFile(null), 3000);
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Error al procesar el archivo. Verifica el formato.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.csv') || file.name.endsWith('.json'))) {
      processFile(file);
    } else {
      alert('Por favor sube un archivo CSV o JSON');
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Categoría del Archivo</Label>
        <Select value={category} onValueChange={(value: any) => setCategory(value)}>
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

      <div
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
          isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300",
          uploadedFile && "border-green-500 bg-green-50"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        {uploadedFile ? (
          <div className="space-y-2">
            <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto" />
            <p className="text-green-800">
              ¡Archivo cargado exitosamente!
            </p>
            <p className="text-sm text-green-600">{uploadedFile}</p>
          </div>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              {isDragging ? (
                <Upload className="h-12 w-12 text-blue-600" />
              ) : (
                <FileText className="h-12 w-12 text-gray-400" />
              )}
            </div>
            <p className="text-gray-600 mb-2">
              Arrastra y suelta tu archivo aquí
            </p>
            <p className="text-sm text-gray-500 mb-4">
              o haz click para seleccionar
            </p>
            <label className="inline-block">
              <input
                type="file"
                accept=".csv,.json"
                className="hidden"
                onChange={handleFileInput}
              />
              <span className="cursor-pointer inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Seleccionar Archivo
              </span>
            </label>
            <p className="text-xs text-gray-500 mt-4">
              Formatos soportados: CSV, JSON
            </p>
          </>
        )}
      </div>
    </div>
  );
}
