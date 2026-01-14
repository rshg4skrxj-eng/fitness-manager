import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, Check, X, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { type WeekControl, type Attendance, DAYS_OF_WEEK } from "@shared/schema";
import { cn } from "@/lib/utils";
import { format, parseISO, startOfWeek, addDays, addWeeks, isSameDay } from "date-fns";
import { es } from "date-fns/locale";

interface AttendanceControlProps {
  weekControl: WeekControl | null;
  attendances: Attendance[];
  onStartWeekControl: () => void;
  onStopWeekControl: () => void;
  onToggleAttendance: (date: string, routineId: string | null) => void;
  onAdvanceWeek: () => void;
  onGoBackWeek: () => void;
  isLoading?: boolean;
}

export function AttendanceControl({
  weekControl,
  attendances,
  onStartWeekControl,
  onStopWeekControl,
  onToggleAttendance,
  onAdvanceWeek,
  onGoBackWeek,
  isLoading = false,
}: AttendanceControlProps) {
  const isActive = weekControl?.isActive ?? false;
  const currentWeek = weekControl?.currentWeek ?? 1;
  const progressPercentage = (currentWeek / 8) * 100;

  const today = new Date();
  
  // Calculate week start based on the cycle start date and current week
  const getWeekStartForWeek = (weekNum: number) => {
    if (!weekControl) return startOfWeek(today, { weekStartsOn: 1 });
    const cycleStart = parseISO(weekControl.startDate);
    const cycleWeekStart = startOfWeek(cycleStart, { weekStartsOn: 1 });
    return addWeeks(cycleWeekStart, weekNum - 1);
  };

  const currentWeekStart = getWeekStartForWeek(currentWeek);
  
  const weekDays = DAYS_OF_WEEK.map((day, index) => {
    const date = addDays(currentWeekStart, index);
    return {
      ...day,
      date,
      dateStr: format(date, "yyyy-MM-dd"),
      isToday: isSameDay(date, today),
    };
  });

  const getAttendanceForDate = (dateStr: string) => {
    return attendances.find((a) => a.date === dateStr);
  };

  // Count attended days for current week only
  const currentWeekAttendances = weekDays
    .map((day) => getAttendanceForDate(day.dateStr))
    .filter((a) => a?.attended);
  const attendedDaysThisWeek = currentWeekAttendances.length;
  
  // Total attended days across all weeks
  const totalAttendedDays = attendances.filter((a) => a.attended).length;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
        <div className="space-y-1">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Control de Asistencia
          </CardTitle>
          {weekControl && (
            <p className="text-sm text-muted-foreground">
              Iniciado el {format(parseISO(weekControl.startDate), "d 'de' MMMM, yyyy", { locale: es })}
            </p>
          )}
        </div>
        {isActive ? (
          <Button
            variant="outline"
            onClick={onStopWeekControl}
            disabled={isLoading}
            className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            data-testid="button-stop-week"
          >
            <Pause className="mr-2 h-4 w-4" />
            Detener Ciclo
          </Button>
        ) : (
          <Button
            onClick={onStartWeekControl}
            disabled={isLoading}
            data-testid="button-start-week"
          >
            <Play className="mr-2 h-4 w-4" />
            Iniciar Ciclo
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {weekControl && (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Progreso del ciclo</span>
                <span className="text-sm text-muted-foreground">
                  Total: {totalAttendedDays} asistencias
                </span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onGoBackWeek}
                  disabled={!isActive || isLoading || currentWeek <= 1}
                  data-testid="button-prev-week"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Anterior
                </Button>
                <Badge variant={isActive ? "default" : "secondary"} className="text-base px-4 py-1">
                  Semana {currentWeek} de 8
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onAdvanceWeek}
                  disabled={!isActive || isLoading || currentWeek >= 8}
                  data-testid="button-next-week"
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">
                  {format(currentWeekStart, "d MMM", { locale: es })} - {format(addDays(currentWeekStart, 6), "d MMM yyyy", { locale: es })}
                </h4>
                <span className="text-sm text-muted-foreground">
                  {attendedDaysThisWeek} días esta semana
                </span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day) => {
                  const attendance = getAttendanceForDate(day.dateStr);
                  const attended = attendance?.attended ?? false;
                  
                  return (
                    <button
                      key={day.key}
                      onClick={() => onToggleAttendance(day.dateStr, null)}
                      disabled={!isActive || isLoading}
                      className={cn(
                        "flex flex-col items-center justify-center p-2 rounded-md border transition-colors",
                        day.isToday && "ring-2 ring-primary ring-offset-2",
                        attended && "bg-primary text-primary-foreground border-primary",
                        !attended && "bg-card hover:bg-accent",
                        !isActive && "opacity-50 cursor-not-allowed"
                      )}
                      data-testid={`button-attendance-${day.key}`}
                    >
                      <span className="text-xs font-medium">{day.label.slice(0, 3)}</span>
                      <span className="text-xs opacity-80">{format(day.date, "d")}</span>
                      {attended ? (
                        <Check className="h-4 w-4 mt-1" />
                      ) : (
                        <X className="h-4 w-4 mt-1 opacity-30" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {!weekControl && (
          <div className="py-8 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">
              No hay un ciclo de entrenamiento activo
            </p>
            <p className="text-sm text-muted-foreground">
              Inicia un ciclo para comenzar a registrar asistencias
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
