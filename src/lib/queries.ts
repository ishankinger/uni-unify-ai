import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase, type Task, type UnprocessedMessage } from "@/lib/supabase";

export function useActiveTasks() {
  return useQuery({
    queryKey: ["tasks", "active"],
    queryFn: async (): Promise<Task[]> => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("completed", false)
        .order("deadline", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return (data ?? []) as Task[];
    },
  });
}

export function useCompletedTasks() {
  return useQuery({
    queryKey: ["tasks", "completed"],
    queryFn: async (): Promise<Task[]> => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("completed", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Task[];
    },
  });
}

export function useAllTasks() {
  return useQuery({
    queryKey: ["tasks", "all"],
    queryFn: async (): Promise<Task[]> => {
      const { data, error } = await supabase.from("tasks").select("*");
      if (error) throw error;
      return (data ?? []) as Task[];
    },
  });
}

export function useUnprocessed() {
  return useQuery({
    queryKey: ["unprocessed"],
    queryFn: async (): Promise<UnprocessedMessage[]> => {
      const { data, error } = await supabase
        .from("unprocessed_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as UnprocessedMessage[];
    },
  });
}

export function useRealtimeSync() {
  const qc = useQueryClient();
  useEffect(() => {
    const ch = supabase
      .channel("deadlineos-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "tasks" }, () => {
        qc.invalidateQueries({ queryKey: ["tasks"] });
      })
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "unprocessed_messages" },
        () => {
          qc.invalidateQueries({ queryKey: ["unprocessed"] });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [qc]);
}
