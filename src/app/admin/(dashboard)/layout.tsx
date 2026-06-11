import Link from "next/link";
import {
  FileText,
  LayoutDashboard,
  LogOut,
  MailPlus,
  Newspaper,
  Settings,
  Users,
} from "lucide-react";

import { logoutAction } from "@/app/admin/(dashboard)/actions";
import { requireAdminUser } from "@/lib/auth";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/sources", label: "Sources", icon: Newspaper },
  { href: "/admin/articles", label: "Articles", icon: FileText },
  { href: "/admin/newsletter", label: "Newsletter", icon: MailPlus },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdminUser();

  return (
    <div className="min-h-screen bg-slate-50 text-zinc-950">
      <div className="mx-auto grid min-h-screen max-w-[1440px] md:grid-cols-[240px_1fr]">
        <aside className="border-b border-zinc-200 bg-white md:border-b-0 md:border-r">
          <div className="flex h-full flex-col px-4 py-5">
            <Link href="/admin" className="text-base font-semibold">
              Rental News Extractor
            </Link>
            <p className="mt-1 text-xs text-zinc-500">{user.email}</p>
            <nav className="mt-8 grid gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-teal-50 hover:text-teal-800"
                  >
                    <Icon size={17} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <form action={logoutAction} className="mt-auto pt-8">
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
              >
                <LogOut size={17} />
                Logout
              </button>
            </form>
          </div>
        </aside>
        <div className="min-w-0">
          <header className="border-b border-zinc-200 bg-white px-5 py-4 md:px-8">
            <p className="text-sm text-zinc-500">
              Review sources, approve summaries, and generate client-ready emails.
            </p>
          </header>
          <main className="px-5 py-6 md:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
