import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Eye } from "lucide-react";
import { type Routine, type DayKey, DAYS_OF_WEEK } from "@shared/schema";

interface RoutineSelectorProps {
  day: DayKey;
  routines: Routine[];
  selectedRoutineId: string | null;
  onRoutineChange: (routineId: string | null) => void;
  onCreateRoutine: () => void;
  onViewRoutine: (routineId: string) => void;
}

export function RoutineSelector({
  day,
  routines,
  selectedRoutineId,
  onRoutineChange,
  onCreateRoutine,
  onViewRoutine,
}: RoutineSelectorProps) {
  const dayLabel = DAYS_OF_WEEK.find((d) => d.key === day)?.label ?? day;

  return (
    <div className="flex items-center gap-3 p-3 rounded-md bg-card border">
      <span className="font-medium min-w-[90px]">{dayLabel}</span>
      <Select
        value={selectedRoutineId ?? "none"}
        onValueChange={(value) => onRoutineChange(value === "none" ? null : value)}
      >
        <SelectTrigger className="flex-1" data-testid={`select-routine-${day}`}>
          <SelectValue placeholder="Sin rutina asignada" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Sin rutina asignada</SelectItem>
          {routines.map((routine) => (
            <SelectItem key={routine.id} value={routine.id}>
              {routine.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selectedRoutineId && (
        <Button
          size="icon"
          variant="ghost"
          onClick={() => onViewRoutine(selectedRoutineId)}
          data-testid={`button-view-routine-${day}`}
        >
          <Eye className="h-4 w-4" />
        </Button>
      )}
      <Button
        size="icon"
        variant="outline"
        onClick={onCreateRoutine}
        data-testid={`button-create-routine-${day}`}
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
