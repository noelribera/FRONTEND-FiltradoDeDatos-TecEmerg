from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import datetime
from typing import Optional
from app.application.analytics_usecase import AnalyticsUseCase
from app.dependencies import auth_guard

router = APIRouter(prefix="/analytics")

# Permisos para analytics
PERMISSIONS = ["ANALYTICS"]

@router.get("/{sensor}/estadisticas")
async def get_sensor_stats(
    sensor: str,
    days: int = Query(7, ge=1, le=30),
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: AnalyticsUseCase = Depends()
):
    """
    Obtener estadísticas básicas de un sensor
    """
    if sensor not in ["CO2", "Sonido", "Soterrado"]:
        raise HTTPException(status_code=400, detail="Tipo de sensor inválido")
    
    try:
        stats = usecase.get_sensor_statistics(sensor, days)
        return {
            "sensor": sensor,
            "period_days": days,
            "statistics": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculando estadísticas: {str(e)}")

@router.get("/{sensor}/tendencias")
async def get_sensor_trends(
    sensor: str,
    window: str = Query("1h", description="Ventana: 1h, 6h, 24h, 7d"),
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: AnalyticsUseCase = Depends()
):
    """
    Obtener tendencias con ventanas móviles
    """
    if sensor not in ["CO2", "Sonido", "Soterrado"]:
        raise HTTPException(status_code=400, detail="Tipo de sensor inválido")
    
    if window not in ["1h", "6h", "24h", "7d"]:
        raise HTTPException(status_code=400, detail="Ventana inválida")
    
    try:
        trends = usecase.get_sensor_trends(sensor, window)
        return {
            "sensor": sensor,
            "window": window,
            "trends": trends
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculando tendencias: {str(e)}")

@router.get("/{sensor}/anomalias")
async def get_sensor_anomalies(
    sensor: str,
    threshold: float = Query(2.0, ge=1.0, le=5.0),
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: AnalyticsUseCase = Depends()
):
    """
    Detectar anomalías en datos del sensor
    """
    if sensor not in ["CO2", "Sonido", "Soterrado"]:
        raise HTTPException(status_code=400, detail="Tipo de sensor inválido")
    
    try:
        anomalies = usecase.detect_anomalies(sensor, threshold)
        return {
            "sensor": sensor,
            "threshold": threshold,
            "anomalies_found": len(anomalies),
            "anomalies": anomalies
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error detectando anomalías: {str(e)}")