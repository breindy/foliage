import { useAuth } from "app/auth/auth-context";

function DashboardPage() {
  const { status } = useAuth();

  if (status !== "authenticated") {
    return null;
  }

  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-neutral-100 px-4 py-12 sm:px-6">
      <section className="mx-auto max-w-screen-xl rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <h1 className="mt-2 text-3xl font-black tracking-tight text-emerald-950 sm:text-4xl">
          Welcome!
        </h1>
      </section>
    </main>
  );
}

export default DashboardPage;
