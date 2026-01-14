import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { DaySelector } from "@/components/day-selector";
import { RoutineBuilder } from "@/components/routine-builder";
import { RoutineSelector } from "@/components/routine-selector";
import { RoutineForm } from "@/components/routine-form";
import { AttendanceControl } from "@/components/attendance-control";
import { ClientForm } from "@/components/client-form";
import { PdfExport } from "@/components/pdf-export";
import { EmptyState } from "@/components/empty-state";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  ArrowLeft,
  Phone,
  Edit,
  FileDown,
  Dumbbell,
  Calendar,
  Trash2,
} from "lucide-react";
import {
  type Client,
  type Routine,
  type Exercise,
  type DayAssignment,
  type WeekControl,
  type Attendance,
  type DayKey,
  DAYS_OF_WEEK,
} from "@shared/schema";

export default function ClientDetailPage() {
  const [, params] = useRoute("/cliente/:id");
  const [, navigate] = useLocation();
  const clientId = params?.id ?? "";
  const { toast } = useToast();

  const [selectedDay, setSelectedDay] = useState<DayKey>("lunes");
  const [isRoutineFormOpen, setIsRoutineFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [isPdfExportOpen, setIsPdfExportOpen] = useState(false);
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(null);
  const [localExercises, setLocalExercises] = useState<Exercise[]>([]);

  const { data: client, isLoading: isLoadingClient } = useQuery<Client>({
    queryKey: ["/api/clients", clientId],
  });

  const { data: routines = [] } = useQuery<Routine[]>({
    queryKey: ["/api/clients", clientId, "routines"],
    enabled: !!clientId,
  });

  const { data: dayAssignments = [] } = useQuery<DayAssignment[]>({
    queryKey: ["/api/clients", clientId, "day-assignments"],
    enabled: !!clientId,
  });

  const { data: weekControl } = useQuery<WeekControl | null>({
    queryKey: ["/api/clients", clientId, "week-control"],
    enabled: !!clientId,
  });

  const { data: attendances = [] } = useQuery<Attendance[]>({
    queryKey: ["/api/clients", clientId, "attendances"],
    enabled: !!clientId,
  });

  const { data: allExercises = {} } = useQuery<Record<string, Exercise[]>>({
    queryKey: ["/api/clients", clientId, "all-exercises"],
    enabled: !!clientId,
  });

  const { data: exercises = [], isLoading: isLoadingExercises } = useQuery<Exercise[]>({
    queryKey: ["/api/routines", selectedRoutineId, "exercises"],
    enabled: !!selectedRoutineId,
  });

  useEffect(() => {
    if (exercises && exercises.length >= 0) {
      setLocalExercises(prev => {
        // Only update if the data actually changed
        if (JSON.stringify(prev) !== JSON.stringify(exercises)) {
          return exercises;
        }
        return prev;
      });
    }
  }, [JSON.stringify(exercises)]);

  const updateClientMutation = useMutation({
    mutationFn: async (data: Partial<Client>) => {
      const res = await apiRequest("PATCH", `/api/clients/${clientId}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId] });
      setIsEditFormOpen(false);
      toast({ title: "Cliente actualizado" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteClientMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/clients/${clientId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      navigate("/");
      toast({ title: "Cliente eliminado" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createRoutineMutation = useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await apiRequest("POST", `/api/clients/${clientId}/routines`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "routines"] });
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "all-exercises"] });
      setIsRoutineFormOpen(false);
      toast({ title: "Rutina creada" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteRoutineMutation = useMutation({
    mutationFn: async (routineId: string) => {
      await apiRequest("DELETE", `/api/routines/${routineId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "routines"] });
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "all-exercises"] });
      if (selectedRoutineId) {
        setSelectedRoutineId(null);
      }
      toast({ title: "Rutina eliminada" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const assignDayMutation = useMutation({
    mutationFn: async ({ day, routineId }: { day: DayKey; routineId: string | null }) => {
      const res = await apiRequest("POST", `/api/clients/${clientId}/day-assignments`, {
        day,
        routineId,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "day-assignments"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const saveExercisesMutation = useMutation({
    mutationFn: async () => {
      if (!selectedRoutineId) return;
      const res = await apiRequest(
        "PUT",
        `/api/routines/${selectedRoutineId}/exercises`,
        localExercises
      );
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/routines", selectedRoutineId, "exercises"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/clients", clientId, "all-exercises"],
      });
      toast({ title: "Ejercicios guardados" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const startWeekMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/clients/${clientId}/week-control/start`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "week-control"] });
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "attendances"] });
      toast({ title: "Ciclo de entrenamiento iniciado" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const stopWeekMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/clients/${clientId}/week-control/stop`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "week-control"] });
      toast({ title: "Ciclo de entrenamiento detenido" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const advanceWeekMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/clients/${clientId}/week-control/advance`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "week-control"] });
      toast({ title: "Avanzaste a la siguiente semana" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const goBackWeekMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", `/api/clients/${clientId}/week-control/back`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "week-control"] });
      toast({ title: "Retrocediste a la semana anterior" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const toggleAttendanceMutation = useMutation({
    mutationFn: async ({ date, routineId }: { date: string; routineId: string | null }) => {
      const res = await apiRequest("POST", `/api/clients/${clientId}/attendances`, {
        date,
        routineId,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients", clientId, "attendances"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (isLoadingClient) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="p-6">
        <EmptyState
          icon={Dumbbell}
          title="Cliente no encontrado"
          description="El cliente que buscas no existe o fue eliminado."
          actionLabel="Volver a Clientes"
          onAction={() => navigate("/")}
        />
      </div>
    );
  }

  const initials = client.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const getCurrentDayRoutineId = () => {
    const assignment = dayAssignments.find((a) => a.day === selectedDay);
    return assignment?.routineId ?? null;
  };

  const selectedRoutine = routines.find((r) => r.id === selectedRoutineId);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/")}
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">Perfil del Cliente</h1>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-6">
            <Avatar className="h-20 w-20 border-4 border-primary/20">
              <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <div>
                <h2 className="text-xl font-bold">{client.name}</h2>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{client.whatsapp}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {client.age && <Badge variant="secondary">{client.age} años</Badge>}
                <Badge variant="outline">{routines.length} rutinas</Badge>
              </div>
              {client.notes && (
                <p className="text-sm text-muted-foreground">{client.notes}</p>
              )}
            </div>
            <div className="flex gap-2 sm:flex-col">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditFormOpen(true)}
                data-testid="button-edit-client"
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPdfExportOpen(true)}
                data-testid="button-export-pdf"
              >
                <FileDown className="mr-2 h-4 w-4" />
                Exportar PDF
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (confirm("¿Estás seguro de eliminar este cliente?")) {
                    deleteClientMutation.mutate();
                  }
                }}
                className="text-destructive hover:text-destructive"
                data-testid="button-delete-client"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Eliminar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="rutinas" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rutinas" data-testid="tab-routines">
            <Dumbbell className="mr-2 h-4 w-4" />
            Rutinas
          </TabsTrigger>
          <TabsTrigger value="asistencia" data-testid="tab-attendance">
            <Calendar className="mr-2 h-4 w-4" />
            Asistencia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rutinas" className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Asignación por Día</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {DAYS_OF_WEEK.map((day) => {
                const assignment = dayAssignments.find((a) => a.day === day.key);
                return (
                  <RoutineSelector
                    key={day.key}
                    day={day.key}
                    routines={routines}
                    selectedRoutineId={assignment?.routineId ?? null}
                    onRoutineChange={(routineId) =>
                      assignDayMutation.mutate({ day: day.key, routineId })
                    }
                    onCreateRoutine={() => setIsRoutineFormOpen(true)}
                    onViewRoutine={(routineId) => setSelectedRoutineId(routineId)}
                  />
                );
              })}
            </CardContent>
          </Card>

          {routines.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Rutinas del Cliente</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {routines.map((routine) => (
                  <div
                    key={routine.id}
                    className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate"
                  >
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => setSelectedRoutineId(routine.id)}
                    >
                      <span className="font-medium">{routine.name}</span>
                      <span className="ml-2 text-sm text-muted-foreground">
                        ({allExercises[routine.id]?.length ?? 0} ejercicios)
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedRoutineId(routine.id)}
                        data-testid={`button-edit-routine-${routine.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          if (confirm("¿Eliminar esta rutina?")) {
                            deleteRoutineMutation.mutate(routine.id);
                          }
                        }}
                        className="text-destructive"
                        data-testid={`button-delete-routine-${routine.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {selectedRoutineId && selectedRoutine && (
            <RoutineBuilder
              routineName={selectedRoutine.name}
              exercises={localExercises}
              onExercisesChange={setLocalExercises}
              onSave={() => saveExercisesMutation.mutate()}
              isSaving={saveExercisesMutation.isPending}
            />
          )}

          {routines.length === 0 && !selectedRoutineId && (
            <EmptyState
              icon={Dumbbell}
              title="Sin rutinas"
              description="Crea una rutina para comenzar a planificar el entrenamiento de este cliente."
              actionLabel="Crear Rutina"
              onAction={() => setIsRoutineFormOpen(true)}
            />
          )}
        </TabsContent>

        <TabsContent value="asistencia">
          <AttendanceControl
            weekControl={weekControl ?? null}
            attendances={attendances}
            onStartWeekControl={() => startWeekMutation.mutate()}
            onStopWeekControl={() => stopWeekMutation.mutate()}
            onToggleAttendance={(date, routineId) =>
              toggleAttendanceMutation.mutate({ date, routineId })
            }
            onAdvanceWeek={() => advanceWeekMutation.mutate()}
            onGoBackWeek={() => goBackWeekMutation.mutate()}
            isLoading={
              startWeekMutation.isPending ||
              stopWeekMutation.isPending ||
              toggleAttendanceMutation.isPending ||
              advanceWeekMutation.isPending ||
              goBackWeekMutation.isPending
            }
          />
        </TabsContent>
      </Tabs>

      <RoutineForm
        open={isRoutineFormOpen}
        onOpenChange={setIsRoutineFormOpen}
        onSubmit={(data) => createRoutineMutation.mutate(data)}
        isLoading={createRoutineMutation.isPending}
      />

      <ClientForm
        open={isEditFormOpen}
        onOpenChange={setIsEditFormOpen}
        onSubmit={(data) => updateClientMutation.mutate(data)}
        isLoading={updateClientMutation.isPending}
        defaultValues={client}
        mode="edit"
      />

      <PdfExport
        open={isPdfExportOpen}
        onOpenChange={setIsPdfExportOpen}
        client={client}
        routines={routines}
        exercises={allExercises}
        attendances={attendances}
        weekControl={weekControl ?? null}
      />
    </div>
  );
}
