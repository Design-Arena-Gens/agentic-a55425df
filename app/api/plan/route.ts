import { NextRequest } from "next/server";
import { planDay, type Preferences, type Task } from "@/lib/planner";
import { z } from "zod";

export const runtime = "nodejs";

const TaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  durationMin: z.number().int().positive(),
  priority: z.number().int().min(1).max(5),
  dueTime: z.string().optional(),
  earliest: z.string().optional(),
  notes: z.string().optional(),
});

const PrefsSchema = z.object({
  dayStart: z.string(),
  dayEnd: z.string(),
  breakEveryMin: z.number().int().nonnegative(),
  breakDurationMin: z.number().int().nonnegative(),
  lunchAt: z.string().optional(),
  lunchDurationMin: z.number().int().nonnegative().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const tasks = z.array(TaskSchema).parse(json.tasks) as Task[];
    const preferences = PrefsSchema.parse(json.preferences) as Preferences;

    const plan = planDay(tasks, preferences);
    return new Response(JSON.stringify(plan), { status: 200, headers: { "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || "Invalid input" }), { status: 400, headers: { "Content-Type": "application/json" } });
  }
}
