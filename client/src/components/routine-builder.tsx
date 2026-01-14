import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GripVertical, Plus, Trash2, Save, Loader2 } from "lucide-react";
import { type Exercise } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RoutineBuilderProps {
  routineName: string;
  exercises: Exercise[];
  onExercisesChange: (exercises: Exercise[]) => void;
  onSave: () => void;
  isSaving?: boolean;
}

export function RoutineBuilder({
  routineName,
  exercises,
  onExercisesChange,
  onSave,
  isSaving = false,
}: RoutineBuilderProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const addExercise = useCallback(() => {
    const newExercise: Exercise = {
      id: `temp-${Date.now()}`,
      routineId: "",
      name: "",
      sets: 3,
      reps: 10,
      weight1: undefined,
      weight2: undefined,
      weight3: undefined,
      weight4: undefined,
      order: exercises.length,
    };
    onExercisesChange([...exercises, newExercise]);
  }, [exercises, onExercisesChange]);

  const updateExercise = useCallback(
    (index: number, updates: Partial<Exercise>) => {
      const updated = [...exercises];
      updated[index] = { ...updated[index], ...updates };
      onExercisesChange(updated);
    },
    [exercises, onExercisesChange]
  );

  const removeExercise = useCallback(
    (index: number) => {
      const updated = exercises.filter((_, i) => i !== index);
      onExercisesChange(updated.map((ex, i) => ({ ...ex, order: i })));
    },
    [exercises, onExercisesChange]
  );

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== dropIndex) {
      const updated = [...exercises];
      const [draggedItem] = updated.splice(draggedIndex, 1);
      updated.splice(dropIndex, 0, draggedItem);
      onExercisesChange(updated.map((ex, i) => ({ ...ex, order: i })));
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0 pb-4">
        <CardTitle className="text-lg font-semibold">{routineName}</CardTitle>
        <Button onClick={onSave} disabled={isSaving} data-testid="button-save-exercises">
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Guardar
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="w-10 p-2"></th>
                <th className="min-w-[180px] p-2 text-left font-medium">Ejercicio</th>
                <th className="w-16 p-2 text-center font-medium">Series</th>
                <th className="w-16 p-2 text-center font-medium">Reps</th>
                <th className="w-20 p-2 text-center font-medium">
                  <span className="text-xs">Sem 1-2</span>
                </th>
                <th className="w-20 p-2 text-center font-medium">
                  <span className="text-xs">Sem 3-4</span>
                </th>
                <th className="w-20 p-2 text-center font-medium">
                  <span className="text-xs">Sem 5-6</span>
                </th>
                <th className="w-20 p-2 text-center font-medium">
                  <span className="text-xs">Sem 7-8</span>
                </th>
                <th className="w-10 p-2"></th>
              </tr>
            </thead>
            <tbody>
              {exercises.map((exercise, index) => (
                <tr
                  key={exercise.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    "border-b transition-colors",
                    draggedIndex === index && "opacity-50 bg-muted",
                    dragOverIndex === index && "bg-primary/10"
                  )}
                  data-testid={`row-exercise-${index}`}
                >
                  <td className="p-2">
                    <div className="cursor-move text-muted-foreground hover:text-foreground">
                      <GripVertical className="h-4 w-4" />
                    </div>
                  </td>
                  <td className="p-2">
                    <Input
                      value={exercise.name}
                      onChange={(e) => updateExercise(index, { name: e.target.value })}
                      placeholder="Nombre del ejercicio"
                      className="h-8 border-0 bg-transparent focus:bg-background"
                      data-testid={`input-exercise-name-${index}`}
                    />
                  </td>
                  <td className="p-2">
                    <Input
                      type="number"
                      value={exercise.sets}
                      onChange={(e) =>
                        updateExercise(index, { sets: parseInt(e.target.value) || 1 })
                      }
                      min={1}
                      className="h-8 w-14 text-center border-0 bg-transparent focus:bg-background"
                      data-testid={`input-exercise-sets-${index}`}
                    />
                  </td>
                  <td className="p-2">
                    <Input
                      type="number"
                      value={exercise.reps}
                      onChange={(e) =>
                        updateExercise(index, { reps: parseInt(e.target.value) || 1 })
                      }
                      min={1}
                      className="h-8 w-14 text-center border-0 bg-transparent focus:bg-background"
                      data-testid={`input-exercise-reps-${index}`}
                    />
                  </td>
                  <td className="p-2">
                    <div className="relative">
                      <Input
                        type="number"
                        value={exercise.weight1 ?? ""}
                        onChange={(e) =>
                          updateExercise(index, {
                            weight1: e.target.value ? parseFloat(e.target.value) : undefined,
                          })
                        }
                        placeholder="-"
                        className="h-8 w-16 pr-6 text-center border-0 bg-transparent focus:bg-background"
                        data-testid={`input-exercise-weight1-${index}`}
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                        kg
                      </span>
                    </div>
                  </td>
                  <td className="p-2">
                    <div className="relative">
                      <Input
                        type="number"
                        value={exercise.weight2 ?? ""}
                        onChange={(e) =>
                          updateExercise(index, {
                            weight2: e.target.value ? parseFloat(e.target.value) : undefined,
                          })
                        }
                        placeholder="-"
                        className="h-8 w-16 pr-6 text-center border-0 bg-transparent focus:bg-background"
                        data-testid={`input-exercise-weight2-${index}`}
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                        kg
                      </span>
                    </div>
                  </td>
                  <td className="p-2">
                    <div className="relative">
                      <Input
                        type="number"
                        value={exercise.weight3 ?? ""}
                        onChange={(e) =>
                          updateExercise(index, {
                            weight3: e.target.value ? parseFloat(e.target.value) : undefined,
                          })
                        }
                        placeholder="-"
                        className="h-8 w-16 pr-6 text-center border-0 bg-transparent focus:bg-background"
                        data-testid={`input-exercise-weight3-${index}`}
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                        kg
                      </span>
                    </div>
                  </td>
                  <td className="p-2">
                    <div className="relative">
                      <Input
                        type="number"
                        value={exercise.weight4 ?? ""}
                        onChange={(e) =>
                          updateExercise(index, {
                            weight4: e.target.value ? parseFloat(e.target.value) : undefined,
                          })
                        }
                        placeholder="-"
                        className="h-8 w-16 pr-6 text-center border-0 bg-transparent focus:bg-background"
                        data-testid={`input-exercise-weight4-${index}`}
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                        kg
                      </span>
                    </div>
                  </td>
                  <td className="p-2">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeExercise(index)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      data-testid={`button-delete-exercise-${index}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
              {exercises.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-muted-foreground">
                    No hay ejercicios. Agrega uno para comenzar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t p-4">
          <Button
            variant="outline"
            onClick={addExercise}
            className="w-full"
            data-testid="button-add-exercise"
          >
            <Plus className="mr-2 h-4 w-4" />
            Agregar Ejercicio
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
