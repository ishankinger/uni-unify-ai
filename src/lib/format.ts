import { formatDistanceToNowStrict, isPast, isToday, isTomorrow, format } from "date-fns";
import type { Priority } from "@/lib/supabase";

export function priorityClasses(p: Priority | null | undefined) {
  switch (p) {
    case "high":
      return "bg-destructive/15 text-destructive border-destructive/30";
    case "medium":
      return "bg-warning/15 text-warning-foreground border-warning/40 dark:text-warning";
    case "low":
      return "bg-success/15 text-success border-success/30";
    case "expired":
      return "bg-muted text-muted-foreground border-border";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

export function formatDeadline(iso: string | null | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  if (isToday(d)) return `Today · ${format(d, "p")}`;
  if (isTomorrow(d)) return `Tomorrow · ${format(d, "p")}`;
  return format(d, "MMM d, yyyy · p");
}

export function deadlineRelative(iso: string | null | undefined) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  const overdue = isPast(d);
  const rel = formatDistanceToNowStrict(d, { addSuffix: true });
  return { rel, overdue };
}
