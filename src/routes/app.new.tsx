import { createFileRoute } from "@tanstack/react-router";
import { AddTaskDialog } from "@/components/AddTaskDialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Sparkles } from "lucide-react";

export const Route = createFileRoute("/app/new")({
  component: NewTaskPage,
});

function NewTaskPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add task</h1>
        <p className="text-muted-foreground">
          Send a task to the AI workflow. Gemini will classify, prioritize, and sync it.
        </p>
      </div>
      <Card className="p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
          <Sparkles className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold">Create a new task</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Opens the AI-powered task form.
        </p>
        <div className="mt-5">
          <AddTaskDialog
            trigger={
              <Button size="lg" className="bg-gradient-primary shadow-elegant">
                <Plus className="mr-1 h-4 w-4" /> Open form
              </Button>
            }
          />
        </div>
      </Card>
    </div>
  );
}
