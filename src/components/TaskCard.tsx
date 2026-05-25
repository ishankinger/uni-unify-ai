import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Check, Trash2, RotateCcw, Info, Clock, Tag, Mail, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase, type Task } from "@/lib/supabase";
import { priorityClasses, formatDeadline, deadlineRelative } from "@/lib/format";
import { TaskDetailsDialog } from "@/components/TaskDetailsDialog";
import { toast } from "sonner";

interface Props {
  task: Task;
  variant?: "active" | "completed";
}

export function TaskCard({ task, variant = "active" }: Props) {
  const qc = useQueryClient();
  const [viewOpen, setViewOpen] = useState(false);
  const deadline = task.deadline ?? task.event_date;
  const rel = deadlineRelative(deadline);
  const isUrgent = task.priority === "high" && rel?.overdue === false;
  const overdue = rel?.overdue && !task.completed;

  const update = useMutation({
    mutationFn: async (completed: boolean) => {
      const { error } = await supabase
        .from("tasks")
        .update({ completed })
        .eq("id", task.id);
      if (error) throw error;
    },
    onSuccess: (_d, completed) => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      toast.success(completed ? "Task completed" : "Task restored");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("tasks").delete().eq("id", task.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task deleted");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
    <Card
      className={`group relative overflow-hidden p-5 transition-all hover:shadow-elegant animate-fade-in-up ${
        isUrgent ? "urgent-glow" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className={priorityClasses(task.priority)}>
              {task.priority ?? "none"}
            </Badge>
            {task.category && (
              <Badge variant="secondary" className="gap-1">
                <Tag className="h-3 w-3" />
                {task.category}
              </Badge>
            )}
            {overdue && (
              <Badge variant="outline" className="border-destructive/40 text-destructive">
                Overdue
              </Badge>
            )}
            {task.ai_reason && (
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="text-muted-foreground hover:text-foreground">
                      <Info className="h-3.5 w-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">{task.ai_reason}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <h3 className={`truncate font-semibold leading-tight ${variant === "completed" ? "line-through text-muted-foreground" : ""}`}>
            {task.title ?? "Untitled task"}
          </h3>
          {task.description && (
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {task.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {deadline && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDeadline(deadline)}
                {rel && (
                  <span className={overdue ? "text-destructive" : ""}>· {rel.rel}</span>
                )}
              </span>
            )}
            {task.sender && (
              <span className="flex items-center gap-1 truncate">
                <Mail className="h-3 w-3" />
                <span className="truncate">{task.sender}</span>
              </span>
            )}
            {task.confidence != null && (
              <span>conf {Math.round((task.confidence ?? 0) * 100)}%</span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={() => setViewOpen(true)}
            title="View details"
          >
            <Eye className="h-4 w-4" />
          </Button>
          {task.source_link && (
            <Button asChild size="icon" variant="ghost" className="h-8 w-8">
              <a href={task.source_link} target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
          {variant === "active" ? (
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-success"
              onClick={() => update.mutate(true)}
              disabled={update.isPending}
            >
              <Check className="h-4 w-4" />
            </Button>
          ) : (
            <>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() => update.mutate(false)}
                disabled={update.isPending}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive"
                onClick={() => remove.mutate()}
                disabled={remove.isPending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
    <TaskDetailsDialog task={viewOpen ? task : null} onOpenChange={(o) => setViewOpen(o)} />
    </>
  );
}
