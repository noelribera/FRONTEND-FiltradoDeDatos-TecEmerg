from datetime import datetime, timedelta
from typing import List, Dict, Any
import statistics
from app.adapters.output.firebase_repository import FirebaseRepository

class AnalyticsUseCase:
    def __init__(self, repository: FirebaseRepository):
        self.repository = repository

    def get_sensor_statistics(self, sensor_type: str, days: int = 7) -> Dict[str, Any]:
        """
        Calcular estadísticas básicas de un sensor
        """
        try:
            end_date = datetime.now()
            start_date = end_date - timedelta(days=days)
            
            data = self.repository.get_sensor_data_by_date_range(sensor_type, start_date, end_date)
            
            if not data:
                return {
                    "count": 0,
                    "message": "No hay datos para el período seleccionado"
                }
            
            # Extraer valores
            values = []
            for item in data:
                value = self._extract_sensor_value(item, sensor_type)
                if value is not None:
                    values.append(value)
            
            if not values:
                return {
                    "count": 0,
                    "message": "No se pudieron extraer valores válidos"
                }
            
            # Calcular estadísticas
            return {
                "count": len(values),
                "mean": round(statistics.mean(values), 2),
                "median": round(statistics.median(values), 2),
                "min": round(min(values), 2),
                "max": round(max(values), 2),
                "std_dev": round(statistics.stdev(values), 2) if len(values) > 1 else 0,
                "period": f"Últimos {days} días"
            }
            
        except Exception as e:
            print(f"Error en get_sensor_statistics: {str(e)}")
            raise e

    def get_sensor_trends(self, sensor_type: str, window: str = "1h") -> Dict[str, Any]:
        """
        Calcular tendencias con ventanas móviles
        """
        try:
            # Obtener datos de las últimas 24 horas para análisis de tendencias
            end_date = datetime.now()
            start_date = end_date - timedelta(hours=24)
            
            data = self.repository.get_sensor_data_by_date_range(sensor_type, start_date, end_date)
            
            if not data or len(data) < 2:
                return {
                    "trend": "insufficient_data",
                    "message": "Datos insuficientes para análisis de tendencias"
                }
            
            # Ordenar por timestamp
            data.sort(key=lambda x: x.get("timestamp", ""))
            
            # Calcular tendencia simple (primero vs último)
            first_value = self._extract_sensor_value(data[0], sensor_type)
            last_value = self._extract_sensor_value(data[-1], sensor_type)
            
            trend_direction = "stable"
            if last_value > first_value * 1.1:  # 10% de aumento
                trend_direction = "increasing"
            elif last_value < first_value * 0.9:  # 10% de disminución
                trend_direction = "decreasing"
            
            return {
                "trend": trend_direction,
                "window": window,
                "change_percentage": round(((last_value - first_value) / first_value * 100), 2) if first_value != 0 else 0,
                "current_value": round(last_value, 2),
                "data_points": len(data)
            }
            
        except Exception as e:
            print(f"Error en get_sensor_trends: {str(e)}")
            raise e

    def detect_anomalies(self, sensor_type: str, threshold: float = 2.0) -> List[Dict[str, Any]]:
        """
        Detectar anomalías usando desviación estándar
        """
        try:
            # Obtener datos de las últimas 24 horas
            end_date = datetime.now()
            start_date = end_date - timedelta(hours=24)
            
            data = self.repository.get_sensor_data_by_date_range(sensor_type, start_date, end_date)
            
            if not data or len(data) < 10:
                return []
            
            # Extraer valores y calcular estadísticas
            values = []
            valid_data = []
            
            for item in data:
                value = self._extract_sensor_value(item, sensor_type)
                if value is not None:
                    values.append(value)
                    valid_data.append(item)
            
            if len(values) < 10:
                return []
            
            mean = statistics.mean(values)
            stdev = statistics.stdev(values) if len(values) > 1 else 0
            
            # Detectar anomalías
            anomalies = []
            for i, value in enumerate(values):
                if stdev > 0 and abs(value - mean) > threshold * stdev:
                    anomalies.append({
                        "timestamp": valid_data[i].get("timestamp"),
                        "value": round(value, 2),
                        "deviation": round(abs(value - mean) / stdev, 2),
                        "expected_range": f"{round(mean - threshold * stdev, 2)} - {round(mean + threshold * stdev, 2)}"
                    })
            
            return anomalies
            
        except Exception as e:
            print(f"Error en detect_anomalies: {str(e)}")
            raise e

    def _extract_sensor_value(self, data: Dict[str, Any], sensor_type: str) -> float:
        """
        Extraer el valor del sensor (mismo método que en QueryUseCase)
        """
        if sensor_type == "CO2":
            return data.get("co2_level", data.get("value", 0.0))
        elif sensor_type == "Sonido":
            return data.get("sound_level", data.get("decibels", data.get("value", 0.0)))
        elif sensor_type == "Soterrado":
            return data.get("underground_level", data.get("depth", data.get("value", 0.0)))
        else:
            return data.get("value", 0.0)