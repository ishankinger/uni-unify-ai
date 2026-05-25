import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalIcon, ExternalLink, CheckCircle2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAllTasks } from "@/lib/queries";
import { priorityClasses, formatDeadline } from "@/lib/format";
import type { Task } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskDetailsDialog } from "@/components/TaskDetailsDialog";

export const Route = createFileRoute("/app/calendar")({
  component: CalendarPage,
});

function CalendarPage() {
  const { data, isLoading } = useAllTasks();
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState<Date | null>(null);
  const [viewTask, setViewTask] = useState<Task | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    (data ?? []).forEach((t) => {
      const d = t.deadline ?? t.event_date;
      if (!d) return;
      const key = format(new Date(d), "yyyy-MM-dd");
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    });
    return map;
  }, [data]);

  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(monthStart);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);

  const days: Date[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) days.push(d);

  const dayTasks = selected ? byDay.get(format(selected, "yyyy-MM-dd")) ?? [] : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calendar</h1>
          <p className="text-muted-foreground">All AI-detected events and deadlines.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => setCursor(subMonths(cursor, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-[10rem] text-center font-semibold">{format(cursor, "MMMM yyyy")}</div>
          <Button variant="outline" size="icon" onClick={() => setCursor(addMonths(cursor, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" onClick={() => setCursor(new Date())}>Today</Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-[32rem] rounded-xl" />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="grid grid-cols-7 border-b bg-muted/40 text-xs font-medium text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="px-3 py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((d) => {
              const items = byDay.get(format(d, "yyyy-MM-dd")) ?? [];
              const inMonth = isSameMonth(d, cursor);
              const today = isSameDay(d, new Date());
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => setSelected(d)}
                  className={`min-h-[7rem] border-b border-r p-2 text-left transition-colors hover:bg-accent/40 ${
                    inMonth ? "" : "bg-muted/20 text-muted-foreground"
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                        today ? "bg-gradient-primary text-primary-foreground" : ""
                      }`}
                    >
                      {format(d, "d")}
                    </span>
                    {items.length > 0 && (
                      <span className="text-[10px] text-muted-foreground">{items.length}</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    {items.slice(0, 3).map((t) => (
                      <div
                        key={t.id}
                        className={`flex items-center gap-1 truncate rounded px-1.5 py-0.5 text-[10px] border ${priorityClasses(t.priority)} ${
                          t.completed ? "opacity-60" : ""
                        }`}
                      >
                        {t.completed && <CheckCircle2 className="h-2.5 w-2.5 shrink-0" />}
                        <span className={`truncate ${t.completed ? "line-through" : ""}`}>
                          {t.title}
                        </span>
                      </div>
                    ))}
                    {items.length > 3 && (
                      <div className="text-[10px] text-muted-foreground">+{items.length - 3} more</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalIcon className="h-4 w-4" />
              {selected && format(selected, "EEEE, MMM d, yyyy")}
            </DialogTitle>
          </DialogHeader>
          {dayTasks.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No events on this day.</p>
          ) : (
            <div className="space-y-3">
              {dayTasks.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-lg border p-3 ${
                    t.completed ? "bg-muted/40 border-success/30" : ""
                  }`}
                >
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={priorityClasses(t.priority)}>
                      {t.priority ?? "none"}
                    </Badge>
                    {t.category && <Badge variant="secondary">{t.category}</Badge>}
                    {t.completed && (
                      <Badge
                        variant="outline"
                        className="gap-1 bg-success/15 text-success border-success/30"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Completed
                      </Badge>
                    )}
                  </div>
                  <div
                    className={`font-medium ${
                      t.completed ? "line-through text-muted-foreground" : ""
                    }`}
                  >
                    {t.title}
                  </div>
                  {t.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
                  )}
                  <div className="mt-2 text-xs text-muted-foreground">
                    {formatDeadline(t.deadline ?? t.event_date)}
                    {t.sender && ` · ${t.sender}`}
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Button size="sm" variant="outline" className="gap-1" onClick={() => setViewTask(t)}>
                      <Eye className="h-3 w-3" /> View
                    </Button>
                    {t.source_link && (
                      <a
                        href={t.source_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Open source <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <TaskDetailsDialog task={viewTask} onOpenChange={(o) => !o && setViewTask(null)} />
    </div>
  );
}
