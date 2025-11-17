import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { SensorData } from '../App';

interface TemperatureChartProps {
  data: SensorData[];
  height?: number;
  showDetails?: boolean;
}

export function TemperatureChart({ data, height = 300, showDetails = false }: TemperatureChartProps) {
  const chartData = data.map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString(),
    value: item.temperature || 0,
  }));

  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#f97316" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
          <XAxis 
            dataKey="time" 
            className="text-xs"
            tick={{ fill: 'currentColor' }}
          />
          <YAxis 
            className="text-xs"
            tick={{ fill: 'currentColor' }}
            label={showDetails ? { value: 'Temperatura (°C)', angle: -90, position: 'insideLeft' } : undefined}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--background))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px'
            }}
          />
          {showDetails && <Legend />}
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#f97316" 
            strokeWidth={2}
            fill="url(#colorTemp)"
            name="Temperatura (°C)"
            animationDuration={300}
          />
        </AreaChart>
      </ResponsiveContainer>
      {showDetails && (
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-muted-foreground">Máximo</p>
            <p className="text-lg text-orange-600">
              {Math.max(...data.map(d => d.temperature || 0)).toFixed(1)}°C
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Promedio</p>
            <p className="text-lg text-orange-600">
              {(data.reduce((acc, d) => acc + (d.temperature || 0), 0) / (data.length || 1)).toFixed(1)}°C
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Mínimo</p>
            <p className="text-lg text-orange-600">
              {Math.min(...data.map(d => d.temperature || 0)).toFixed(1)}°C
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
