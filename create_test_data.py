import os
import sys
from datetime import datetime, timedelta
import random
from dotenv import load_dotenv

# Agregar el directorio app al path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

# Cargar variables de entorno
load_dotenv()

from app.adapters.output.firebase_repository import FirebaseRepository

def create_test_data():
    try:
        print("📝 Creando datos de prueba...")
        
        repo = FirebaseRepository()
        
        # Tipos de sensores
        sensor_types = ["CO2", "Sonido", "Soterrado"]
        sensor_units = {"CO2": "ppm", "Sonido": "dB", "Soterrado": "units"}
        value_ranges = {"CO2": (300, 1000), "Sonido": (30, 90), "Soterrado": (5, 50)}
        
        test_data = []
        
        # Crear 20 registros de prueba
        for i in range(20):
            sensor_type = random.choice(sensor_types)
            base_value = random.uniform(*value_ranges[sensor_type])
            
            # Crear variaciones realistas
            timestamp = (datetime.now() - timedelta(hours=random.randint(0, 72))).isoformat()
            
            data = {
                "sensor_type": sensor_type,
                "value": round(base_value + random.uniform(-10, 10), 2),
                "timestamp": timestamp,
                "sensor_id": random.randint(0, 7),
                "unit": sensor_units[sensor_type],
                "location": f"Zona {random.choice(['A', 'B', 'C'])}",
                "metadata": {
                    "quality": random.choice(["good", "excellent", "fair"]),
                    "battery": random.randint(60, 100)
                }
            }
            
            test_data.append(data)
        
        # Guardar en lote
        doc_ids = repo.save_batch_sensor_data(test_data)
        print(f"✅ {len(doc_ids)} registros de prueba creados exitosamente")
        
        return True
        
    except Exception as e:
        print(f"❌ Error creando datos de prueba: {e}")
        return False

if __name__ == "__main__":
    success = create_test_data()
    if success:
        print("🎉 ¡Datos de prueba creados exitosamente!")
    else:
        print("💥 Error creando datos de prueba")