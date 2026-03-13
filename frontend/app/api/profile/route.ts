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
      .select("id, phone, timezone")
      .eq("phone", phoneE164)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { data: prefs } = await supabase
      .from("user_preferences")
      .select("topics, delivery_time")
      .eq("user_id", user.id)
      .single();

    return NextResponse.json({
      user: {
        id: user.id,
        phone: user.phone,
        timezone: user.timezone,
        topics: prefs?.topics || [],
        delivery_time: prefs?.delivery_time || "07:00",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { phone, topics, delivery_time, timezone } = await req.json();
    if (!phone) {
      return NextResponse.json({ error: "Phone required" }, { status: 400 });
    }

    const phoneE164 = toE164(String(phone));

    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("phone", phoneE164)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (timezone) {
      await supabase
        .from("users")
        .update({ timezone })
        .eq("id", user.id);
    }

    const updates: Record<string, unknown> = {};
    if (topics) updates.topics = topics;
    if (delivery_time) updates.delivery_time = delivery_time;

    if (Object.keys(updates).length > 0) {
      const { error: prefError } = await supabase
        .from("user_preferences")
        .update(updates)
        .eq("user_id", user.id);

      if (prefError) {
        return NextResponse.json({ error: prefError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { phone } = await req.json();
    if (!phone) {
      return NextResponse.json({ error: "Phone required" }, { status: 400 });
    }

    const phoneE164 = toE164(String(phone));

    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("phone", phoneE164)
      .single();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await supabase.from("user_preferences").delete().eq("user_id", user.id);
    await supabase.from("delivery_log").delete().eq("user_id", user.id);
    await supabase.from("users").delete().eq("id", user.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cancel failed" },
      { status: 500 }
    );
  }
}
