"use client";

import { useEffect, useState } from "react";
import { DataTable, type Columna } from "@/components/shared/data_table";
import {
  obtenerUnidades,
} from "@/lib/services/inventario.service";
import { obtenerProductosSinCostos } from "@/lib/services/productos.service";
import { EstadoCarga } from "@/components/shared/estado_carga";
import { EstadoChip } from "@/components/shared/estado_chip";
import { EstadoError } from "@/components/shared/estado_error";
import { EstadoVacio } from "@/components/shared/estado_vacio";
import { bodegasMock } from "@/types/bodega";
import type { UnidadFisica } from "@/types/unidad-fisica";
import type { ProductoSinCostos } from "@/types/producto";
import { useRol } from "@/lib/rol-context";
import { puedeVerCostos } from "@/lib/permissions";

export default function InventarioPage() {
  const rol = useRol();
  const mostrarCostos = puedeVerCostos(rol);

  const [unidades, setUnidades] = useState<UnidadFisica[]>([]);
  const [productos, setProductos] = useState<ProductoSinCostos[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;

    async function cargarDatos() {
      try {
        setCargando(true);
        setError("");

        const [unidadesObtenidas, productosObtenidos] =
          await Promise.all([
            obtenerUnidades(),
            obtenerProductosSinCostos(),
          ]);

        if (activo) {
          setUnidades(unidadesObtenidas);
          setProductos(productosObtenidos);
        }
      } catch {
        if (activo) {
          setError("No se pudo cargar el inventario.");
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarDatos();

    return () => {
      activo = false;
    };
  }, [intento]);

  const columnas: Columna<UnidadFisica>[] = [
    {
      clave: "serie",
      titulo: "Número de serie",
      esCodigo: true,
      render: (unidad) => unidad.numeroSerie,
    },
    {
      clave: "producto",
      titulo: "Producto",
      render: (unidad) =>
        productos.find((p) => p.id === unidad.productoId)?.nombre ??
        unidad.productoId,
    },
    {
      clave: "imei",
      titulo: "IMEI",
      esCodigo: true,
      render: (unidad) => unidad.imei ?? "—",
    },
    {
      clave: "bodega",
      titulo: "Bodega",
      render: (unidad) =>
        bodegasMock.find((b) => b.id === unidad.bodegaId)?.nombre ??
        unidad.bodegaId,
    },
    {
      clave: "estado",
      titulo: "Estado",
      render: (unidad) => <EstadoChip estado={unidad.estado} />,
    },
    ...(mostrarCostos
      ? [
          {
            clave: "costo",
            titulo: "Costo",
            alinearDerecha: true,
            render: (unidad: UnidadFisica) =>
              unidad.costoAdquisicion !== undefined
                ? unidad.costoAdquisicion.toLocaleString("es-EC", {
                    style: "currency",
                    currency: "USD",
                  })
                : "—",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Inventario
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Consulta las unidades físicas registradas y su estado actual.
        </p>
      </div>

      {cargando ? (
        <EstadoCarga mensaje="Cargando inventario..." />
      ) : error ? (
        <EstadoError
          mensaje={error}
          onReintentar={() => setIntento((actual) => actual + 1)}
        />
      ) : unidades.length === 0 ? (
        <EstadoVacio
          titulo="No hay unidades en el inventario"
          descripcion="Las unidades recibidas aparecerán en este listado."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border bg-white p-4">
              <p className="text-sm text-slate-500">Total de unidades</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {unidades.length}
              </p>
            </div>

            <div className="rounded-lg border bg-white p-4">
              <p className="text-sm text-slate-500">Disponibles</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {unidades.filter((u) => u.estado === "DISPONIBLE").length}
              </p>
            </div>

            <div className="rounded-lg border bg-white p-4">
              <p className="text-sm text-slate-500">En tránsito</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">
                {unidades.filter((u) => u.estado === "EN_TRANSITO").length}
              </p>
            </div>
          </div>

          <DataTable
            columnas={columnas}
            datos={unidades}
            textoBusqueda={(unidad) => {
              const producto = productos.find(
                (p) => p.id === unidad.productoId
              );

              return [
                unidad.numeroSerie,
                unidad.imei ?? "",
                producto?.nombre ?? "",
                producto?.sku ?? "",
                bodegasMock.find((b) => b.id === unidad.bodegaId)?.nombre ?? "",
                bodegasMock.find((b) => b.id === unidad.bodegaId)?.codigo ?? "",
                unidad.estado.replaceAll("_", " "),
              ].join(" ");
            }}
            placeholderBusqueda="Buscar por serie, IMEI, SKU, producto o bodega..."
          />
        </>
      )}
    </div>
  );
}