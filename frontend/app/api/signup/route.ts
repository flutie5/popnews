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
    const body = await req.json();
    const { phone, topics, delivery_time, timezone } = body;

    if (!phone || !topics?.length) {
      return NextResponse.json(
        { error: "Phone and at least one topic required" },
        { status: 400 }
      );
    }

    const phoneE164 = toE164(String(phone));

    const { data: user, error: userError } = await supabase
      .from("users")
      .upsert(
        { phone: phoneE164, timezone: timezone || "America/New_York" },
        { onConflict: "phone" }
      )
      .select("id")
      .single();

    if (userError) {
      return NextResponse.json({ error: userError.message }, { status: 500 });
    }

    const { error: prefError } = await supabase
      .from("user_preferences")
      .upsert(
        {
          user_id: user.id,
          topics,
          delivery_time: delivery_time || "07:00",
        },
        { onConflict: "user_id" }
      );

    if (prefError) {
      return NextResponse.json({ error: prefError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Signup failed" },
      { status: 500 }
    );
  }
}
