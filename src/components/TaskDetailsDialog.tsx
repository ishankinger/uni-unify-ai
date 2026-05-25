import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, CheckCircle2, Sparkles } from "lucide-react";
import type { Task } from "@/lib/supabase";
import { priorityClasses, formatDeadline } from "@/lib/format";
import { format } from "date-fns";

interface Props {
  task: Task | null;
  onOpenChange: (open: boolean) => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="text-sm">{children}</div>
    </div>
  );
}

export function TaskDetailsDialog({ task, onOpenChange }: Props) {
  return (
    <Dialog open={!!task} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        {task && (
          <>
            <DialogHeader>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={priorityClasses(task.priority)}>
                  {task.priority ?? "none"}
                </Badge>
                {task.category && <Badge variant="secondary">{task.category}</Badge>}
                {task.completed && (
                  <Badge className="gap-1 bg-success/15 text-success border-success/30" variant="outline">
                    <CheckCircle2 className="h-3 w-3" /> Completed
                  </Badge>
                )}
              </div>
              <DialogTitle
                className={task.completed ? "line-through text-muted-foreground" : ""}
              >
                {task.title ?? "Untitled task"}
              </DialogTitle>
              {task.description && (
                <DialogDescription>{task.description}</DialogDescription>
              )}
            </DialogHeader>

            <div className="grid grid-cols-2 gap-4 pt-2">
              {task.deadline && (
                <Field label="Deadline">{formatDeadline(task.deadline)}</Field>
              )}
              {task.event_date && (
                <Field label="Event date">{formatDeadline(task.event_date)}</Field>
              )}
              {task.sender && <Field label="Sender">{task.sender}</Field>}
              {task.source && <Field label="Source">{task.source}</Field>}
              {task.confidence != null && (
                <Field label="Confidence">
                  {Math.round((task.confidence ?? 0) * 100)}%
                </Field>
              )}
              {task.created_at && (
                <Field label="Created">
                  {format(new Date(task.created_at), "MMM d, yyyy · p")}
                </Field>
              )}
            </div>

            {task.ai_reason && (
              <div className="rounded-lg border bg-muted/30 p-3">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Sparkles className="h-3 w-3" /> AI reasoning
                </div>
                <p className="text-sm italic">{task.ai_reason}</p>
              </div>
            )}

            {task.raw_content && (
              <div>
                <div className="mb-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  Raw content
                </div>
                <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-3 text-xs">
                  {task.raw_content}
                </pre>
              </div>
            )}

            {task.source_link && (
              <Button asChild variant="outline" className="gap-2">
                <a href={task.source_link} target="_blank" rel="noreferrer">
                  Open source <ExternalLink className="h-4 w-4" />
                </a>
              </Button>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
