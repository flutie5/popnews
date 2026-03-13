import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits[0] === "1") return `+${digits}`;
  return phone.startsWith("+") ? phone : `+${digits}`;
}

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();
    if (!phone) {
      return NextResponse.json({ error: "Phone required" }, { status: 400 });
    }

    const phoneE164 = toE164(String(phone));

    const { data: user } = await supabase
      .from("users")
      .select("id, timezone")
      .eq("phone", phoneE164)
      .single();

    if (user) {
      const { data: prefs } = await supabase
        .from("user_preferences")
        .select("topics, delivery_time")
        .eq("user_id", user.id)
        .single();

      return NextResponse.json({
        exists: true,
        user: { ...user, ...prefs },
      });
    }

    return NextResponse.json({ exists: false });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lookup failed" },
      { status: 500 }
    );
  }
}
