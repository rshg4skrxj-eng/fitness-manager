import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { Dumbbell, ChevronRight, Users } from "lucide-react";
import { type Client, type Routine } from "@shared/schema";

interface RoutineWithClient extends Routine {
  clientName?: string;
}

export default function RoutinesPage() {
  const { data: clients = [], isLoading: isLoadingClients } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: allRoutines = [], isLoading: isLoadingRoutines } = useQuery<RoutineWithClient[]>({
    queryKey: ["/api/routines"],
  });

  const isLoading = isLoadingClients || isLoadingRoutines;

  const routinesWithClients = allRoutines.map((routine) => {
    const client = clients.find((c) => c.id === routine.clientId);
    return {
      ...routine,
      clientName: client?.name,
    };
  });

  const groupedByClient = routinesWithClients.reduce(
    (acc, routine) => {
      const clientId = routine.clientId;
      if (!acc[clientId]) {
        acc[clientId] = {
          clientName: routine.clientName ?? "Cliente desconocido",
          routines: [],
        };
      }
      acc[clientId].routines.push(routine);
      return acc;
    },
    {} as Record<string, { clientName: string; routines: RoutineWithClient[] }>
  );

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Rutinas</h1>
        <p className="text-muted-foreground">
          Vista general de todas las rutinas creadas
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : Object.keys(groupedByClient).length > 0 ? (
        <div className="space-y-6">
          {Object.entries(groupedByClient).map(([clientId, { clientName, routines }]) => (
            <Card key={clientId}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    {clientName}
                  </CardTitle>
                  <Link href={`/cliente/${clientId}`}>
                    <Badge variant="outline" className="cursor-pointer hover:bg-accent">
                      Ver perfil
                      <ChevronRight className="ml-1 h-3 w-3" />
                    </Badge>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {routines.map((routine) => (
                  <Link key={routine.id} href={`/cliente/${clientId}`}>
                    <div className="flex items-center justify-between p-3 rounded-md bg-muted hover-elevate cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Dumbbell className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{routine.name}</span>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Dumbbell}
          title="Sin rutinas"
          description="Aún no hay rutinas creadas. Ve al perfil de un cliente para crear su primera rutina."
        />
      )}
    </div>
  );
}
