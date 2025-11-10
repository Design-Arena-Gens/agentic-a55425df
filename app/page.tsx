"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  title: string;
  durationMin: number;
  priority: number; // 1-5
  dueTime?: string; // HH:mm optional
  earliest?: string; // HH:mm optional
  notes?: string;
};

type Preferences = {
  dayStart: string; // HH:mm
  dayEnd: string;   // HH:mm
  breakEveryMin: number;
  breakDurationMin: number;
  lunchAt?: string; // HH:mm
  lunchDurationMin?: number;
};

type PlanBlock = {
  start: string; // ISO
  end: string;   // ISO
  title: string;
  type: "task" | "break" | "lunch" | "buffer";
  taskId?: string;
};

type PlanResponse = { blocks: PlanBlock[]; stats: { totalTaskMin: number; scheduledTaskMin: number } };

const DEFAULT_PREFS: Preferences = {
  dayStart: "08:30",
  dayEnd: "17:30",
  breakEveryMin: 90,
  breakDurationMin: 10,
  lunchAt: "13:00",
  lunchDurationMin: 30,
};

function uid() { return Math.random().toString(36).slice(2, 10); }

export default function Page() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFS);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<PlanResponse | null>(null);

  useEffect(() => {
    try {
      const sTasks = localStorage.getItem("agent_tasks");
      const sPrefs = localStorage.getItem("agent_prefs");
      if (sTasks) setTasks(JSON.parse(sTasks));
      if (sPrefs) setPrefs(JSON.parse(sPrefs));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("agent_tasks", JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem("agent_prefs", JSON.stringify(prefs));
  }, [prefs]);

  const totalMinutes = useMemo(() => tasks.reduce((a, t) => a + (t.durationMin || 0), 0), [tasks]);

  async function generatePlan() {
    setLoading(true);
    try {
      const res = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tasks, preferences: prefs }) });
      if (!res.ok) throw new Error("B??d planowania");
      const data: PlanResponse = await res.json();
      setPlan(data);
    } catch (e) {
      alert("Nie uda?o si? wygenerowa? planu.");
    } finally {
      setLoading(false);
    }
  }

  function addTask() {
    setTasks(prev => [{ id: uid(), title: "Nowe zadanie", durationMin: 30, priority: 3 }, ...prev]);
  }

  function updateTask(id: string, partial: Partial<Task>) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...partial } : t));
  }

  function removeTask(id: string) {
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  function moveTask(id: string, dir: -1 | 1) {
    setTasks(prev => {
      const idx = prev.findIndex(t => t.id === id);
      if (idx < 0) return prev;
      const n = [...prev];
      const to = Math.max(0, Math.min(prev.length - 1, idx + dir));
      const [itm] = n.splice(idx, 1);
      n.splice(to, 0, itm);
      return n;
    });
  }

  function downloadIcs() {
    if (!plan) return;
    const title = "Plan dnia";
    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Agent Dnia//PL//",
    ];
    for (const b of plan.blocks) {
      const dtStart = b.start.replace(/[-:]/g, "").replace(".000Z", "Z");
      const dtEnd = b.end.replace(/[-:]/g, "").replace(".000Z", "Z");
      icsLines.push(
        "BEGIN:VEVENT",
        `UID:${uid()}@agent-pl`,
        `DTSTAMP:${dtStart}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${b.title}`,
        "END:VEVENT"
      );
    }
    icsLines.push("END:VCALENDAR");
    const blob = new Blob([icsLines.join("\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `plan-dnia.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid" style={{ gap: 20 }}>
      <div className="grid cols-2" style={{ gap: 20 }}>
        <div className="card">
          <div className="title">M?j Organizator Dnia</div>
          <div className="subtitle" style={{ marginTop: 6 }}>Zaplanuj dzie? na podstawie zada?, priorytet?w i przerw.</div>
          <div style={{ height: 12 }} />

          <div className="grid" style={{ gap: 12 }}>
            <div className="grid cols-2" style={{ gap: 12 }}>
              <div>
                <label>Pocz?tek dnia</label>
                <input value={prefs.dayStart} onChange={e => setPrefs({ ...prefs, dayStart: e.target.value })} type="time" />
              </div>
              <div>
                <label>Koniec dnia</label>
                <input value={prefs.dayEnd} onChange={e => setPrefs({ ...prefs, dayEnd: e.target.value })} type="time" />
              </div>
            </div>
            <div className="grid cols-2" style={{ gap: 12 }}>
              <div>
                <label>Przerwa co (min)</label>
                <input value={prefs.breakEveryMin} onChange={e => setPrefs({ ...prefs, breakEveryMin: Number(e.target.value || 0) })} type="number" min={0} />
              </div>
              <div>
                <label>D?ugo?? przerwy (min)</label>
                <input value={prefs.breakDurationMin} onChange={e => setPrefs({ ...prefs, breakDurationMin: Number(e.target.value || 0) })} type="number" min={0} />
              </div>
            </div>
            <div className="grid cols-2" style={{ gap: 12 }}>
              <div>
                <label>Obiad (opcjonalnie)</label>
                <input value={prefs.lunchAt || ""} onChange={e => setPrefs({ ...prefs, lunchAt: e.target.value })} type="time" />
              </div>
              <div>
                <label>D?ugo?? obiadu (min)</label>
                <input value={prefs.lunchDurationMin || 30} onChange={e => setPrefs({ ...prefs, lunchDurationMin: Number(e.target.value || 0) })} type="number" min={0} />
              </div>
            </div>
          </div>

          <div style={{ height: 16 }} />
          <div className="row">
            <button className="btn" onClick={generatePlan} disabled={loading || tasks.length === 0}>
              {loading ? "Generuj?..." : "Wygeneruj plan"}
            </button>
            <button className="btn secondary" onClick={addTask}>Dodaj zadanie</button>
            <span className="pill">??cznie: {totalMinutes} min</span>
          </div>
        </div>

        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="title" style={{ fontSize: 20 }}>Zadania</div>
            <button className="btn ghost" onClick={() => setTasks([])}>Wyczy??</button>
          </div>
          <div className="tasks" style={{ marginTop: 10 }}>
            {tasks.map((t, idx) => (
              <div key={t.id} className="card" style={{ padding: 12 }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <input value={t.title} onChange={e => updateTask(t.id, { title: e.target.value })} />
                  <div className="row">
                    <button className="btn ghost" onClick={() => moveTask(t.id, -1)}>&uarr;</button>
                    <button className="btn ghost" onClick={() => moveTask(t.id, 1)}>&darr;</button>
                    <button className="btn ghost danger" onClick={() => removeTask(t.id)}>Usu?</button>
                  </div>
                </div>
                <div className="grid cols-2" style={{ gap: 10, marginTop: 8 }}>
                  <div>
                    <label>Czas (min)</label>
                    <input type="number" min={5} value={t.durationMin}
                      onChange={e => updateTask(t.id, { durationMin: Number(e.target.value || 0) })} />
                  </div>
                  <div>
                    <label>Priorytet (1-5)</label>
                    <input type="number" min={1} max={5} value={t.priority}
                      onChange={e => updateTask(t.id, { priority: Math.max(1, Math.min(5, Number(e.target.value || 0))) })} />
                  </div>
                </div>
                <div className="grid cols-2" style={{ gap: 10, marginTop: 8 }}>
                  <div>
                    <label>Najwcze?niej od</label>
                    <input type="time" value={t.earliest || ""}
                      onChange={e => updateTask(t.id, { earliest: e.target.value || undefined })} />
                  </div>
                  <div>
                    <label>Deadline (do godz.)</label>
                    <input type="time" value={t.dueTime || ""}
                      onChange={e => updateTask(t.id, { dueTime: e.target.value || undefined })} />
                  </div>
                </div>
                <div style={{ marginTop: 8 }}>
                  <label>Notatki</label>
                  <textarea value={t.notes || ""} onChange={e => updateTask(t.id, { notes: e.target.value })} rows={2} />
                </div>
              </div>
            ))}
            {tasks.length === 0 && <div className="muted">Brak zada?. Dodaj pierwsze zadanie.</div>}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <div className="title" style={{ fontSize: 20 }}>Plan dnia</div>
            <div className="subtitle" style={{ marginTop: 4 }}>
              {plan ? `Zaplanuj: ${new Date(plan.blocks[0]?.start || Date.now()).toLocaleDateString()}` : "Wygeneruj aby zobaczy? szczeg??y"}
            </div>
          </div>
          <div className="row">
            <button className="btn secondary" disabled={!plan} onClick={downloadIcs}>Eksportuj .ics</button>
            <button className="btn ghost" disabled={!plan} onClick={() => window.print()}>Drukuj</button>
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          {plan ? (
            <div>
              {plan.blocks.map((b, i) => (
                <div key={i} className="plan-item">
                  <div className="row" style={{ gap: 12 }}>
                    <span className="pill">{new Date(b.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ? {new Date(b.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    <strong>{b.title}</strong>
                  </div>
                  <span className="tag">{b.type}</span>
                </div>
              ))}
              <div className="muted" style={{ marginTop: 10 }}>
                Zaplanowano {Math.round((plan.stats.scheduledTaskMin / plan.stats.totalTaskMin) * 100)}% czasu zada?.
              </div>
            </div>
          ) : (
            <div className="muted">Brak planu.</div>
          )}
        </div>
      </div>
    </div>
  );
}
