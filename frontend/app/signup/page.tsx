"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const TOPICS = [
  { id: "sports", label: "Sports", icon: "🏆", desc: "Scores, trades, and highlights." },
  { id: "business", label: "Business & Finance", icon: "📈", desc: "Markets, earnings, and economy." },
  { id: "technology", label: "Technology", icon: "💻", desc: "AI, startups, and the tech world." },
  { id: "entertainment", label: "Entertainment", icon: "🎬", desc: "Movies, music, TV, and celebrity news." },
  { id: "world_news", label: "World News", icon: "🌍", desc: "International headlines and global events." },
  { id: "health", label: "Health & Science", icon: "🧬", desc: "Medical breakthroughs and wellness." },
  { id: "food", label: "Food & Culinary", icon: "🍳", desc: "Restaurants, trends, and culture." },
  { id: "arts", label: "Arts & Culture", icon: "🎨", desc: "Museums, books, design, and creativity." },
  { id: "environment", label: "Environment", icon: "🌿", desc: "Climate, sustainability, and nature." },
  { id: "lifestyle", label: "Lifestyle", icon: "✨", desc: "Travel, fashion, and everyday living." },
];

const SPORTS = [
  { id: "nfl", label: "NFL Football" },
  { id: "nba", label: "NBA Basketball" },
  { id: "mlb", label: "MLB Baseball" },
  { id: "nhl", label: "NHL Hockey" },
  { id: "mls", label: "MLS Soccer" },
  { id: "nascar", label: "NASCAR" },
  { id: "pga", label: "PGA Golf" },
  { id: "tennis", label: "Tennis" },
  { id: "ufc", label: "UFC / MMA" },
  { id: "ncaa", label: "College Sports (NCAA)" },
];

const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "UTC",
];

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits[0] === "1") return `+${digits}`;
  return value.startsWith("+") ? value : `+${digits}`;
}

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [selectedSports, setSelectedSports] = useState<string[]>([]);
  const [customTopic, setCustomTopic] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("07:00");
  const [timezone, setTimezone] = useState("America/New_York");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleTopic = (id: string) => {
    setTopics((prev) => {
      if (prev.includes(id)) return prev.filter((t) => t !== id);
      if (prev.length >= 9) return prev;
      return [...prev, id];
    });
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid 10-digit phone number");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleTopicsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topics.length === 0) {
      setError("Select at least one topic");
      return;
    }
    setError("");
    setStep(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: normalizePhone(phone),
          topics,
          sports: selectedSports,
          custom_topic: customTopic.trim() || null,
          delivery_time: deliveryTime,
          timezone,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Signup failed");
      }
      router.push(`/confirm?time=${deliveryTime}&tz=${encodeURIComponent(timezone)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-amber-900 mb-6">Sign up</h1>

        {step === 1 && (
          <form onSubmit={handlePhoneSubmit} className="space-y-4">
            <label className="block text-sm font-medium text-amber-900">Phone number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(555) 123-4567"
              className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              className="w-full py-2 bg-yellow-400 text-amber-950 rounded-lg font-medium hover:bg-yellow-300"
            >
              Next
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleTopicsSubmit} className="space-y-4">
            <div className="flex justify-between items-baseline">
              <label className="block text-sm font-medium text-amber-900">Topics</label>
              <span className="text-xs text-amber-700">Select 1–9 · {topics.length} selected</span>
            </div>
            <div className="space-y-1">
              {TOPICS.map((t) => (
                <div key={t.id}>
                  <label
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
                  {t.id === "sports" && topics.includes("sports") && (
                    <div className="ml-4 mt-1 grid grid-cols-2 gap-1">
                      {SPORTS.map((s) => (
                        <label
                          key={s.id}
                          className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border cursor-pointer transition ${
                            selectedSports.includes(s.id)
                              ? "border-yellow-400 bg-yellow-100"
                              : "border-amber-200 hover:border-amber-300 bg-white"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedSports.includes(s.id)}
                            onChange={() => setSelectedSports(prev =>
                              prev.includes(s.id) ? prev.filter(x => x !== s.id) : [...prev, s.id]
                            )}
                            className="hidden"
                          />
                          <p className="text-xs text-amber-950 flex-1">{s.label}</p>
                          <div className={`w-3.5 h-3.5 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                            selectedSports.includes(s.id) ? "border-yellow-500 bg-yellow-400" : "border-amber-300"
                          }`}>
                            {selectedSports.includes(s.id) && <span className="text-amber-950 text-[9px] font-bold">✓</span>}
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-1">
              <label className="block text-sm font-medium text-amber-900 mb-1">Anything specific? <span className="font-normal text-amber-700">(optional)</span></label>
              <p className="text-xs text-amber-700 mb-2">Include specific people, places, or things and we'll work them into your daily dose.</p>
              <textarea
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="e.g. Martha Stewart, the NBA, climate news in California"
                rows={2}
                className="w-full px-3 py-2 text-sm border border-amber-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 resize-none"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="py-2 px-4 border border-amber-300 rounded-lg text-amber-900"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-yellow-400 text-amber-950 rounded-lg font-medium hover:bg-yellow-300"
              >
                Next
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-amber-900 mb-1">Delivery time</label>
              <input
                type="time"
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="w-full px-4 py-2 border border-amber-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-amber-900 mb-1">Timezone</label>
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
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="py-2 px-4 border border-amber-300 rounded-lg text-amber-900"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 bg-yellow-400 text-amber-950 rounded-lg font-medium hover:bg-yellow-300 disabled:opacity-50"
              >
                {loading ? "Signing up..." : "Done"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
