"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const TOPICS = [
  { id: "sports", label: "Sports", icon: "🏆" },
  { id: "business", label: "Business & Finance", icon: "📈" },
  { id: "technology", label: "Technology", icon: "💻" },
  { id: "entertainment", label: "Entertainment", icon: "🎬" },
  { id: "world_news", label: "World News", icon: "🌍" },
  { id: "health", label: "Health & Science", icon: "🧬" },
  { id: "food", label: "Food & Culinary", icon: "🍳" },
  { id: "arts", label: "Arts & Culture", icon: "🎨" },
  { id: "environment", label: "Environment", icon: "🌿" },
  { id: "lifestyle", label: "Lifestyle", icon: "✨" },
];

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "UTC",
];

function formatTimeHM(hm: string): string {
  if (!hm || !hm.includes(":")) return "7:00 AM";
  const raw = hm.split("T").pop()?.slice(0, 5) || hm.slice(0, 5);
  const [h, m] = raw.split(":").map(Number);
  const h12 = h % 12 || 12;
  const ampm = h < 12 ? "AM" : "PM";
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

function timeToHHMM(hm: string): string {
  if (!hm) return "07:00";
  if (hm.includes("T")) return hm.split("T")[1].slice(0, 5);
  return hm.slice(0, 5);
}

export default function ProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone") || "";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<"topics" | "delivery" | "subscription" | null>(null);
  const [message, setMessage] = useState("");

  const [topics, setTopics] = useState<string[]>([]);
  const [deliveryTime, setDeliveryTime] = useState("07:00");
  const [timezone, setTimezone] = useState("America/New_York");

  const [origTopics, setOrigTopics] = useState<string[]>([]);
  const [origDeliveryTime, setOrigDeliveryTime] = useState("07:00");
  const [origTimezone, setOrigTimezone] = useState("America/New_York");

  useEffect(() => {
    if (!phone) {
      router.push("/");
      return;
    }
    fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.user) {
          const t = data.user.topics || [];
          const dt = timeToHHMM(data.user.delivery_time);
          const tz = data.user.timezone || "America/New_York";
          setTopics(t);
          setOrigTopics(t);
          setDeliveryTime(dt);
          setOrigDeliveryTime(dt);
          setTimezone(tz);
          setOrigTimezone(tz);
        }
      })
      .finally(() => setLoading(false));
  }, [phone, router]);

  const toggleTopic = (id: string) => {
    setTopics((prev) => {
      if (prev.includes(id)) return prev.filter((t) => t !== id);
      if (prev.length >= 9) return prev;
      return [...prev, id];
    });
  };

  const handleSave = async (fields: Record<string, unknown>) => {
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, ...fields }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessage("Saved!");
      if (fields.topics) setOrigTopics(fields.topics as string[]);
      if (fields.delivery_time) setOrigDeliveryTime(fields.delivery_time as string);
      if (fields.timezone) setOrigTimezone(fields.timezone as string);
      setEditing(null);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel your subscription? This will delete your account and all data.")) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push("/");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Cancel failed");
    } finally {
      setSaving(false);
    }
  };

  const discardEdits = () => {
    setTopics(origTopics);
    setDeliveryTime(origDeliveryTime);
    setTimezone(origTimezone);
    setEditing(null);
    setMessage("");
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-amber-700">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-amber-900">My Profile</h1>
          <Link href="/" className="text-sm text-amber-700 hover:text-amber-900 underline">
            Home
          </Link>
        </div>

        {message && (
          <p className={`text-sm mb-4 ${message === "Saved!" ? "text-green-600" : "text-red-600"}`}>
            {message}
          </p>
        )}

        {/* Topics Section */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-amber-900">Topics</h2>
            {editing !== "topics" ? (
              <button
                onClick={() => setEditing("topics")}
                className="text-xs text-amber-700 hover:text-amber-900 underline"
              >
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={discardEdits} className="text-xs text-amber-700 hover:text-amber-900 underline">
                  Cancel
                </button>
                <button
                  onClick={() => handleSave({ topics })}
                  disabled={saving || topics.length === 0}
                  className="text-xs text-amber-900 font-medium underline disabled:opacity-50"
                >
                  {saving ? "..." : "Save"}
                </button>
              </div>
            )}
          </div>
          {editing === "topics" ? (
            <div className="space-y-1">
              {TOPICS.map((t) => (
                <label
                  key={t.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition ${
                    topics.includes(t.id)
                      ? "border-yellow-400 bg-yellow-100"
                      : "border-amber-200 hover:border-amber-300 bg-white"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={topics.includes(t.id)}
                    onChange={() => toggleTopic(t.id)}
                    className="hidden"
                  />
                  <span className="text-lg">{t.icon}</span>
                  <p className="text-sm font-medium text-amber-950 flex-1">{t.label}</p>
                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                    topics.includes(t.id) ? "border-yellow-500 bg-yellow-400" : "border-amber-300"
                  }`}>
                    {topics.includes(t.id) && <span className="text-amber-950 text-xs font-bold">✓</span>}
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {topics.map((id) => {
                const t = TOPICS.find((x) => x.id === id);
                return (
                  <span key={id} className="px-2.5 py-1 bg-yellow-100 border border-yellow-300 rounded-full text-xs text-amber-900">
                    {t?.icon} {t?.label || id}
                  </span>
                );
              })}
              {topics.length === 0 && <span className="text-sm text-amber-600">No topics selected</span>}
            </div>
          )}
        </section>

        <hr className="border-amber-200 mb-6" />

        {/* Delivery Time Section */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-amber-900">Delivery Time</h2>
            {editing !== "delivery" ? (
              <button
                onClick={() => setEditing("delivery")}
                className="text-xs text-amber-700 hover:text-amber-900 underline"
              >
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={discardEdits} className="text-xs text-amber-700 hover:text-amber-900 underline">
                  Cancel
                </button>
                <button
                  onClick={() => handleSave({ delivery_time: deliveryTime, timezone })}
                  disabled={saving}
                  className="text-xs text-amber-900 font-medium underline disabled:opacity-50"
                >
                  {saving ? "..." : "Save"}
                </button>
              </div>
            )}
          </div>
          {editing === "delivery" ? (
            <div className="space-y-3">
              <input
                type="time"
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="w-full px-4 py-2 border border-amber-300 rounded-lg"
              />
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full px-4 py-2 border border-amber-300 rounded-lg"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-sm text-amber-800">
              {formatTimeHM(deliveryTime)} ({timezone.replace("_", " ")})
            </p>
          )}
        </section>

        <hr className="border-amber-200 mb-6" />

        {/* Subscription Section */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-amber-900">Subscription</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between px-3 py-2 bg-white border border-amber-200 rounded-lg">
              <span className="text-sm text-amber-800">Status</span>
              <span className="text-sm font-medium text-green-700">Active</span>
            </div>
            <div className="flex items-center justify-between px-3 py-2 bg-white border border-amber-200 rounded-lg">
              <span className="text-sm text-amber-800">Payment</span>
              <button className="text-xs text-amber-700 hover:text-amber-900 underline">
                Manage
              </button>
            </div>
            <button
              onClick={handleCancel}
              disabled={saving}
              className="w-full py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
            >
              Cancel subscription
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
