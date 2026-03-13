"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits[0] === "1") return `+${digits}`;
  return value.startsWith("+") ? value : `+${digits}`;
}

export default function Home() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid 10-digit phone number");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: normalizePhone(phone) }),
      });
      const data = await res.json();

      if (data.exists) {
        router.push(`/profile?phone=${encodeURIComponent(normalizePhone(phone))}`);
      } else {
        router.push(`/signup?phone=${encodeURIComponent(normalizePhone(phone))}`);
      }
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-5xl font-bold text-amber-900 mb-6">Pop News</h1>
      <div className="text-amber-800 text-center max-w-md mb-8 space-y-2 text-lg">
        <p>Just The Headlines.</p>
        <p>Always Apolitical.</p>
        <p>No Commentary.</p>
        <p>Via iMessage.</p>
      </div>
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-3">
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="(555) 123-4567"
          className="w-full px-4 py-3 border border-amber-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-center text-lg"
        />
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-yellow-400 text-amber-950 rounded-lg font-medium hover:bg-yellow-300 transition disabled:opacity-50"
        >
          {loading ? "..." : "Login / Signup"}
        </button>
      </form>
    </main>
  );
}
