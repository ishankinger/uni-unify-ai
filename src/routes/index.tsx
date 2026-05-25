import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Mail, Calendar, Brain, Zap, Shield, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DeadlineOS — Never miss assignments again" },
      {
        name: "description",
        content:
          "AI-powered student operating system. Auto-extracts deadlines, tasks, and events from Gmail.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-70" />

      {/* Nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
            <Sparkles className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-tight">DeadlineOS</span>
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost">
            <Link to="/app">Open dashboard</Link>
          </Button>
          <Button asChild className="bg-gradient-primary shadow-elegant">
            <Link to="/app">
              Launch app <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 pb-24 pt-20 text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1 text-xs font-medium backdrop-blur">
          <span className="flex h-1.5 w-1.5 rounded-full bg-success" />
          Powered by Gemini + n8n + Supabase
        </div>
        <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">
          Never miss <span className="text-gradient">assignments</span> again.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          DeadlineOS automatically extracts deadlines, tasks, hackathons, and meetings from
          your Gmail using AI — and syncs them to your calendar.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="bg-gradient-primary shadow-elegant">
            <Link to="/app">
              Open your dashboard <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#how-it-works">See how it works</a>
          </Button>
        </div>

        {/* Dashboard preview */}
        <div className="mx-auto mt-16 max-w-4xl">
          <Card className="glass overflow-hidden p-2 shadow-elegant">
            <div className="rounded-xl border bg-card p-6 text-left">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">Today</div>
                  <div className="text-lg font-semibold">Focus dashboard</div>
                </div>
                <div className="flex gap-2">
                  <div className="rounded-full bg-destructive/15 px-3 py-1 text-xs font-medium text-destructive">
                    3 high priority
                  </div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { t: "CS320 Problem Set 4", d: "Due today · 11:59 PM", c: "bg-destructive/15 text-destructive" },
                  { t: "Hackathon registration", d: "Tomorrow · 9 AM", c: "bg-warning/15 text-warning" },
                  { t: "Office hours w/ Prof. Lin", d: "Fri · 2 PM", c: "bg-success/15 text-success" },
                ].map((x) => (
                  <div key={x.t} className="rounded-lg border bg-card p-3">
                    <div className={`mb-2 inline-block rounded-full px-2 py-0.5 text-[10px] ${x.c}`}>
                      auto-detected
                    </div>
                    <div className="text-sm font-medium">{x.t}</div>
                    <div className="text-xs text-muted-foreground">{x.d}</div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { i: Brain, t: "AI classification", d: "Gemini reads every Gmail thread and tags real action items." },
            { i: Calendar, t: "Auto calendar sync", d: "Deadlines push straight into Google Calendar." },
            { i: Shield, t: "Transparent filtering", d: "See exactly which emails the AI ignored and why." },
            { i: Zap, t: "Realtime updates", d: "New tasks appear the second n8n processes your inbox." },
            { i: Mail, t: "Source-linked", d: "Every task links back to the original Gmail thread." },
            { i: CheckCircle2, t: "Priority intelligence", d: "Urgency scored by deadline + sender + intent." },
          ].map((f) => (
            <Card key={f.t} className="p-5 transition-all hover:shadow-elegant">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary/10 text-primary">
                <f.i className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">{f.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative z-10 mx-auto max-w-5xl px-6 pb-32">
        <h2 className="mb-12 text-center text-3xl font-bold tracking-tight sm:text-4xl">
          How the workflow runs
        </h2>
        <div className="grid gap-6 md:grid-cols-4">
          {[
            { n: "01", t: "Gmail trigger", d: "n8n watches your inbox for new messages." },
            { n: "02", t: "Gemini analysis", d: "Each email is classified as actionable or not." },
            { n: "03", t: "Priority + category", d: "AI assigns urgency, category, and deadlines." },
            { n: "04", t: "Synced everywhere", d: "Saved to Supabase, pushed to your calendar." },
          ].map((s) => (
            <div key={s.n} className="relative rounded-2xl border bg-card/60 p-5 backdrop-blur">
              <div className="text-xs font-mono text-primary">{s.n}</div>
              <div className="mt-2 font-semibold">{s.t}</div>
              <div className="mt-1 text-sm text-muted-foreground">{s.d}</div>
            </div>
          ))}
        </div>
        <div className="mt-16 text-center">
          <Button asChild size="lg" className="bg-gradient-primary shadow-elegant">
            <Link to="/app">
              Open DeadlineOS <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="relative z-10 border-t py-8 text-center text-xs text-muted-foreground">
        DeadlineOS · Your AI-powered student operating system
      </footer>
    </div>
  );
}
