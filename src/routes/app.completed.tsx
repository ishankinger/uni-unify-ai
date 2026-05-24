import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useCompletedTasks } from "@/lib/queries";
import { TaskCard } from "@/components/TaskCard";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/app/completed")({
  component: CompletedPage,
});

function CompletedPage() {
  const { data, isLoading } = useCompletedTasks();
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Completed</h1>
        <p className="text-muted-foreground">{(data ?? []).length} done · keep going.</p>
      </div>
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (data ?? []).length === 0 ? (
        <EmptyState icon={CheckCircle2} title="Nothing completed yet." description="Check off your first task to see it here." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {(data ?? []).map((t) => <TaskCard key={t.id} task={t} variant="completed" />)}
        </div>
      )}
    </div>
  );
}
