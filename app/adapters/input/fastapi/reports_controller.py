from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from datetime import datetime
from app.application.reports_usecase import ReportsUseCase
from app.dependencies import auth_guard

router = APIRouter(prefix="/reports")

# Permisos para reportes
PERMISSIONS = ["REPORTS"]

@router.get("/{sensor}/generar")
async def generate_sensor_report(
    sensor: str,
    days: int = 7,
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: ReportsUseCase = Depends()
):
    """
    Generar reporte PDF de un sensor
    """
    if sensor not in ["CO2", "Sonido", "Soterrado"]:
        raise HTTPException(status_code=400, detail="Tipo de sensor inválido")
    
    try:
        pdf_content = usecase.generate_sensor_report(sensor, days, user.email)
        
        # Devolver PDF como respuesta
        return Response(
            content=pdf_content,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=reporte_{sensor}_{datetime.now().strftime('%Y%m%d')}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generando reporte: {str(e)}")

@router.get("/list")
async def list_available_reports(
    user=Depends(auth_guard(PERMISSIONS)),
    usecase: ReportsUseCase = Depends()
):
    """
    Listar reportes disponibles
    """
    try:
        reports = usecase.get_available_reports()
        return {
            "available_reports": reports
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error listando reportes: {str(e)}")