import "./globals.css";
import Link from "next/link";
import { Bricolage_Grotesque, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Effects from "@/components/Effects";
import ThemeToggle from "@/components/ThemeToggle";

const displayFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "The C-Suite | Inter-College Business Simulation Event",
  description:
    "Organised by GWD | VJIT. A two-day inter-college EV business simulation competition for teams of four.",
};

const links = [
  ["/#hero", "Index"],
  ["/#architecture", "Engine"],
  ["/#teams", "Roles"],
  ["/#company", "Factory"],
  ["/#auction", "Auctions"],
  ["/event", "Details"],
  ["/status", "Status"],
];

const Links = ({ mobile = false }: { mobile?: boolean }) => (
  <>
    {links.map(([h, l]) => (
      <Link
        key={h}
        href={h}
        className={
          mobile
            ? "block border-b border-[rgba(17,17,17,0.1)] py-2.5 font-mono text-xs uppercase tracking-widest text-ink transition-colors hover:text-red dark:border-[rgba(237,235,230,0.12)] dark:text-bone"
            : "nav-link-rule px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink dark:text-[#9E9B93] dark:hover:text-bone"
        }
      >
        {l}
      </Link>
    ))}
  </>
);

const themeScript = `(function(){try{var t=localStorage.getItem('csuite-theme');if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <Effects />

        {/* Flat, full-width hairline-bordered architectural navigation bar */}
        <header className="fixed inset-x-0 top-0 z-40 border-b border-[rgba(17,17,17,0.14)] bg-paper/95 dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon/95">
          <nav className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-2.5 text-ink dark:text-bone"
              >
                <span className="flex h-6 w-6 items-center justify-center border border-ink bg-ink font-mono text-[11px] font-semibold text-paper dark:border-bone dark:bg-bone dark:text-carbon">
                  CS
                </span>
                <span className="font-display text-base font-bold tracking-[-0.03em]">
                  THE C-SUITE
                </span>
              </Link>
              <span className="hidden h-4 w-px bg-[rgba(17,17,17,0.18)] dark:bg-[rgba(237,235,230,0.2)] sm:block" />
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-muted dark:text-[#9E9B93] sm:block">
                GWD | VJIT
              </span>
            </div>

            <div className="hidden items-center gap-3 lg:flex">
              <Links />
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/register"
                className="inline-flex h-8 items-center border border-red bg-red px-4 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-bone transition-colors duration-150 hover:border-ink hover:bg-ink hover:text-paper dark:hover:border-bone dark:hover:bg-bone dark:hover:text-carbon"
              >
                Register Now
              </Link>
              <details className="relative lg:hidden">
                <summary className="flex h-8 cursor-pointer list-none items-center border border-[rgba(17,17,17,0.18)] px-3 font-mono text-[11px] uppercase tracking-wider text-ink dark:border-[rgba(237,235,230,0.2)] dark:text-bone">
                  Menu
                </summary>
                <div className="absolute right-0 top-[calc(100%+0.5rem)] w-52 border border-[rgba(17,17,17,0.16)] bg-paper p-3 dark:border-[rgba(237,235,230,0.16)] dark:bg-carbon">
                  <Links mobile />
                </div>
              </details>
            </div>
          </nav>
        </header>

        <div className="relative z-10">{children}</div>

        <footer className="relative z-10 border-t border-[rgba(17,17,17,0.14)] bg-paper px-4 py-8 dark:border-[rgba(237,235,230,0.14)] dark:bg-carbon sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-sm font-bold uppercase tracking-tight text-ink dark:text-bone">
                The C-Suite · Business Simulation
              </p>
              <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-muted dark:text-[#9E9B93]">
                GWD | VJIT · Inter-College EV Simulation Event
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Links />
              <Link
                href="/payment"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink dark:text-[#9E9B93] dark:hover:text-bone"
              >
                Payment
              </Link>
              <Link
                href="/admin/login"
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink dark:text-[#9E9B93] dark:hover:text-bone"
              >
                Admin
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center border border-red bg-red px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-bone transition-colors hover:border-ink hover:bg-ink hover:text-paper dark:hover:border-bone dark:hover:bg-bone dark:hover:text-carbon"
              >
                Register
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
