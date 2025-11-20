import os
import sys
from dotenv import load_dotenv
from google.cloud import firestore
import json

sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))
load_dotenv()

def test_index():
    try:
        print("🎯 Test específico para el índice...")
        
        # Obtener credenciales
        firebase_creds_json = os.getenv('FIREBASE_CREDENTIALS')
        creds_dict = json.loads(firebase_creds_json)
        db = firestore.Client.from_service_account_info(creds_dict)
        
        print("✅ Firebase conectado")
        
        # Probar consulta EXACTA que requiere el índice
        sensor_type = "Sonido"
        print(f"\n🔍 Probando consulta que requiere índice para: {sensor_type}")
        
        try:
            collection_ref = db.collection('sensor_data')
            query = (collection_ref
                    .where('sensor_type', '==', sensor_type)
                    .order_by('timestamp', direction=firestore.Query.DESCENDING)
                    .limit(5))
            
            print("   Ejecutando consulta...")
            docs = query.stream()
            
            count = 0
            for doc in docs:
                count += 1
                data = doc.to_dict()
                if count == 1:
                    print(f"   📅 Registro más reciente: {data.get('timestamp')}")
            
            print(f"   ✅ CONSULTA CON ÍNDICE EXITOSA: {count} registros")
            print("   🎉 ¡El índice está funcionando correctamente!")
            
        except Exception as e:
            error_msg = str(e)
            print(f"   ❌ Error con índice: {error_msg}")
            
            if "requires an index" in error_msg:
                print("   🔗 Enlace para crear el índice:")
                # Extraer el enlace del error
                if "https://console.firebase.google.com" in error_msg:
                    start = error_msg.find("https://console.firebase.google.com")
                    end = error_msg.find(" ", start)
                    link = error_msg[start:end] if end != -1 else error_msg[start:]
                    print(f"   {link}")
            
        return True
        
    except Exception as e:
        print(f"❌ Error general: {e}")
        return False

if __name__ == "__main__":
    test_index()