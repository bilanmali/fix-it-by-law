import Link from "next/link";

// Header shown on every page: the Mould Watch name and the four public pages.
const navLinks = [
  { href: "/about", label: "About" },
  { href: "/rights", label: "Your rights" },
  { href: "/support", label: "Support" },
  { href: "/faq", label: "FAQ" },
];

export default function SiteHeader() {
  return (
    <header className="border-b border-zinc-300 bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-black text-lg font-black text-white">
            M
          </span>
          <span>
            <span className="block text-xl font-extrabold leading-none">Mould Watch</span>
            <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
              London · England
            </span>
          </span>
        </Link>
        <nav aria-label="Main" className="ml-auto flex flex-wrap gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-h-11 items-center rounded-lg px-3 font-semibold hover:bg-zinc-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
