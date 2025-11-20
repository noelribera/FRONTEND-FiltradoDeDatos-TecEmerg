from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime
from typing import Optional, List, Dict, Any
from app.application.query_usecase import QueryUseCase
from app.dependencies import auth_guard, get_query_usecase  # ← Importa la dependencia


router = APIRouter(prefix="/query")

# Permisos para consultar datos
PERMISSIONS = ["QUERY"]

@router.get("/sensor/{tipo}")
async def get_sensor_data(
    tipo: str,
    limit: int = Query(100, ge=1, le=1000),
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: QueryUseCase = Depends(get_query_usecase)
):
    """
    Obtener los últimos registros de un tipo de sensor
    """
    if tipo not in ["CO2", "Sonido", "Soterrado"]:
        raise HTTPException(status_code=400, detail="Tipo de sensor inválido")
    
    try:
        data = usecase.get_latest_sensor_data(tipo, limit)
        return {
            "sensor": tipo,
            "count": len(data),
            "data": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error obteniendo datos: {str(e)}")

@router.get("/sensor/{tipo}/range")
async def get_sensor_data_range(
    tipo: str,
    start_date: str = Query(..., description="Fecha inicio YYYY-MM-DD"),
    end_date: str = Query(..., description="Fecha fin YYYY-MM-DD"),
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: QueryUseCase = Depends(get_query_usecase)
):
    """
    Obtener datos de sensor en un rango de fechas
    """
    if tipo not in ["CO2", "Sonido", "Soterrado"]:
        raise HTTPException(status_code=400, detail="Tipo de sensor inválido")
    
    try:
        # Validar formato de fechas
        start = datetime.strptime(start_date, "%Y-%m-%d")
        end = datetime.strptime(end_date, "%Y-%m-%d")
        
        if start > end:
            raise HTTPException(status_code=400, detail="Fecha inicio debe ser menor a fecha fin")
            
        data = usecase.get_sensor_data_by_range(tipo, start, end)
        return {
            "sensor": tipo,
            "start_date": start_date,
            "end_date": end_date,
            "count": len(data),
            "data": data
        }
    except ValueError:
        raise HTTPException(status_code=400, detail="Formato de fecha inválido. Use YYYY-MM-DD")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error obteniendo datos: {str(e)}")

@router.get("/sensors")
async def get_all_sensors_data(
    limit: int = Query(50, ge=1, le=200),
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: QueryUseCase = Depends(get_query_usecase)
):
    """
    Obtener datos de todos los tipos de sensores
    """
    try:
        data = usecase.get_all_sensors_data(limit)
        return {
            "count": len(data),
            "data": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error obteniendo datos: {str(e)}")