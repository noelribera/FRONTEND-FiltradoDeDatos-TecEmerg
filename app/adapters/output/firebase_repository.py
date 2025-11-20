from google.cloud import firestore
from datetime import datetime
from typing import List, Dict, Any, Optional
import os
import json
from app.domain.ports.repository_port import RepositoryPort

class FirebaseRepository(RepositoryPort):  # ← Añade herencia de RepositoryPort
    def __init__(self):
        try:
            # Obtener credenciales desde variable de entorno
            firebase_creds_json = os.getenv('FIREBASE_CREDENTIALS')
            
            if not firebase_creds_json:
                raise ValueError("FIREBASE_CREDENTIALS no encontrado en variables de entorno")
            
            print("🔧 Usando credenciales desde variable de entorno...")
            
            # Parsear el JSON de las credenciales
            creds_dict = json.loads(firebase_creds_json)
            
            # Inicializar Firestore
            self.db = firestore.Client.from_service_account_info(creds_dict)
            print("✅ Firebase Firestore inicializado correctamente desde variable de entorno")
            
        except json.JSONDecodeError as e:
            print(f"❌ Error parseando JSON de credenciales: {e}")
            raise e
        except Exception as e:
            print(f"❌ Error inicializando Firebase: {e}")
            raise e

    def save(self, data: Dict[str, Any]) -> str:
        """
        Guarda un registro procesado en la base de datos
        """
        try:
            # Aquí va tu implementación de save
            # Por ejemplo:
            doc_ref = self.db.collection('sensor_data').document()
            doc_ref.set(data)
            return doc_ref.id
        except Exception as e:
            print(f"❌ Error guardando datos en Firebase: {e}")
            raise e

    def get_last(self, tipo: str, limit: int) -> List[Dict[str, Any]]:
        """
        Obtiene los últimos registros de un sensor
        """
        try:
            # Esta es la implementación que QueryUseCase necesita
            return self.get_sensor_data(tipo, limit)
        except Exception as e:
            print(f"❌ Error obteniendo últimos registros: {e}")
            raise e

    def get_by_date_range(self, tipo: str, start_date: datetime, end_date: datetime) -> List[Dict[str, Any]]:
        """
        Obtiene registros por rango de fechas (requerido por RepositoryPort)
        """
        try:
            # Puedes implementar esto o usar tu método existente
            return self.get_sensor_data_by_date_range(tipo, start_date, end_date)
        except Exception as e:
            print(f"❌ Error obteniendo datos por rango de fechas: {e}")
            raise e

    # AGREGA ESTOS MÉTODOS SI NO EXISTEN:

    def get_sensor_data(self, sensor_type: str, limit: int) -> List[Dict[str, Any]]:
        """
        Obtener datos de sensor (método que QueryUseCase espera)
        """
        try:
            collection_ref = self.db.collection('sensor_data')
            query = collection_ref.where('sensor_type', '==', sensor_type)\
                                  .order_by('timestamp', direction=firestore.Query.DESCENDING)\
                                  .limit(limit)
            
            docs = query.stream()
            data = []
            
            for doc in docs:
                doc_data = doc.to_dict()
                doc_data['id'] = doc.id
                data.append(doc_data)
            
            return data
        except Exception as e:
            print(f"❌ Error obteniendo datos de sensor {sensor_type}: {e}")
            return []

    def get_sensor_data_by_date_range(self, sensor_type: str, start_date: datetime, end_date: datetime) -> List[Dict[str, Any]]:
        """
        Obtener datos de sensor en un rango de fechas
        """
        try:
            collection_ref = self.db.collection('sensor_data')
            query = collection_ref.where('sensor_type', '==', sensor_type)\
                                  .where('timestamp', '>=', start_date)\
                                  .where('timestamp', '<=', end_date)\
                                  .order_by('timestamp', direction=firestore.Query.DESCENDING)
            
            docs = query.stream()
            data = []
            
            for doc in docs:
                doc_data = doc.to_dict()
                doc_data['id'] = doc.id
                data.append(doc_data)
            
            return data
        except Exception as e:
            print(f"❌ Error obteniendo datos por rango de fechas: {e}")
            return []