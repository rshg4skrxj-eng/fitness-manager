import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

const routineFormSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
});

type RoutineFormData = z.infer<typeof routineFormSchema>;

interface RoutineFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: RoutineFormData) => void;
  isLoading?: boolean;
  defaultName?: string;
  mode?: "create" | "edit";
}

export function RoutineForm({
  open,
  onOpenChange,
  onSubmit,
  isLoading = false,
  defaultName = "",
  mode = "create",
}: RoutineFormProps) {
  const form = useForm<RoutineFormData>({
    resolver: zodResolver(routineFormSchema),
    defaultValues: {
      name: defaultName,
    },
  });

  const handleSubmit = (data: RoutineFormData) => {
    onSubmit(data);
    if (mode === "create") {
      form.reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Nueva Rutina" : "Editar Rutina"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la rutina</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Tren Superior, Piernas, Full Body..."
                      {...field}
                      data-testid="input-routine-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-routine"
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading} data-testid="button-save-routine">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === "create" ? "Crear Rutina" : "Guardar Cambios"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
