import os
import sys
from dotenv import load_dotenv

# Agregar el directorio app al path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

# Cargar variables de entorno
load_dotenv()


print("🔍 Variables de entorno cargadas:")
print(f"FIREBASE_CREDENTIALS existe: {'FIREBASE_CREDENTIALS' in os.environ}")
print(f"Directorio actual: {os.getcwd()}")
print(f"Archivos en directorio: {os.listdir('.')}")

from app.adapters.output.firebase_repository import FirebaseRepository

def test_firebase():
    try:
        print("🧪 Iniciando prueba de Firebase...")
        
        # Verificar credenciales
        firebase_creds = os.getenv("FIREBASE_CREDENTIALS")
        if not firebase_creds:
            print("❌ FIREBASE_CREDENTIALS no encontrado en .env")
            return False
        
        print("✅ Credenciales encontradas")
        
        # Probar conexión
        repo = FirebaseRepository()
        print("✅ Firebase Firestore inicializado correctamente")
        
        # Probar obtener datos
        print("📊 Obteniendo datos de prueba...")
        data = repo.get_sensor_data("Sonido", 5)
        print(f"✅ Datos obtenidos: {len(data)} registros")
        
        # Mostrar algunos datos si existen
        if data:
            for i, item in enumerate(data[:3]):
                print(f"  {i+1}. {item.get('timestamp')} - Valor: {item.get('value', 'N/A')}")
        else:
            print("ℹ️ No hay datos en la base de datos")
            
        return True
        
    except Exception as e:
        print(f"❌ Error en prueba de Firebase: {e}")
        return False

if __name__ == "__main__":
    success = test_firebase()
    if success:
        print("🎉 ¡Prueba de Firebase completada exitosamente!")
    else:
        print("💥 La prueba de Firebase falló")