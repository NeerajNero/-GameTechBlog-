import { ThemePicker } from "./theme-picker";
import Image from "next/image";
import Link from "@/components/layout/document-link";
import { siteConfig } from "@/lib/site/config";

const navItems = [
  { href: "/articles", label: "Articles" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" }
];

export function SiteHeader() {
  return (
    <header className="relative z-20 border-b border-slate-200 bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-1 px-4 py-2 sm:py-4 sm:flex-nowrap sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3" aria-label={`${siteConfig.name} home`}>
          <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-md bg-midnight sm:h-11 sm:w-11">
            <Image
              src={siteConfig.logoIcon}
              alt=""
              fill
              sizes="40px"
              className="object-cover"
              priority
            />
          </span>
          <span className="min-w-0">
            <span className="block text-xl font-black tracking-tight leading-tight text-ink">
              {siteConfig.name}
            </span>
            <span className="hidden text-xs font-medium text-slate-500 lg:block">
              Games, gear and home tech
            </span>
          </span>
        </Link>
        <nav className="order-last flex w-full items-center justify-between gap-1 sm:order-none sm:ml-auto sm:mr-4 sm:w-auto" aria-label="Primary navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <ThemePicker />
      </div>
    </header>
  );
}
