import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import type { DataSource } from '../App';

type DataPreviewCardProps = {
  dataSource: DataSource;
};

export function DataPreviewCard({ dataSource }: DataPreviewCardProps) {
  if (!dataSource.fileData || dataSource.fileData.length === 0) {
    return null;
  }

  const previewData = dataSource.fileData.slice(0, 5);
  const headers = Object.keys(previewData[0] || {});
  const totalRecords = dataSource.fileData.length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{dataSource.name}</CardTitle>
            <CardDescription>
              Vista previa de datos - {totalRecords} registro{totalRecords !== 1 ? 's' : ''} total{totalRecords !== 1 ? 'es' : ''}
            </CardDescription>
          </div>
          <Badge 
            variant="secondary"
            className={
              dataSource.category === 'sound' ? 'bg-blue-100 text-blue-800' :
              dataSource.category === 'temperature' ? 'bg-orange-100 text-orange-800' :
              'bg-green-100 text-green-800'
            }
          >
            {dataSource.category === 'sound' ? 'Sonido' : 
             dataSource.category === 'temperature' ? 'Temperatura' : 
             'Soterrados'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {headers.map((header) => (
                  <TableHead key={header}>{header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {previewData.map((row, idx) => (
                <TableRow key={idx}>
                  {headers.map((header) => (
                    <TableCell key={header}>
                      {typeof row[header] === 'number' 
                        ? row[header].toFixed(2)
                        : String(row[header])}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {totalRecords > 5 && (
          <p className="text-sm text-gray-500 mt-4 text-center">
            Mostrando 5 de {totalRecords} registros
          </p>
        )}
      </CardContent>
    </Card>
  );
}
