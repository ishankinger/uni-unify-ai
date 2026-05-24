import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { isToday, isPast, isThisWeek } from "date-fns";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ListTodo, CheckCircle2, Clock, Flame, Inbox, Sparkles, TrendingUp } from "lucide-react";
import { useActiveTasks, useCompletedTasks, useUnprocessed } from "@/lib/queries";
import { TaskCard } from "@/components/TaskCard";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/app/")({
  component: Dashboard,
});

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof ListTodo;
  label: string;
  value: number | string;
  accent?: string;
}) {
  return (
    <Card className="p-5 transition-all hover:shadow-elegant">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="mt-2 text-3xl font-bold tracking-tight">{value}</div>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
            accent ?? "bg-primary/10 text-primary"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  );
}

function Dashboard() {
  const active = useActiveTasks();
  const completed = useCompletedTasks();
  const ignored = useUnprocessed();

  const tasks = active.data ?? [];
  const done = completed.data ?? [];

  const stats = useMemo(() => {
    const upcoming = tasks.filter((t) => {
      const d = t.deadline ?? t.event_date;
      return d && !isPast(new Date(d));
    }).length;
    const high = tasks.filter((t) => t.priority === "high").length;
    const today = tasks.filter((t) => {
      const d = t.deadline ?? t.event_date;
      return d && isToday(new Date(d));
    });
    const thisWeek = tasks.filter((t) => {
      const d = t.deadline ?? t.event_date;
      return d && isThisWeek(new Date(d));
    }).length;
    const totalConsidered = tasks.length + done.length;
    const productivity =
      totalConsidered > 0 ? Math.round((done.length / totalConsidered) * 100) : 0;
    return { upcoming, high, today, thisWeek, productivity };
  }, [tasks, done]);

  const todayTasks = stats.today;
  const urgent = [...tasks]
    .filter((t) => t.deadline ?? t.event_date)
    .sort((a, b) => {
      const da = new Date(a.deadline ?? a.event_date!).getTime();
      const db = new Date(b.deadline ?? b.event_date!).getTime();
      return da - db;
    })
    .slice(0, 5);

  const loading = active.isLoading || completed.isLoading || ignored.isLoading;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Your AI-extracted academic life, in one view.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        ) : (
          <>
            <StatCard icon={ListTodo} label="Active tasks" value={tasks.length} />
            <StatCard icon={Clock} label="Upcoming" value={stats.upcoming} accent="bg-warning/15 text-warning" />
            <StatCard icon={CheckCircle2} label="Completed" value={done.length} accent="bg-success/15 text-success" />
            <StatCard icon={Flame} label="High priority" value={stats.high} accent="bg-destructive/15 text-destructive" />
            <StatCard icon={Inbox} label="AI ignored" value={ignored.data?.length ?? 0} accent="bg-muted text-muted-foreground" />
          </>
        )}
      </div>

      {/* Productivity + insights */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
            Productivity score
          </div>
          <div className="mt-3 text-5xl font-bold text-gradient">{stats.productivity}%</div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-gradient-primary" style={{ width: `${stats.productivity}%` }} />
          </div>
          <div className="mt-3 text-xs text-muted-foreground">
            {done.length} done of {done.length + tasks.length} total
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4" />
            AI insights
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              You have <Badge variant="outline" className="border-destructive/40 text-destructive">{stats.high}</Badge> high-priority {stats.high === 1 ? "task" : "tasks"}.
            </li>
            <li>
              <Badge variant="outline">{stats.thisWeek}</Badge> {stats.thisWeek === 1 ? "deadline" : "deadlines"} this week.
            </li>
            <li>
              AI filtered <Badge variant="outline">{ignored.data?.length ?? 0}</Badge> non-actionable {ignored.data?.length === 1 ? "email" : "emails"} for you.
            </li>
          </ul>
        </Card>
      </div>

      {/* Today + Urgent */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Today's focus</h2>
            <Link to="/app/tasks" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {loading ? (
            <Skeleton className="h-40 rounded-xl" />
          ) : todayTasks.length === 0 ? (
            <EmptyState title="Your schedule is clear today." description="Enjoy the breathing room." />
          ) : (
            <div className="space-y-3">
              {todayTasks.slice(0, 4).map((t) => (
                <TaskCard key={t.id} task={t} />
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Urgent deadlines</h2>
            <Link to="/app/calendar" className="text-xs text-primary hover:underline">Open calendar</Link>
          </div>
          {loading ? (
            <Skeleton className="h-40 rounded-xl" />
          ) : urgent.length === 0 ? (
            <EmptyState title="AI hasn't detected any pending work yet." />
          ) : (
            <div className="space-y-3">
              {urgent.map((t) => (
                <TaskCard key={t.id} task={t} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
