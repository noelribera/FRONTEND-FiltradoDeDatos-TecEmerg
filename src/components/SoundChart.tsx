import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { SensorData } from '../App';

interface SoundChartProps {
  data: SensorData[];
  height?: number;
  showDetails?: boolean;
}

export function SoundChart({ data, height = 300, showDetails = false }: SoundChartProps) {
  const chartData = data.map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString(),
    value: item.sound || 0,
  }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
          <XAxis 
            dataKey="time" 
            className="text-xs"
            tick={{ fill: 'currentColor' }}
          />
          <YAxis 
            className="text-xs"
            tick={{ fill: 'currentColor' }}
            label={showDetails ? { value: 'Decibeles (dB)', angle: -90, position: 'insideLeft' } : undefined}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--background))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px'
            }}
          />
          {showDetails && <Legend />}
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={showDetails ? { fill: '#3b82f6', r: 3 } : false}
            name="Nivel de Sonido (dB)"
            animationDuration={300}
          />
        </LineChart>
      </ResponsiveContainer>
      {showDetails && (
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-muted-foreground">Máximo</p>
            <p className="text-lg text-blue-600">
              {Math.max(...data.map(d => d.sound || 0)).toFixed(1)} dB
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Promedio</p>
            <p className="text-lg text-blue-600">
              {(data.reduce((acc, d) => acc + (d.sound || 0), 0) / (data.length || 1)).toFixed(1)} dB
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Mínimo</p>
            <p className="text-lg text-blue-600">
              {Math.min(...data.map(d => d.sound || 0)).toFixed(1)} dB
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
