import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Inbox, ExternalLink, Trash2, ArrowRight, Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUnprocessed } from "@/lib/queries";
import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase, MANUAL_TASK_WEBHOOK, type UnprocessedMessage } from "@/lib/supabase";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/app/ignored")({
  component: IgnoredPage,
});

function IgnoredPage() {
  const { data, isLoading } = useUnprocessed();
  const [view, setView] = useState<UnprocessedMessage | null>(null);
  const qc = useQueryClient();

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("unprocessed_messages").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["unprocessed"] });
      toast.success("Removed");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const convert = useMutation({
    mutationFn: async (m: UnprocessedMessage) => {
      const res = await fetch(MANUAL_TASK_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: m.title ?? "Untitled",
          description: m.description ?? m.raw_content ?? "",
          deadline: null,
        }),
      });
      if (!res.ok) throw new Error(`Webhook failed (${res.status})`);
      await supabase.from("unprocessed_messages").delete().eq("id", m.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["unprocessed"] });
      qc.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Sent to AI workflow");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI ignored</h1>
        <p className="text-muted-foreground">
          Messages the AI classified as non-actionable. Convert any that matter.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : (data ?? []).length === 0 ? (
        <EmptyState icon={Inbox} title="Inbox looks clean." description="No filtered messages right now." />
      ) : (
        <div className="space-y-3">
          {(data ?? []).map((m) => (
            <Card key={m.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{m.title ?? "Untitled"}</div>
                  {m.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{m.description}</p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {m.sender && (
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{m.sender}</span>
                    )}
                    {m.created_at && <span>{format(new Date(m.created_at), "MMM d, p")}</span>}
                    {m.source && <span>via {m.source}</span>}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setView(m)}>View</Button>
                  {m.source_link && (
                    <Button asChild size="icon" variant="ghost" className="h-8 w-8">
                      <a href={m.source_link} target="_blank" rel="noreferrer">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1"
                    onClick={() => convert.mutate(m)}
                    disabled={convert.isPending}
                  >
                    Convert <ArrowRight className="h-3 w-3" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive"
                    onClick={() => remove.mutate(m.id)}
                    disabled={remove.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{view?.title ?? "Original message"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            {view?.sender && <div className="text-muted-foreground">From: {view.sender}</div>}
            {view?.description && <p>{view.description}</p>}
            {view?.raw_content && (
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-3 text-xs">
                {view.raw_content}
              </pre>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
