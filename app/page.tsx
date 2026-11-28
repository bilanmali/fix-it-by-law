import Box1 from "./components/Box1";
import Box2 from "./components/Box2";
import Box3 from "./components/Box3";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-12">
      <h1 className="mb-4 text-4xl font-black">Damp or mould at home? Act on it today.</h1>
      <p className="mb-10 max-w-2xl text-lg text-zinc-600">
        Mould Watch helps social housing tenants understand their rights under Awaab&apos;s Law and
        take the next step. Plain English, with the source shown for every answer.
      </p>
      <div className="space-y-10">
        <Box1 />
        <Box2 />
        <Box3 />
      </div>
    </main>
  );
}
