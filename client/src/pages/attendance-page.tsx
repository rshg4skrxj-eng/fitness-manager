import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { Calendar, ChevronRight, Play, Pause, Users } from "lucide-react";
import { type Client, type WeekControl, type Attendance } from "@shared/schema";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

interface ClientWithAttendance {
  client: Client;
  weekControl: WeekControl | null;
  attendances: Attendance[];
}

export default function AttendancePage() {
  const { data: clients = [], isLoading: isLoadingClients } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: allWeekControls = [], isLoading: isLoadingControls } = useQuery<WeekControl[]>({
    queryKey: ["/api/week-controls"],
  });

  const { data: allAttendances = [], isLoading: isLoadingAttendances } = useQuery<Attendance[]>({
    queryKey: ["/api/attendances"],
  });

  const isLoading = isLoadingClients || isLoadingControls || isLoadingAttendances;

  const clientsWithAttendance: ClientWithAttendance[] = clients.map((client) => {
    const weekControl = allWeekControls.find(
      (wc) => wc.clientId === client.id && wc.isActive
    ) ?? null;
    const attendances = allAttendances.filter(
      (a) => a.clientId === client.id && a.attended
    );
    return { client, weekControl, attendances };
  });

  const activeClients = clientsWithAttendance.filter((c) => c.weekControl?.isActive);
  const inactiveClients = clientsWithAttendance.filter((c) => !c.weekControl?.isActive);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Asistencia</h1>
        <p className="text-muted-foreground">
          Control de asistencia de todos los clientes
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : clients.length > 0 ? (
        <div className="space-y-6">
          {activeClients.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Play className="h-4 w-4 text-primary" />
                Ciclos Activos
              </h2>
              {activeClients.map(({ client, weekControl, attendances }) => (
                <Link key={client.id} href={`/cliente/${client.id}`}>
                  <Card className="hover-elevate cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold truncate">{client.name}</h3>
                            <Badge variant="default" className="text-xs">
                              Semana {weekControl?.currentWeek ?? 1}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>
                              Iniciado:{" "}
                              {weekControl
                                ? format(parseISO(weekControl.startDate), "d MMM", { locale: es })
                                : "-"}
                            </span>
                            <span>{attendances.length} asistencias</span>
                          </div>
                          <Progress
                            value={((weekControl?.currentWeek ?? 1) / 8) * 100}
                            className="h-1.5 mt-2"
                          />
                        </div>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}

          {inactiveClients.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold flex items-center gap-2 text-muted-foreground">
                <Pause className="h-4 w-4" />
                Sin Ciclo Activo
              </h2>
              {inactiveClients.map(({ client, attendances }) => (
                <Link key={client.id} href={`/cliente/${client.id}`}>
                  <Card className="hover-elevate cursor-pointer opacity-80">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{client.name}</h3>
                          <div className="text-sm text-muted-foreground">
                            {attendances.length > 0
                              ? `${attendances.length} asistencias registradas`
                              : "Sin asistencias"}
                          </div>
                        </div>
                        <Badge variant="outline">Inactivo</Badge>
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          icon={Calendar}
          title="Sin clientes"
          description="Agrega clientes para comenzar a gestionar su asistencia."
        />
      )}
    </div>
  );
}
