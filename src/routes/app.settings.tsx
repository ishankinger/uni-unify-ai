import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Moon, Bell } from "lucide-react";

export const Route = createFileRoute("/app/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const [dark, setDark] = useState(false);
  const [notifications, setNotifications] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    try {
      setNotifications(localStorage.getItem("deadlineos-notifications") === "1");
    } catch {}
  }, []);

  const toggleDark = (v: boolean) => {
    setDark(v);
    document.documentElement.classList.toggle("dark", v);
    try {
      localStorage.setItem("deadlineos-theme", v ? "dark" : "light");
    } catch {}
  };

  const toggleNotif = async (v: boolean) => {
    setNotifications(v);
    try {
      localStorage.setItem("deadlineos-notifications", v ? "1" : "0");
    } catch {}
    if (v && typeof Notification !== "undefined" && Notification.permission === "default") {
      await Notification.requestPermission();
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Personalize your DeadlineOS.</p>
      </div>

      <Card className="divide-y p-0">
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <Moon className="h-5 w-5 text-muted-foreground" />
            <div>
              <Label className="text-base">Dark mode</Label>
              <p className="text-xs text-muted-foreground">Easier on the eyes at night.</p>
            </div>
          </div>
          <Switch checked={dark} onCheckedChange={toggleDark} />
        </div>
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-muted-foreground" />
            <div>
              <Label className="text-base">Browser notifications</Label>
              <p className="text-xs text-muted-foreground">Get alerts for urgent deadlines.</p>
            </div>
          </div>
          <Switch checked={notifications} onCheckedChange={toggleNotif} />
        </div>
      </Card>
    </div>
  );
}
