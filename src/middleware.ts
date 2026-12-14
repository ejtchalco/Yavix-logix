import { NextResponse, type NextRequest } from "next/server";
import {
  MODULOS,
  esRol,
  puedeHacer,
  puedeVerModulo,
  type Accion,
  type Modulo,
} from "@/lib/permissions";

// Mismo nombre de cookie que en src/lib/session.ts
const COOKIE_ROL = "rol_sesion";

function esModulo(valor: string): valor is Modulo {
  return (MODULOS as readonly string[]).includes(valor);
}

// Subrutas que exigen una acción concreta, además de ver el módulo.
const RUTAS_CON_ACCION: { patron: RegExp; accion: Accion }[] = [
  { patron: /^\/catalogo\/proveedores(\/|$)/, accion: "proveedores_gestionar" },
  { patron: /^\/catalogo\/productos\/nuevo(\/|$)/, accion: "productos_editar" },
  {
    patron: /^\/catalogo\/productos\/[^/]+\/editar(\/|$)/,
    accion: "productos_editar",
  },
];

// Sesión simulada para la demo: no es seguridad real.
// La validación real de permisos la hace el backend.
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /login es público
  if (pathname === "/login") {
    return NextResponse.next();
  }

  const valor = request.cookies.get(COOKIE_ROL)?.value;
  const rol = valor !== undefined && esRol(valor) ? valor : null;

  // Sin sesión válida, al login
  if (rol === null) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Si el rol no puede ver el módulo de la URL, al catálogo
  const primerSegmento = pathname.split("/")[1] ?? "";
  if (esModulo(primerSegmento) && !puedeVerModulo(rol, primerSegmento)) {
    return NextResponse.redirect(new URL("/catalogo", request.url));
  }

  // Si la subruta exige una acción que el rol no tiene, al catálogo
  const regla = RUTAS_CON_ACCION.find((item) => item.patron.test(pathname));
  if (regla && !puedeHacer(rol, regla.accion)) {
    return NextResponse.redirect(new URL("/catalogo", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // No aplica a archivos internos de Next ni a archivos con extensión (imágenes, etc.)
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};