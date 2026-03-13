import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return NextResponse.json({ error: "Admin not configured" }, { status: 500 });
  }
  if (authHeader !== `Bearer ${adminPassword}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { count: activeUsers } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true });

  const { data: logs } = await supabase
    .from("delivery_log")
    .select("user_id, delivery_date, status, provider")
    .order("created_at", { ascending: false })
    .limit(100);

  const sent = logs?.filter((l) => l.status === "sent").length ?? 0;
  const total = logs?.length ?? 1;
  const successRate = total ? Math.round((sent / total) * 100) : 0;

  const { data: prefs } = await supabase
    .from("user_preferences")
    .select("topics");

  const topicDistribution: Record<string, number> = {};
  for (const p of prefs ?? []) {
    for (const t of p.topics ?? []) {
      topicDistribution[t] = (topicDistribution[t] ?? 0) + 1;
    }
  }

  return NextResponse.json({
    activeUsers: activeUsers ?? 0,
    successRate,
    topicDistribution,
    logs: logs ?? [],
  });
}
