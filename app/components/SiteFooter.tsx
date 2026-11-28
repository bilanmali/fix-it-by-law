// Footer shown on every page.
export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-zinc-300 bg-zinc-50">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-4 px-5 py-8 text-sm text-zinc-700">
        <p>
          <span className="font-extrabold text-black">Fix it by Law.</span> Legal information, not legal
          advice.
        </p>
        <p className="max-w-xl">
          Deadlines are from the GOV.UK Awaab&apos;s Law guidance for tenants in social housing in
          England, in force from 27 October 2025.
        </p>
      </div>
    </footer>
  );
}
