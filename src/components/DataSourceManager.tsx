import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import type { DataSource } from '../App';
import { Trash2, Plus, RefreshCw, Upload, Download } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { FileUploader } from './FileUploader';

type DataSourceManagerProps = {
  dataSources: DataSource[];
  onDataSourcesChange: (sources: DataSource[]) => void;
};

export function DataSourceManager({ dataSources, onDataSourcesChange }: DataSourceManagerProps) {
  const [isAddingSource, setIsAddingSource] = useState(false);
  const [newSource, setNewSource] = useState<Partial<DataSource>>({
    name: '',
    url: '',
    type: 'json',
    category: 'sound'
  });

  const handleAddSource = () => {
    if (!newSource.name || !newSource.url) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    const source: DataSource = {
      id: Date.now().toString(),
      name: newSource.name,
      url: newSource.url,
      type: newSource.type as 'csv' | 'json',
      category: newSource.category as 'sound' | 'temperature' | 'underground',
      lastUpdate: new Date(),
      isFile: false
    };

    onDataSourcesChange([...dataSources, source]);
    setNewSource({ name: '', url: '', type: 'json', category: 'sound' });
    setIsAddingSource(false);
    toast.success('Fuente de datos agregada exitosamente');
  };

  const handleFileProcessed = (data: {
    name: string;
    type: 'csv' | 'json';
    category: 'sound' | 'temperature' | 'underground';
    content: any[];
  }) => {
    const source: DataSource = {
      id: Date.now().toString(),
      name: data.name,
      type: data.type,
      category: data.category,
      lastUpdate: new Date(),
      isFile: true,
      fileData: data.content
    };

    onDataSourcesChange([...dataSources, source]);
    toast.success(`Archivo ${data.name} cargado exitosamente con ${data.content.length} registros`);
  };

  const handleDeleteSource = (id: string) => {
    onDataSourcesChange(dataSources.filter(source => source.id !== id));
    toast.success('Fuente de datos eliminada');
  };

  const handleTestConnection = async (source: DataSource) => {
    if (source.isFile) {
      toast.success(`Archivo local: ${source.fileData?.length || 0} registros cargados`);
      return;
    }

    toast.info(`Probando conexión a ${source.name}...`);
    
    try {
      const response = await fetch(source.url!);
      if (response.ok) {
        toast.success(`Conexión exitosa a ${source.name}`);
      } else {
        toast.error(`Error al conectar: ${response.status}`);
      }
    } catch (error) {
      toast.error('Error de conexión. Verifica la URL');
    }
  };

  const handleExportData = (source: DataSource) => {
    if (!source.fileData) {
      toast.error('No hay datos para exportar');
      return;
    }

    const dataStr = source.type === 'json' 
      ? JSON.stringify(source.fileData, null, 2)
      : convertToCSV(source.fileData);
    
    const blob = new Blob([dataStr], { type: source.type === 'json' ? 'application/json' : 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${source.name}_export.${source.type}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Datos exportados exitosamente');
  };

  const convertToCSV = (data: any[]): string => {
    if (!data.length) return '';
    const headers = Object.keys(data[0]);
    const rows = data.map(row => headers.map(h => row[h]).join(','));
    return [headers.join(','), ...rows].join('\n');
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-gray-900 mb-2">Fuentes de Datos</h2>
          <p className="text-gray-600">Administra archivos locales y fuentes de datos remotas</p>
        </div>
        
        <Dialog open={isAddingSource} onOpenChange={setIsAddingSource}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Agregar Fuente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Agregar Nueva Fuente de Datos</DialogTitle>
              <DialogDescription>
                Sube un archivo local o ingresa una URL remota
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="file" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="file" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Subir Archivo
                </TabsTrigger>
                <TabsTrigger value="url" className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  URL Remota
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="file" className="space-y-4">
                <FileUploader onFileProcessed={handleFileProcessed} />
                <div className="flex justify-end">
                  <Button variant="outline" onClick={() => setIsAddingSource(false)}>
                    Cerrar
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="url" className="space-y-4">
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input
                      id="name"
                      placeholder="Ej: Sensor de Temperatura Principal"
                      value={newSource.name}
                      onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="url">URL del Archivo</Label>
                    <Input
                      id="url"
                      placeholder="https://ejemplo.com/datos.json"
                      value={newSource.url}
                      onChange={(e) => setNewSource({ ...newSource, url: e.target.value })}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Tipo de Archivo</Label>
                      <Select
                        value={newSource.type}
                        onValueChange={(value) => setNewSource({ ...newSource, type: value as 'csv' | 'json' })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="json">JSON</SelectItem>
                          <SelectItem value="csv">CSV</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Categoría</Label>
                      <Select
                        value={newSource.category}
                        onValueChange={(value) => setNewSource({ ...newSource, category: value as any })}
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
                  </div>
                </div>
                
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddingSource(false)}>
                    Cancelar
                  </Button>
                  <Button onClick={handleAddSource}>
                    Agregar
                  </Button>
                </DialogFooter>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Data Sources Table */}
      <Card>
        <CardHeader>
          <CardTitle>Fuentes Configuradas</CardTitle>
          <CardDescription>
            {dataSources.length} fuente{dataSources.length !== 1 ? 's' : ''} de datos activa{dataSources.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {dataSources.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No hay fuentes de datos configuradas</p>
              <Button onClick={() => setIsAddingSource(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Agregar Primera Fuente
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Origen</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dataSources.map((source) => (
                  <TableRow key={source.id}>
                    <TableCell>{source.name}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {source.isFile ? (
                        <div className="flex items-center gap-2">
                          <Upload className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-600">
                            Archivo local ({source.fileData?.length || 0} registros)
                          </span>
                        </div>
                      ) : (
                        <a 
                          href={source.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          {source.url}
                        </a>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{source.type.toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="secondary"
                        className={
                          source.category === 'sound' ? 'bg-blue-100 text-blue-800' :
                          source.category === 'temperature' ? 'bg-orange-100 text-orange-800' :
                          'bg-green-100 text-green-800'
                        }
                      >
                        {source.category === 'sound' ? 'Sonido' : 
                         source.category === 'temperature' ? 'Temperatura' : 
                         'Soterrados'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 bg-green-500 rounded-full" />
                        <span className="text-sm">Activo</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {source.isFile && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleExportData(source)}
                            title="Exportar datos"
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleTestConnection(source)}
                          title="Verificar fuente"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSource(source.id)}
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Formatos Soportados</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• JSON (.json)</li>
              <li>• CSV (.csv)</li>
              <li>• Archivos locales</li>
              <li>• URLs remotas HTTP/HTTPS</li>
              <li>• APIs REST públicas</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Características</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Carga con drag & drop</li>
              <li>• Parseo automático</li>
              <li>• Exportación de datos</li>
              <li>• Validación de formato</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Actualización</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• URLs: cada 3-5 seg</li>
              <li>• Archivos: instantáneo</li>
              <li>• Gráficos en tiempo real</li>
              <li>• Caché inteligente</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
