
import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import type { Rol } from "@/lib/permissions";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Rol temporal para comprobar el menú.
  const rol: Rol = "COMPRAS";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar rol={rol} />
      <main className="ml-64 min-w-0 flex-1 p-6 md:p-8">
        {children}
      </main>
    </div>
  );
}
