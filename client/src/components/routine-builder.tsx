import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GripVertical, Plus, Trash2, Save, Loader2, PlusCircle, MinusCircle } from "lucide-react";
import { type Exercise } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RoutineBuilderProps {
  routineName: string;
  exercises: Exercise[];
  onExercisesChange: (exercises: Exercise[]) => void;
  onSave: () => void;
  isSaving?: boolean;
}

function WeightInputs({
  weights,
  onChange,
  weekLabel,
  exerciseIndex,
}: {
  weights: (number | null)[];
  onChange: (weights: (number | null)[]) => void;
  weekLabel: string;
  exerciseIndex: number;
}) {
  const addWeight = () => {
    if (weights.length < 3) {
      onChange([...weights, null]);
    }
  };

  const removeWeight = (index: number) => {
    if (weights.length > 1) {
      const newWeights = weights.filter((_, i) => i !== index);
      onChange(newWeights);
    }
  };

  const updateWeight = (index: number, value: string) => {
    const newWeights = [...weights];
    newWeights[index] = value ? parseFloat(value) : null;
    onChange(newWeights);
  };

  return (
    <div className="flex flex-col gap-1">
      {weights.map((weight, idx) => (
        <div key={idx} className="flex items-center gap-1">
          <Input
            type="number"
            value={weight ?? ""}
            onChange={(e) => updateWeight(idx, e.target.value)}
            placeholder="-"
            className="h-7 w-20 text-center text-sm"
            data-testid={`input-exercise-${weekLabel}-${exerciseIndex}-${idx}`}
          />
          {weights.length > 1 && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => removeWeight(idx)}
              className="h-6 w-6 text-muted-foreground hover:text-destructive"
              data-testid={`button-remove-weight-${weekLabel}-${exerciseIndex}-${idx}`}
            >
              <MinusCircle className="h-3 w-3" />
            </Button>
          )}
        </div>
      ))}
      {weights.length < 3 && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={addWeight}
          className="h-6 text-xs text-muted-foreground"
          data-testid={`button-add-weight-${weekLabel}-${exerciseIndex}`}
        >
          <PlusCircle className="h-3 w-3 mr-1" />
          Agregar
        </Button>
      )}
    </div>
  );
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
      weights1: [null],
      weights2: [null],
      weights3: [null],
      weights4: [null],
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

  // Ensure weights arrays exist
  const normalizeWeights = (weights: (number | null)[] | undefined): (number | null)[] => {
    if (!weights || !Array.isArray(weights) || weights.length === 0) {
      return [null];
    }
    return weights;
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
                <th className="min-w-[100px] p-2 text-center font-medium">
                  <span className="text-xs">Sem 1-2</span>
                </th>
                <th className="min-w-[100px] p-2 text-center font-medium">
                  <span className="text-xs">Sem 3-4</span>
                </th>
                <th className="min-w-[100px] p-2 text-center font-medium">
                  <span className="text-xs">Sem 5-6</span>
                </th>
                <th className="min-w-[100px] p-2 text-center font-medium">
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
                  <td className="p-2 align-top">
                    <div className="cursor-move text-muted-foreground hover:text-foreground mt-1">
                      <GripVertical className="h-4 w-4" />
                    </div>
                  </td>
                  <td className="p-2 align-top">
                    <Input
                      value={exercise.name}
                      onChange={(e) => updateExercise(index, { name: e.target.value })}
                      placeholder="Ej: Sentadillas + Peso muerto"
                      className="h-8 border-0 bg-transparent focus:bg-background"
                      data-testid={`input-exercise-name-${index}`}
                    />
                  </td>
                  <td className="p-2 align-top">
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
                  <td className="p-2 align-top">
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
                  <td className="p-2 align-top">
                    <WeightInputs
                      weights={normalizeWeights(exercise.weights1)}
                      onChange={(weights) => updateExercise(index, { weights1: weights })}
                      weekLabel="w1"
                      exerciseIndex={index}
                    />
                  </td>
                  <td className="p-2 align-top">
                    <WeightInputs
                      weights={normalizeWeights(exercise.weights2)}
                      onChange={(weights) => updateExercise(index, { weights2: weights })}
                      weekLabel="w2"
                      exerciseIndex={index}
                    />
                  </td>
                  <td className="p-2 align-top">
                    <WeightInputs
                      weights={normalizeWeights(exercise.weights3)}
                      onChange={(weights) => updateExercise(index, { weights3: weights })}
                      weekLabel="w3"
                      exerciseIndex={index}
                    />
                  </td>
                  <td className="p-2 align-top">
                    <WeightInputs
                      weights={normalizeWeights(exercise.weights4)}
                      onChange={(weights) => updateExercise(index, { weights4: weights })}
                      weekLabel="w4"
                      exerciseIndex={index}
                    />
                  </td>
                  <td className="p-2 align-top">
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
