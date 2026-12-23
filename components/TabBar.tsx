"use client";

import { BookOpen, Compass } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Discover", Icon: Compass },
  { href: "/journal", label: "Journal", Icon: BookOpen },
];

export function TabBar() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="tabs glass absolute inset-x-0 bottom-[calc(20px+env(safe-area-inset-bottom))] z-20 mx-auto flex w-[250px] gap-1 rounded-full p-1.5">
      {TABS.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[15px] font-semibold transition-colors ${path === href ? "bg-white text-[#17142b]" : ""}`}>
          <Icon size={18} aria-hidden /> {label}
        </Link>
      ))}
    </nav>
  );
}
