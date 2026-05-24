import { createClient } from "@supabase/supabase-js";

// External Supabase project (publishable anon key — safe in client).
const SUPABASE_URL = "https://johixaeuutdlimlybdmh.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpvaGl4YWV1dXRkbGltbHliZG1oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1OTE1MTUsImV4cCI6MjA5NTE2NzUxNX0.DjO4x1yx1Q_L_gAnzsg08KZ_4Lb2axNyHdfpDwFRD4A";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});

export type Priority = "high" | "medium" | "low" | "expired";

export interface Task {
  id: string;
  source: string | null;
  source_link: string | null;
  source_id: string | null;
  sender: string | null;
  title: string | null;
  description: string | null;
  category: string | null;
  priority: Priority | null;
  confidence: number | null;
  deadline: string | null;
  event_date: string | null;
  created_at: string | null;
  completed: boolean;
  ai_reason: string | null;
  raw_content: string | null;
  is_unread: boolean | null;
}

export interface UnprocessedMessage {
  id: string;
  source: string | null;
  source_link: string | null;
  source_id: string | null;
  sender: string | null;
  title: string | null;
  description: string | null;
  created_at: string | null;
  raw_content: string | null;
}

export const MANUAL_TASK_WEBHOOK =
  "https://i-king.app.n8n.cloud/webhook/manual-task";
