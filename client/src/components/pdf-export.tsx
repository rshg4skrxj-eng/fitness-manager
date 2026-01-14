import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Calendar, Dumbbell } from "lucide-react";
import { type Client, type Routine, type Exercise, type Attendance, type WeekControl } from "@shared/schema";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

interface PdfExportProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  client: Client;
  routines: Routine[];
  exercises: Record<string, Exercise[]>;
  attendances: Attendance[];
  weekControl: WeekControl | null;
}

export function PdfExport({
  open,
  onOpenChange,
  client,
  routines,
  exercises,
  attendances,
  weekControl,
}: PdfExportProps) {
  const attendedDays = attendances.filter((a) => a.attended);
  
  const generatePdf = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Rutinas de ${client.name} - FitTrack Pro</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: Arial, sans-serif;
            padding: 40px;
            color: #1a1a1a;
            line-height: 1.5;
          }
          .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 3px solid #dc2626;
            padding-bottom: 20px;
          }
          .header h1 {
            font-size: 28px;
            color: #dc2626;
            margin-bottom: 8px;
          }
          .header p {
            color: #666;
          }
          .client-info {
            background: #f5f5f5;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
          }
          .client-info h2 {
            font-size: 20px;
            margin-bottom: 10px;
          }
          .client-info p {
            margin: 4px 0;
            color: #444;
          }
          .section {
            margin-bottom: 30px;
          }
          .section h3 {
            font-size: 18px;
            color: #dc2626;
            margin-bottom: 15px;
            border-bottom: 1px solid #e5e5e5;
            padding-bottom: 8px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 10px 8px;
            text-align: left;
            font-size: 12px;
          }
          th {
            background: #1a1a1a;
            color: white;
            font-weight: 600;
          }
          tr:nth-child(even) {
            background: #f9f9f9;
          }
          .stats {
            display: flex;
            gap: 20px;
            margin-bottom: 20px;
          }
          .stat {
            flex: 1;
            background: #f5f5f5;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
          }
          .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #dc2626;
          }
          .stat-label {
            font-size: 12px;
            color: #666;
          }
          .attendance-list {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
          }
          .attendance-item {
            background: #f0f9ff;
            padding: 8px;
            border-radius: 4px;
            font-size: 12px;
            text-align: center;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e5e5;
            color: #999;
            font-size: 12px;
          }
          @media print {
            body {
              padding: 20px;
            }
            .section {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Estudio M Club Fitness</h1>
          <p>Reporte de Entrenamiento</p>
        </div>
        
        <div class="client-info">
          <h2>${client.name}</h2>
          <p>WhatsApp: ${client.whatsapp}</p>
          ${client.age ? `<p>Edad: ${client.age} años</p>` : ""}
          ${client.notes ? `<p>Notas: ${client.notes}</p>` : ""}
          ${weekControl ? `<p>Ciclo iniciado: ${format(parseISO(weekControl.startDate), "d 'de' MMMM, yyyy", { locale: es })}</p>` : ""}
        </div>

        <div class="stats">
          <div class="stat">
            <div class="stat-value">${routines.length}</div>
            <div class="stat-label">Rutinas</div>
          </div>
          <div class="stat">
            <div class="stat-value">${attendedDays.length}</div>
            <div class="stat-label">Días Asistidos</div>
          </div>
          <div class="stat">
            <div class="stat-value">${weekControl?.currentWeek ?? 0}</div>
            <div class="stat-label">Semana Actual</div>
          </div>
        </div>

        ${routines.map((routine) => {
          const routineExercises = exercises[routine.id] || [];
          return `
            <div class="section">
              <h3>${routine.name}</h3>
              ${routineExercises.length > 0 ? `
                <table>
                  <thead>
                    <tr>
                      <th>Ejercicio</th>
                      <th>Series</th>
                      <th>Reps</th>
                      <th>Sem 1-2</th>
                      <th>Sem 3-4</th>
                      <th>Sem 5-6</th>
                      <th>Sem 7-8</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${routineExercises.map((ex) => {
                      const formatWeights = (weights: (number | null)[] | undefined) => {
                        if (!weights || !Array.isArray(weights)) return "-";
                        const valid = weights.filter((w): w is number => w !== null);
                        if (valid.length === 0) return "-";
                        return valid.map(w => w + " kg").join(" / ");
                      };
                      return `
                      <tr>
                        <td>${ex.name || "-"}</td>
                        <td>${ex.sets}</td>
                        <td>${ex.reps}</td>
                        <td>${formatWeights(ex.weights1)}</td>
                        <td>${formatWeights(ex.weights2)}</td>
                        <td>${formatWeights(ex.weights3)}</td>
                        <td>${formatWeights(ex.weights4)}</td>
                      </tr>
                    `}).join("")}
                  </tbody>
                </table>
              ` : `<p style="color: #666;">Sin ejercicios</p>`}
            </div>
          `;
        }).join("")}

        ${attendedDays.length > 0 ? `
          <div class="section">
            <h3>Días Asistidos</h3>
            <div class="attendance-list">
              ${attendedDays.map((a) => `
                <div class="attendance-item">
                  ${format(parseISO(a.date), "d MMM yyyy", { locale: es })}
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <div class="footer">
          <p>Generado por Estudio M Club Fitness - ${format(new Date(), "d 'de' MMMM, yyyy", { locale: es })}</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Exportar Rutinas de {client.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Resumen</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4 text-center">
              <div className="space-y-1">
                <p className="text-2xl font-bold text-primary">{routines.length}</p>
                <p className="text-xs text-muted-foreground">Rutinas</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-primary">{attendedDays.length}</p>
                <p className="text-xs text-muted-foreground">Días Asistidos</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-primary">{weekControl?.currentWeek ?? 0}</p>
                <p className="text-xs text-muted-foreground">Semana Actual</p>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Dumbbell className="h-4 w-4" />
              Rutinas a exportar
            </h4>
            {routines.length > 0 ? (
              <div className="space-y-2">
                {routines.map((routine) => (
                  <div
                    key={routine.id}
                    className="flex items-center justify-between p-3 rounded-md bg-muted"
                  >
                    <span className="font-medium">{routine.name}</span>
                    <Badge variant="secondary">
                      {exercises[routine.id]?.length ?? 0} ejercicios
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No hay rutinas para exportar</p>
            )}
          </div>

          {attendedDays.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Asistencias registradas
              </h4>
              <div className="flex flex-wrap gap-2">
                {attendedDays.slice(0, 10).map((attendance) => (
                  <Badge key={attendance.id} variant="outline">
                    {format(parseISO(attendance.date), "d MMM", { locale: es })}
                  </Badge>
                ))}
                {attendedDays.length > 10 && (
                  <Badge variant="secondary">+{attendedDays.length - 10} más</Badge>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={generatePdf} data-testid="button-download-pdf">
            <Download className="mr-2 h-4 w-4" />
            Descargar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
