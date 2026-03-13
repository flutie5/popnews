import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold text-amber-900 mb-2">Pop News</h1>
      <div className="text-amber-800 text-center max-w-md mb-8 space-y-1">
        <p>Always Apolitical.</p>
        <p>Just The Headlines.</p>
        <p>No Commentary.</p>
        <p>Via iMessage.</p>
      </div>
      <Link
        href="/signup"
        className="px-6 py-3 bg-yellow-400 text-amber-950 rounded-lg font-medium hover:bg-yellow-300 transition"
      >
        Get started
      </Link>
    </main>
  );
}
