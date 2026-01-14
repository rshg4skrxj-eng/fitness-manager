import { Button } from "@/components/ui/button";
import { DAYS_OF_WEEK, type DayKey } from "@shared/schema";
import { cn } from "@/lib/utils";

interface DaySelectorProps {
  selectedDay: DayKey;
  onDayChange: (day: DayKey) => void;
}

export function DaySelector({ selectedDay, onDayChange }: DaySelectorProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
      {DAYS_OF_WEEK.map((day) => (
        <Button
          key={day.key}
          variant={selectedDay === day.key ? "default" : "outline"}
          size="sm"
          onClick={() => onDayChange(day.key)}
          className={cn(
            "min-w-[80px] flex-shrink-0",
            selectedDay === day.key && "shadow-md"
          )}
          data-testid={`button-day-${day.key}`}
        >
          {day.label}
        </Button>
      ))}
    </div>
  );
}
