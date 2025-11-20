import os
import sys
from dotenv import load_dotenv
from google.cloud import firestore
import json

# Configurar path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))
load_dotenv()

def debug_firebase():
    try:
        print("🐛 Debug de Firebase...")
        
        # Obtener credenciales desde variable de entorno
        firebase_creds_json = os.getenv('FIREBASE_CREDENTIALS')
        
        if not firebase_creds_json:
            print("❌ FIREBASE_CREDENTIALS no encontrado en .env")
            return False
        
        print("🔧 Usando credenciales desde variable de entorno...")
        
        # Parsear credenciales
        creds_dict = json.loads(firebase_creds_json)
        
        # Inicializar Firebase
        db = firestore.Client.from_service_account_info(creds_dict)
        print("✅ Firebase conectado")
        
        # Test 1: Contar documentos totales
        print("\n1. 📊 Contando documentos totales...")
        docs = db.collection('sensor_data').limit(10).stream()
        count = 0
        sample_data = []
        
        for doc in docs:
            count += 1
            if count <= 3:  # Mostrar primeros 3 como muestra
                data = doc.to_dict()
                sample_data.append(data)
                print(f"   📄 Doc {count}: {data.get('sensor_type', 'N/A')} - {data.get('value', 'N/A')}")
        
        print(f"   ✅ Total de documentos: {count}")
        
        # Test 2: Probar consulta por tipo
        print("\n2. 🔍 Probando consulta por tipo...")
        sensor_types = ["Sonido", "CO2", "Soterrado"]
        
        for sensor_type in sensor_types:
            try:
                # Consulta simple sin ordenamiento
                query = db.collection('sensor_data').where('sensor_type', '==', sensor_type).limit(5)
                docs = query.stream()
                
                data_count = 0
                for doc in docs:
                    data_count += 1
                
                print(f"   {sensor_type}: {data_count} registros")
                
            except Exception as e:
                print(f"   {sensor_type}: ERROR - {e}")
        
        # Test 3: Probar consulta con ordenamiento (índice)
        print("\n3. 🚀 Probando consulta con índice...")
        for sensor_type in sensor_types:
            try:
                query = (db.collection('sensor_data')
                        .where('sensor_type', '==', sensor_type)
                        .order_by('timestamp', direction=firestore.Query.DESCENDING)
                        .limit(3))
                
                docs = query.stream()
                data_count = 0
                for doc in docs:
                    data_count += 1
                    data = doc.to_dict()
                    if data_count == 1:  # Mostrar el más reciente
                        print(f"   {sensor_type}: {data_count} registros - Más reciente: {data.get('timestamp', 'N/A')}")
                
                if data_count == 0:
                    print(f"   {sensor_type}: 0 registros")
                    
            except Exception as e:
                print(f"   {sensor_type}: ERROR ÍNDICE - {e}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error crítico: {e}")
        return False

if __name__ == "__main__":
    success = debug_firebase()
    if success:
        print("\n🎉 Debug completado!")
    else:
        print("\n💥 Debug falló")