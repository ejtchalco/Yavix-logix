// Permisos por rol de Yavix-Logix.

export const ROLES = [
  "GERENTE",
  "ADMIN",
  "COMPRAS",
  "OPERADOR",
  "POSTVENTA",
] as const;

export type Rol = (typeof ROLES)[number];

export const MODULOS = [
  "catalogo",
  "inventario",
  "compras",
  "recepcion",
  "traslados",
  "pedidos",
  "despachos",
  "rma",
  "reportes",
  "admin",
] as const;

export type Modulo = (typeof MODULOS)[number];

// Qué roles pueden ver cada módulo
const ROLES_POR_MODULO: Record<Modulo, readonly Rol[]> = {
  catalogo: ["GERENTE", "ADMIN", "COMPRAS", "OPERADOR", "POSTVENTA"],
  inventario: ["GERENTE", "ADMIN", "COMPRAS", "OPERADOR", "POSTVENTA"],
  compras: ["ADMIN", "COMPRAS"],
  recepcion: ["ADMIN", "OPERADOR"],
  traslados: ["ADMIN", "OPERADOR"],
  pedidos: ["GERENTE", "ADMIN", "COMPRAS"],
  despachos: ["ADMIN", "OPERADOR"],
  rma: ["ADMIN", "POSTVENTA"],
  reportes: ["GERENTE"],
  admin: ["ADMIN"],
};

// Roles que nunca deben ver costos
const ROLES_SIN_COSTOS: readonly Rol[] = ["OPERADOR", "POSTVENTA"];

export function puedeVerModulo(rol: Rol, modulo: Modulo): boolean {
  return ROLES_POR_MODULO[modulo].includes(rol);
}

export function modulosPermitidos(rol: Rol): Modulo[] {
  return MODULOS.filter((modulo) => puedeVerModulo(rol, modulo));
}

export function puedeVerCostos(rol: Rol): boolean {
  return !ROLES_SIN_COSTOS.includes(rol);
}