import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { SensorData } from '../App';

interface UndergroundChartProps {
  data: SensorData[];
  height?: number;
  showDetails?: boolean;
}

export function UndergroundChart({ data, height = 300, showDetails = false }: UndergroundChartProps) {
  const chartData = data.map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString(),
    value: item.underground || 0,
  }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
          <XAxis 
            dataKey="time" 
            className="text-xs"
            tick={{ fill: 'currentColor' }}
          />
          <YAxis 
            className="text-xs"
            tick={{ fill: 'currentColor' }}
            label={showDetails ? { value: 'Nivel de Sensor', angle: -90, position: 'insideLeft' } : undefined}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--background))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px'
            }}
          />
          {showDetails && <Legend />}
          <Bar 
            dataKey="value" 
            fill="#a855f7" 
            name="Sensor Soterrado"
            animationDuration={300}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
      {showDetails && (
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-muted-foreground">Máximo</p>
            <p className="text-lg text-purple-600">
              {Math.max(...data.map(d => d.underground || 0)).toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Promedio</p>
            <p className="text-lg text-purple-600">
              {(data.reduce((acc, d) => acc + (d.underground || 0), 0) / (data.length || 1)).toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Mínimo</p>
            <p className="text-lg text-purple-600">
              {Math.min(...data.map(d => d.underground || 0)).toFixed(1)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
