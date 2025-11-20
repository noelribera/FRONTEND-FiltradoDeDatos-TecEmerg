import os
import json
from google.cloud import firestore
from dotenv import load_dotenv

load_dotenv()

class FirebaseUserRepository:
    def __init__(self):
        try:
            # Obtener credenciales desde variable de entorno
            firebase_creds_json = os.getenv('FIREBASE_CREDENTIALS')
            
            if not firebase_creds_json:
                raise ValueError("FIREBASE_CREDENTIALS no encontrado en variables de entorno")
            
            # Parsear credenciales
            creds_dict = json.loads(firebase_creds_json)
            
            # Inicializar Firestore
            self.db = firestore.Client.from_service_account_info(creds_dict)
            print("✅ Firebase User Repository inicializado correctamente")
            
        except Exception as e:
            print(f"❌ Error inicializando Firebase User Repository: {e}")
            raise e

    def get_user_by_email(self, email: str):
        """Obtener usuario por email"""
        try:
            users_ref = self.db.collection('users')
            query = users_ref.where('email', '==', email).limit(1)
            docs = query.stream()
            
            for doc in docs:
                return doc.to_dict()
            return None
            
        except Exception as e:
            print(f"Error obteniendo usuario: {e}")
            return None

    def create_user(self, user_data: dict):
        """Crear nuevo usuario"""
        try:
            users_ref = self.db.collection('users')
            doc_ref = users_ref.add(user_data)
            return doc_ref[1].id
        except Exception as e:
            print(f"Error creando usuario: {e}")
            raise e

    def update_user(self, user_id: str, updates: dict):
        """Actualizar usuario"""
        try:
            users_ref = self.db.collection('users')
            users_ref.document(user_id).update(updates)
        except Exception as e:
            print(f"Error actualizando usuario: {e}")
            raise e