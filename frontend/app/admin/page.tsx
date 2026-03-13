"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Stats = {
  activeUsers: number;
  successRate: number;
  topicDistribution: Record<string, number>;
  logs: { user_id: string; delivery_date: string; status: string; provider: string }[];
};

export default function AdminPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
      fetchStats();
    } else {
      setPassword("");
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    const res = await fetch("/api/admin/stats", {
      headers: { Authorization: `Bearer ${password}` },
    });
    if (res.ok) {
      const data = await res.json();
      setStats(data);
    }
  };

  useEffect(() => {
    if (authed && password) fetchStats();
  }, [authed, password]);

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <form onSubmit={handleAuth} className="w-full max-w-xs space-y-4">
          <label className="block text-sm font-medium text-slate-700">Admin password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-slate-800 text-white rounded-lg font-medium"
          >
            Sign in
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Admin Dashboard</h1>

      {stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded-lg border border-slate-200">
              <p className="text-sm text-slate-500">Active users</p>
              <p className="text-2xl font-bold">{stats.activeUsers}</p>
            </div>
            <div className="p-4 bg-white rounded-lg border border-slate-200">
              <p className="text-sm text-slate-500">Delivery success rate</p>
              <p className="text-2xl font-bold">{stats.successRate}%</p>
            </div>
          </div>

          <div className="p-4 bg-white rounded-lg border border-slate-200">
            <p className="text-sm font-medium text-slate-700 mb-2">Topic distribution</p>
            <div className="flex gap-4">
              {Object.entries(stats.topicDistribution).map(([topic, count]) => (
                <span key={topic} className="text-slate-600">
                  {topic}: {count}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 bg-white rounded-lg border border-slate-200">
            <p className="text-sm font-medium text-slate-700 mb-2">Daily send logs</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th className="pb-2">Date</th>
                    <th className="pb-2">User</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Provider</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.logs.slice(0, 50).map((log, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="py-2">{log.delivery_date}</td>
                      <td className="py-2 font-mono text-xs">{log.user_id?.slice(0, 8)}…</td>
                      <td className="py-2">{log.status}</td>
                      <td className="py-2">{log.provider}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setAuthed(false)}
        className="mt-8 text-slate-500 hover:text-slate-700 text-sm"
      >
        Sign out
      </button>
    </main>
  );
}
