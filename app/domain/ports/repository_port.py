from abc import ABC, abstractmethod
from typing import List, Dict, Any
from datetime import datetime

class RepositoryPort(ABC):

    @abstractmethod
    def save(self, data: Dict[str, Any]) -> str:
        """ Guarda un registro procesado en la base """
        pass

    @abstractmethod
    def get_last(self, tipo: str, limit: int) -> List[Dict[str, Any]]:
        """ Obtiene los últimos registros de un sensor """
        pass

    @abstractmethod
    def get_by_date_range(self, tipo: str, start_date: datetime, end_date: datetime) -> List[Dict[str, Any]]:
        """ Obtiene registros por rango de fechas """
        pass