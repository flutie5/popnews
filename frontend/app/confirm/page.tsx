import Link from "next/link";

function formatTimeHM(hm: string): string {
  if (!hm || !hm.includes(":")) return "7:00 AM";
  const [h, m] = hm.split(":").map(Number);
  const h12 = h % 12 || 12;
  const ampm = h < 12 ? "AM" : "PM";
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export default function ConfirmPage({
  searchParams,
}: {
  searchParams: { time?: string; tz?: string };
}) {
  const time = formatTimeHM(searchParams.time || "07:00");
  const tz = searchParams.tz?.replace(/_/g, " ") || "your timezone";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-2xl font-bold text-amber-900 mb-4">You&apos;re in!</h1>
      <p className="text-amber-800 text-center max-w-md mb-8">
        Expect your first Pop News tomorrow at {time} ({tz}). One message per day, calm and concise.
      </p>
      <Link
        href="/"
        className="text-amber-700 hover:text-amber-900 underline"
      >
        Back to home
      </Link>
    </main>
  );
}
