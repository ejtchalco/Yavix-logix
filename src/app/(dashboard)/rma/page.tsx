
"use client";

import { useMemo, useState } from "react";
import { EstadoChip } from "@/components/shared/estado_chip";

type EstadoRma =
  | "RECIBIDO_CLIENTE"
  | "EN_DIAGNOSTICO"
  | "ENVIADO_PROVEEDOR"
  | "RESUELTO_REEMPLAZO"
  | "RESUELTO_NOTA_CREDITO"
  | "RECHAZADO";

type CasoRma = {
  codigo: string;
  serie: string;
  estado: EstadoRma;
  garantiaVigente: boolean;
  falla: string;
};

const casosRma: CasoRma[] = [
  {
    codigo: "RMA-2026-0001",
    serie: "SN-2026-001",
    estado: "RECIBIDO_CLIENTE",
    garantiaVigente: true,
    falla: "El equipo no enciende.",
  },
  {
    codigo: "RMA-2026-0002",
    serie: "SN-2026-002",
    estado: "EN_DIAGNOSTICO",
    garantiaVigente: true,
    falla: "Falla en la pantalla.",
  },
  {
    codigo: "RMA-2026-0003",
    serie: "SN-2026-003",
    estado: "ENVIADO_PROVEEDOR",
    garantiaVigente: false,
    falla: "Problemas con la batería.",
  },
  {
    codigo: "RMA-2026-0004",
    serie: "SN-2026-004",
    estado: "RESUELTO_REEMPLAZO",
    garantiaVigente: true,
    falla: "El equipo presenta sobrecalentamiento.",
  },
  {
    codigo: "RMA-2026-0005",
    serie: "SN-2026-005",
    estado: "RECHAZADO",
    garantiaVigente: false,
    falla: "Daño físico en el dispositivo.",
  },
];

export default function RmaPage() {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");

  const casosFiltrados = useMemo(() => {
    return casosRma.filter((caso) => {
      const coincideBusqueda =
        caso.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
        caso.serie.toLowerCase().includes(busqueda.toLowerCase()) ||
        caso.falla.toLowerCase().includes(busqueda.toLowerCase());

      const coincideEstado =
        filtroEstado === "TODOS" || caso.estado === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }, [busqueda, filtroEstado]);

  const totalCasos = casosRma.length;
  const enProceso = casosRma.filter(
    (caso) =>
      caso.estado === "RECIBIDO_CLIENTE" ||
      caso.estado === "EN_DIAGNOSTICO" ||
      caso.estado === "ENVIADO_PROVEEDOR"
  ).length;
  const resueltos = casosRma.filter(
    (caso) =>
      caso.estado === "RESUELTO_REEMPLAZO" ||
      caso.estado === "RESUELTO_NOTA_CREDITO"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Gestión de RMA
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Administración y seguimiento de casos de devolución, garantía y
          servicio técnico.
        </p>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total de casos</p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {totalCasos}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Casos en proceso</p>
          <p className="mt-2 text-2xl font-semibold text-amber-600">
            {enProceso}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Casos resueltos</p>
          <p className="mt-2 text-2xl font-semibold text-green-600">
            {resueltos}
          </p>
        </div>
      </div>

      {/* Listado de casos */}
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Casos registrados
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Consulta el estado y la información de cada caso RMA.
            </p>
          </div>

          <span className="w-fit rounded-md bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
            Datos de demostración
          </span>
        </div>

        {/* Filtros */}
        <div className="flex flex-col gap-3 p-5 sm:flex-row">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por código, serie o falla..."
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="TODOS">Todos los estados</option>
            <option value="RECIBIDO_CLIENTE">Recibido del cliente</option>
            <option value="EN_DIAGNOSTICO">En diagnóstico</option>
            <option value="ENVIADO_PROVEEDOR">Enviado al proveedor</option>
            <option value="RESUELTO_REEMPLAZO">Resuelto por reemplazo</option>
            <option value="RESUELTO_NOTA_CREDITO">
              Resuelto por nota de crédito
            </option>
            <option value="RECHAZADO">Rechazado</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium">Código RMA</th>
                <th className="px-5 py-3 font-medium">Serie de unidad</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium">Garantía</th>
                <th className="px-5 py-3 font-medium">Falla reportada</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {casosFiltrados.length > 0 ? (
                casosFiltrados.map((caso) => (
                  <tr key={caso.codigo} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                      {caso.codigo}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                      {caso.serie}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <EstadoChip estado={caso.estado} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {caso.garantiaVigente ? (
                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                          Vigente
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
                          No vigente
                        </span>
                      )}
                    </td>

                    <td className="min-w-56 px-5 py-4 text-slate-600">
                      {caso.falla}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No se encontraron casos RMA.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          Mostrando {casosFiltrados.length} de {totalCasos} casos.
        </div>
      </div>
    </div>
  );
}

