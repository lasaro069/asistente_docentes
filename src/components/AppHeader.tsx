"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarRange, FolderOpen, LogOut, Sparkles, UserCircle } from "lucide-react";

interface AppHeaderProps {
  email?: string | null;
  onSignOut?: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Materiales de aula", icon: Sparkles },
  { href: "/planeadores", label: "Planeadores", icon: CalendarRange },
  { href: "/recursos", label: "Mis recursos", icon: FolderOpen },
  { href: "/perfil", label: "Mi perfil", icon: UserCircle },
] as const;

export function AppHeader({ email, onSignOut }: AppHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="no-print space-y-4 border-b border-slate-200 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3">
          <BookOpen className="h-8 w-8 text-indigo-600" aria-hidden="true" />
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Asistente Pedagógico</h1>
            <p className="text-sm text-slate-600">
              Recursos de preescolar y primaria (1.° a 5.°) alineados a los referentes del MEN.
            </p>
          </div>
        </Link>

        {email && onSignOut && (
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span className="max-w-[200px] truncate">{email}</span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Cerrar sesión
            </button>
          </div>
        )}
      </div>

      {email && (
        <nav aria-label="Navegación principal" className="flex flex-wrap gap-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
