import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, ListTodo } from "lucide-react";
import { useActiveTasks } from "@/lib/queries";
import { TaskCard } from "@/components/TaskCard";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/app/tasks")({
  component: TasksPage,
});

const PRIORITY_RANK = { high: 0, medium: 1, low: 2, expired: 3 } as const;

function TasksPage() {
  const { data, isLoading } = useActiveTasks();
  const [q, setQ] = useState("");
  const [priority, setPriority] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<string>("deadline");

  const categories = useMemo(() => {
    const set = new Set<string>();
    (data ?? []).forEach((t) => t.category && set.add(t.category));
    return Array.from(set);
  }, [data]);

  const filtered = useMemo(() => {
    let rows = data ?? [];
    if (q) {
      const lo = q.toLowerCase();
      rows = rows.filter(
        (t) =>
          t.title?.toLowerCase().includes(lo) ||
          t.description?.toLowerCase().includes(lo) ||
          t.sender?.toLowerCase().includes(lo),
      );
    }
    if (priority !== "all") rows = rows.filter((t) => t.priority === priority);
    if (category !== "all") rows = rows.filter((t) => t.category === category);

    const arr = [...rows];
    if (sort === "deadline") {
      arr.sort((a, b) => {
        const da = a.deadline ?? a.event_date;
        const db = b.deadline ?? b.event_date;
        if (!da) return 1;
        if (!db) return -1;
        return new Date(da).getTime() - new Date(db).getTime();
      });
    } else if (sort === "priority") {
      arr.sort(
        (a, b) =>
          (PRIORITY_RANK[(a.priority ?? "expired") as keyof typeof PRIORITY_RANK] ?? 9) -
          (PRIORITY_RANK[(b.priority ?? "expired") as keyof typeof PRIORITY_RANK] ?? 9),
      );
    } else if (sort === "newest") {
      arr.sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime(),
      );
    } else if (sort === "category") {
      arr.sort((a, b) => (a.category ?? "").localeCompare(b.category ?? ""));
    }
    return arr;
  }, [data, q, priority, category, sort]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Active tasks</h1>
        <p className="text-muted-foreground">
          {filtered.length} of {(data ?? []).length} {(data ?? []).length === 1 ? "task" : "tasks"}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tasks…"
            className="pl-9"
          />
        </div>
        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger><SelectValue placeholder="Sort" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="deadline">Nearest deadline</SelectItem>
            <SelectItem value="priority">Highest priority</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="category">Category</SelectItem>
          </SelectContent>
        </Select>
        {categories.length > 0 && (
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="sm:col-span-1"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No tasks match your filters."
          description="Adjust filters, or wait for the AI to detect new work from Gmail."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((t) => <TaskCard key={t.id} task={t} />)}
        </div>
      )}
    </div>
  );
}
