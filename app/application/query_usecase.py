from datetime import datetime
from typing import List, Dict, Any
from app.domain.ports.repository_port import RepositoryPort  # ← Usa el puerto, no la implementación


class QueryUseCase:
    def __init__(self, repository: RepositoryPort):
        self.repository = repository

    def get_latest_sensor_data(self, sensor_type: str, limit: int = 100) -> List[Dict[str, Any]]:
        """
        Obtener los últimos registros de un tipo de sensor
        """
        try:
            data = self.repository.get_last(sensor_type, limit)
            
            # Formatear datos para el frontend
            formatted_data = []
            for item in data:
                formatted_data.append({
                    "id": item.get("id"),
                    "timestamp": item.get("timestamp"),
                    "sensor_type": sensor_type,
                    "value": self._extract_sensor_value(item, sensor_type),
                    "sensor_id": item.get("sensor_id", 0),
                    "metadata": item.get("metadata", {})
                })
            
            return formatted_data
        except Exception as e:
            print(f"Error en get_latest_sensor_data: {str(e)}")
            raise e

    def get_sensor_data_by_range(self, sensor_type: str, start_date: datetime, end_date: datetime) -> List[Dict[str, Any]]:
        """
        Obtener datos de sensor en un rango de fechas
        """
        try:
            data = self.repository.get_sensor_data_by_date_range(sensor_type, start_date, end_date)
            
            formatted_data = []
            for item in data:
                formatted_data.append({
                    "id": item.get("id"),
                    "timestamp": item.get("timestamp"),
                    "sensor_type": sensor_type,
                    "value": self._extract_sensor_value(item, sensor_type),
                    "sensor_id": item.get("sensor_id", 0)
                })
            
            return formatted_data
        except Exception as e:
            print(f"Error en get_sensor_data_by_range: {str(e)}")
            raise e

    def get_all_sensors_data(self, limit: int = 50) -> List[Dict[str, Any]]:
        """
        Obtener datos de todos los tipos de sensores
        """
        try:
            all_data = []
            sensor_types = ["CO2", "Sonido", "Soterrado"]
            
            for sensor_type in sensor_types:
                data = self.get_latest_sensor_data(sensor_type, limit // len(sensor_types))
                all_data.extend(data)
            
            # Ordenar por timestamp
            all_data.sort(key=lambda x: x.get("timestamp", ""))
            return all_data
        except Exception as e:
            print(f"Error en get_all_sensors_data: {str(e)}")
            raise e

    def _extract_sensor_value(self, data: Dict[str, Any], sensor_type: str) -> float:
        """
        Extraer el valor del sensor basado en el tipo
        """
        if sensor_type == "CO2":
            return data.get("co2_level", data.get("value", 0.0))
        elif sensor_type == "Sonido":
            return data.get("sound_level", data.get("decibels", data.get("value", 0.0)))
        elif sensor_type == "Soterrado":
            return data.get("underground_level", data.get("depth", data.get("value", 0.0)))
        else:
            return data.get("value", 0.0)