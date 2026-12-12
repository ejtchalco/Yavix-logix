import { NextResponse, type NextRequest } from "next/server";
import { MODULOS, esRol, puedeVerModulo, type Modulo } from "@/lib/permissions";

// Mismo nombre de cookie que en src/lib/session.ts
const COOKIE_ROL = "rol_sesion";

function esModulo(valor: string): valor is Modulo {
  return (MODULOS as readonly string[]).includes(valor);
}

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

  return NextResponse.next();
}

export const config = {
  // No aplica a archivos internos de Next ni a archivos con extensión (imágenes, etc.)
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};