from app.domain.ports.repository_port import RepositoryPort
from app.domain.ports.queue_port import QueuePort
from app.domain.ports.file_parser_port import FileParserPort
from fastapi import UploadFile
from typing import List, Dict, Any

class IngestUseCase:

    def __init__(self, parser: FileParserPort, queue: QueuePort):
        self.parser = parser
        self.queue = queue

    # ==============================
    # EXTRAER FILAS DEL ARCHIVO
    # ==============================
    def extract_rows(self, file):
        """
        Recibe el archivo enviado por FastAPI,
        lo convierte en un DataFrame usando un parser (Pandas o Spark),
        luego devuelve la lista de registros como diccionarios.
        """
        df = self.parser.parse(file)
        return df.to_dict(orient="records")

    # ==============================
    # PUBLICAR EN RABBITMQ
    # ==============================
    def publish_to_queue(self, tipo: str, rows, user_email: str):
        """
        Envía a RabbitMQ el mensaje con los datos crudos del archivo.
        El worker hará la limpieza, validación y guardado.
        """

        message = {
            "tipo": tipo,
            "rows": rows,
            "origen": "archivo",
            "subido_por": user_email
        }

        self.queue.publish(message)
        return True


    def __init__(
        self, 
        repository: RepositoryPort,
        queue: QueuePort, 
        file_parser: FileParserPort
    ):
        self.repository = repository
        self.queue = queue
        self.file_parser = file_parser
    
    def extract_rows(self, file: UploadFile) -> List[Dict[str, Any]]:
        """
        Extrae filas del archivo usando el file_parser
        """
        return self.file_parser.parse_file(file)
    
    def publish_to_queue(self, sensor_type: str, rows: List[Dict[str, Any]], user_email: str):
        """
        Publica los datos a la cola de RabbitMQ
        """
        message = {
            "sensor_type": sensor_type,
            "rows": rows,
            "user_email": user_email,
            "timestamp": "2024-01-01T00:00:00Z"  # Usar datetime.now() en producción
        }
        self.queue.publish("sensor_data", message)
