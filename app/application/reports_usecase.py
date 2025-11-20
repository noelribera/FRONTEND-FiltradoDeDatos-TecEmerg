from datetime import datetime
from typing import List, Dict, Any
from fpdf import FPDF
import os

class ReportsUseCase:
    def __init__(self):
        pass

    def generate_sensor_report(self, sensor_type: str, days: int, generated_by: str) -> bytes:
        """
        Generar reporte PDF para un sensor
        """
        try:
            pdf = FPDF()
            pdf.add_page()
            
            # Configuración inicial
            pdf.set_font("Arial", 'B', 16)
            pdf.cell(200, 10, f"Reporte de Sensor - {sensor_type}", ln=True, align='C')
            pdf.ln(10)
            
            # Información del reporte
            pdf.set_font("Arial", '', 12)
            pdf.cell(200, 10, f"Generado por: {generated_by}", ln=True)
            pdf.cell(200, 10, f"Fecha de generación: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", ln=True)
            pdf.cell(200, 10, f"Período: Últimos {days} días", ln=True)
            pdf.ln(10)
            
            # Resumen ejecutivo
            pdf.set_font("Arial", 'B', 14)
            pdf.cell(200, 10, "Resumen Ejecutivo", ln=True)
            pdf.set_font("Arial", '', 12)
            
            # Aquí irían los datos reales del sensor
            summary_data = [
                ["Total de registros", "1,250"],
                ["Valor promedio", "45.6"],
                ["Valor máximo", "89.2"],
                ["Valor mínimo", "12.1"],
                ["Tendencia", "Estable"],
                ["Anomalías detectadas", "3"]
            ]
            
            for row in summary_data:
                pdf.cell(100, 10, f"{row[0]}: {row[1]}", ln=True)
            
            pdf.ln(10)
            
            # Recomendaciones
            pdf.set_font("Arial", 'B', 14)
            pdf.cell(200, 10, "Recomendaciones", ln=True)
            pdf.set_font("Arial", '', 12)
            pdf.multi_cell(0, 10, "1. Monitorear continuamente los niveles del sensor\n2. Revisar calibración del equipo\n3. Mantener protocolos de seguridad establecidos")
            
            # Generar PDF en memoria
            return pdf.output(dest='S').encode('latin1')
            
        except Exception as e:
            print(f"Error en generate_sensor_report: {str(e)}")
            raise e

    def get_available_reports(self) -> List[Dict[str, Any]]:
        """
        Listar reportes disponibles
        """
        return [
            {
                "sensor_type": "CO2",
                "description": "Reporte de niveles de CO2",
                "available_periods": ["7 días", "30 días", "90 días"]
            },
            {
                "sensor_type": "Sonido", 
                "description": "Reporte de niveles de sonido",
                "available_periods": ["7 días", "30 días", "90 días"]
            },
            {
                "sensor_type": "Soterrado",
                "description": "Reporte de sensores soterrados", 
                "available_periods": ["7 días", "30 días", "90 días"]
            }
        ]