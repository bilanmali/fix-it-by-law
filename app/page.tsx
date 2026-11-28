import Tools from "./components/Tools";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <p className="mb-3 font-bold text-zinc-800">Empowering social housing tenants. Safe homes, by law.</p>
      <h1 className="mb-4 text-4xl font-black">Damp or mould at home? Act on it today.</h1>
      <p className="mb-10 max-w-2xl text-lg text-zinc-700">
        Fix it by Law helps social housing tenants understand their rights under Awaab&apos;s Law and
        take the next step. Plain English, with the source shown for every answer.
      </p>
      <Tools />
    </main>
  );
}
