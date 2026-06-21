"""Reports API — executive PDF report generation using ReportLab."""

import io
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.services.analytics import (
    get_dashboard_kpis,
    get_department_rankings,
    get_waste_analytics,
    get_maturity_distribution,
)

router = APIRouter(prefix="/api", tags=["Reports"])


@router.get("/reports/executive")
async def generate_executive_report(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Generate a comprehensive executive PDF report."""
    # Gather data
    kpis = await get_dashboard_kpis(db)
    rankings = await get_department_rankings(db)
    waste = await get_waste_analytics(db)
    maturity = await get_maturity_distribution(db)

    # Build PDF
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=0.75*inch, bottomMargin=0.75*inch)
    
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(name='Title2', parent=styles['Title'], fontSize=22, textColor=colors.HexColor('#6366f1')))
    styles.add(ParagraphStyle(name='SectionHeader', parent=styles['Heading2'], fontSize=14, textColor=colors.HexColor('#6366f1'), spaceAfter=8))
    styles.add(ParagraphStyle(name='SubText', parent=styles['Normal'], fontSize=9, textColor=colors.grey))
    styles.add(ParagraphStyle(name='KPIValue', parent=styles['Normal'], fontSize=16, alignment=TA_CENTER, textColor=colors.HexColor('#1a1a2e')))
    styles.add(ParagraphStyle(name='KPILabel', parent=styles['Normal'], fontSize=8, alignment=TA_CENTER, textColor=colors.grey))

    elements = []

    # Header
    elements.append(Paragraph("AI Workforce Intelligence", styles['Title2']))
    elements.append(Paragraph("Executive Analytics Report", styles['Heading3']))
    elements.append(Spacer(1, 6))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#6366f1')))
    elements.append(Spacer(1, 20))

    # KPI Summary
    elements.append(Paragraph("Key Performance Indicators", styles['SectionHeader']))
    kpi_data = [
        ['AI Spend', 'AI ROI', 'Hours Saved', 'Adoption Rate'],
        [f"${kpis['total_ai_spend']:,.2f}", f"{kpis['ai_roi']:.1f}%", f"{kpis['hours_saved']:,.0f}", f"{kpis['adoption_rate']:.1f}%"],
        ['Productivity Gain', 'Efficiency Score', 'Total Sessions', 'Total Employees'],
        [f"{kpis['productivity_gain']:.1f}%", f"{kpis['avg_efficiency_score']:.1f}/100", f"{kpis['total_sessions']:,}", f"{kpis['total_employees']}"],
    ]
    kpi_table = Table(kpi_data, colWidths=[125, 125, 125, 125])
    kpi_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f0f0ff')),
        ('BACKGROUND', (0, 2), (-1, 2), colors.HexColor('#f0f0ff')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#6366f1')),
        ('TEXTCOLOR', (0, 2), (-1, 2), colors.HexColor('#6366f1')),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('FONTNAME', (0, 1), (-1, 1), 'Helvetica-Bold'),
        ('FONTNAME', (0, 3), (-1, 3), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 1), (-1, 1), 13),
        ('FONTSIZE', (0, 3), (-1, 3), 13),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
    ]))
    elements.append(kpi_table)
    elements.append(Spacer(1, 20))

    # Department Rankings
    elements.append(Paragraph("Department Rankings", styles['SectionHeader']))
    dept_header = ['Department', 'Efficiency', 'ROI', 'Productivity', 'Maturity', 'Cost']
    dept_rows = [[
        r['department_name'],
        f"{r['efficiency_score']:.0f}",
        f"{r['ai_roi']:.0f}%",
        f"{r['productivity']:.0f}",
        r['maturity_level'].title(),
        f"${r['cost']:,.0f}",
    ] for r in rankings]
    
    dept_table = Table([dept_header] + dept_rows, colWidths=[100, 70, 70, 80, 80, 80])
    dept_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#6366f1')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#fafaff')]),
    ]))
    elements.append(dept_table)
    elements.append(Spacer(1, 20))

    # Waste Summary
    elements.append(Paragraph("Waste Detection & Optimization", styles['SectionHeader']))
    elements.append(Paragraph(
        f"Monthly AI waste detected: <b>${waste['monthly_waste']:,.2f}</b>. "
        f"Recommended savings: <b>${waste['recommended_savings']:,.2f}</b> (recoverable through optimization).",
        styles['Normal']
    ))
    elements.append(Spacer(1, 10))

    waste_data = [['Waste Type', 'Instances', 'Estimated Cost']]
    for w in waste['waste_by_type']:
        waste_data.append([w['type'], f"{w['count']:,}", f"${w['amount']:,.2f}"])
    
    waste_table = Table(waste_data, colWidths=[200, 100, 120])
    waste_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#dc2626')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
    ]))
    elements.append(waste_table)
    elements.append(Spacer(1, 20))

    # Maturity Distribution
    elements.append(Paragraph("AI Maturity Distribution", styles['SectionHeader']))
    mat_data = [['Maturity Level', 'Employees', 'Percentage']]
    for m in maturity:
        mat_data.append([m['level'].replace('_', ' ').title(), str(m['count']), f"{m['percentage']:.1f}%"])
    
    mat_table = Table(mat_data, colWidths=[150, 100, 100])
    mat_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#8b5cf6')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#e0e0e0')),
    ]))
    elements.append(mat_table)
    elements.append(Spacer(1, 20))

    # Recommendations
    elements.append(Paragraph("Recommendations", styles['SectionHeader']))
    recommendations = [
        "1. Focus AI training on 'Beginner' maturity employees to accelerate adoption.",
        "2. Standardize prompt templates in high-waste departments to reduce duplicate prompts.",
        "3. Review model selection in Sales — potential cost savings from switching to more efficient models.",
        "4. Celebrate AI Champions and create peer mentoring programs for knowledge sharing.",
        "5. Implement prompt review workflows to improve quality and reduce token waste.",
    ]
    for rec in recommendations:
        elements.append(Paragraph(rec, styles['Normal']))
        elements.append(Spacer(1, 4))

    # Footer
    elements.append(Spacer(1, 30))
    elements.append(HRFlowable(width="100%", thickness=0.5, color=colors.grey))
    elements.append(Paragraph("Generated by AI Workforce Intelligence Platform • Confidential", styles['SubText']))

    doc.build(elements)
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=AI_Workforce_Intelligence_Report.pdf"},
    )
