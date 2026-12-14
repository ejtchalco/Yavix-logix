
"use client";

import { useEffect, useState } from "react";
import {
  obtenerTraslados,
  crearTraslado,
  recibirTraslado,
} from "@/lib/services/traslados.service";
import type { Traslado } from "@/types/traslado";
import { bodegasMock } from "@/types/bodega";
import { BarcodeScannerInput } from "@/components/scanner/barcode-scanner-input";
import { DataTable } from "@/components/shared/data_table";
import type { Columna } from "@/components/shared/data_table";
import { EstadoCarga } from "@/components/shared/estado_carga";
import { EstadoError } from "@/components/shared/estado_error";
import { EstadoVacio } from "@/components/shared/estado_vacio";

type FilaTraslado = Traslado & {
  origenNombre: string;
  destinoNombre: string;
};

export default function TrasladosClient() {
  const [traslados, setTraslados] = useState<Traslado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [bodegaOrigenId, setBodegaOrigenId] = useState("");
  const [bodegaDestinoId, setBodegaDestinoId] = useState("");
  const [series, setSeries] = useState<string[]>([]);
  const [procesando, setProcesando] = useState(false);

  async function cargarTraslados() {
    try {
      setCargando(true);
      setError("");
      const datos = await obtenerTraslados();
      setTraslados(datos);
    } catch {
      setError("No se pudieron cargar los traslados.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    void cargarTraslados();
  }, []);

  function agregarSerie(codigo: string) {
    const normalizado = codigo.trim().toUpperCase();

    if (!normalizado) return;

    if (series.includes(normalizado)) {
      setMensaje("Esta serie ya fue agregada.");
      return;
    }

    setSeries((actuales) => [...actuales, normalizado]);
    setMensaje("");
  }

  function quitarSerie(codigo: string) {
    setSeries((actuales) => actuales.filter((serie) => serie !== codigo));
  }

  async function confirmarTraslado() {
    if (!window.confirm("¿Confirmas la creación de este traslado?")) return;

    try {
      setProcesando(true);
      setMensaje("");

      await crearTraslado({
        bodegaOrigenId,
        bodegaDestinoId,
        series,
      });

      setMensaje("Traslado creado correctamente.");
      setBodegaOrigenId("");
      setBodegaDestinoId("");
      setSeries([]);
      await cargarTraslados();
    } catch (err) {
      setMensaje(
        err instanceof Error ? err.message : "No se pudo crear el traslado."
      );
    } finally {
      setProcesando(false);
    }
  }

  async function confirmarRecepcion(traslado: Traslado) {
    if (!window.confirm(`¿Confirmas la recepción de ${traslado.codigo}?`)) {
      return;
    }

    try {
      setProcesando(true);
      setMensaje("");

      await recibirTraslado(traslado.id);

      setMensaje(`Traslado ${traslado.codigo} recibido correctamente.`);
      await cargarTraslados();
    } catch (err) {
      setMensaje(
        err instanceof Error ? err.message : "No se pudo recibir el traslado."
      );
    } finally {
      setProcesando(false);
    }
  }

  const filas: FilaTraslado[] = traslados.map((traslado) => ({
    ...traslado,
    origenNombre:
      bodegasMock.find((bodega) => bodega.id === traslado.bodegaOrigenId)
        ?.nombre ?? traslado.bodegaOrigenId,
    destinoNombre:
      bodegasMock.find((bodega) => bodega.id === traslado.bodegaDestinoId)
        ?.nombre ?? traslado.bodegaDestinoId,
  }));

  const columnas: Columna<FilaTraslado>[] = [
    {
      clave: "codigo",
      titulo: "Código",
      esCodigo: true,
      render: (fila) => fila.codigo,
    },
    {
      clave: "origen",
      titulo: "Bodega origen",
      render: (fila) => fila.origenNombre,
    },
    {
      clave: "destino",
      titulo: "Bodega destino",
      render: (fila) => fila.destinoNombre,
    },
    {
      clave: "cantidad",
      titulo: "Cantidad",
      render: (fila) => fila.cantidad,
    },
    {
      clave: "estado",
      titulo: "Estado",
      render: (fila) => (
        <span
          className={`rounded-full px-2 py-1 text-xs font-medium ${
            fila.estado === "RECIBIDO"
              ? "bg-green-100 text-green-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {fila.estado === "RECIBIDO" ? "Recibido" : "En tránsito"}
        </span>
      ),
    },
    {
      clave: "accion",
      titulo: "Acción",
      render: (fila) =>
        fila.estado === "EN_TRANSITO" ? (
          <button
            type="button"
            disabled={procesando}
            onClick={() => void confirmarRecepcion(fila)}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Recibir
          </button>
        ) : (
          <span className="text-xs text-slate-500">Completado</span>
        ),
    },
  ];

  if (cargando) {
    return <EstadoCarga mensaje="Cargando traslados..." />;
  }

  if (error) {
    return <EstadoError mensaje={error} onReintentar={cargarTraslados} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Traslados</h1>
        <p className="text-sm text-slate-600">
          Gestión de movimientos de unidades entre bodegas.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Nuevo traslado
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-slate-700">
            Bodega de origen
            <select
              value={bodegaOrigenId}
              onChange={(e) => setBodegaOrigenId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
            >
              <option value="">Seleccionar origen</option>
              {bodegasMock
                .filter((bodega) => bodega.activa)
                .map((bodega) => (
                  <option key={bodega.id} value={bodega.id}>
                    {bodega.nombre}
                  </option>
                ))}
            </select>
          </label>

          <label className="space-y-2 text-sm font-medium text-slate-700">
            Bodega de destino
            <select
              value={bodegaDestinoId}
              onChange={(e) => setBodegaDestinoId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 p-3"
            >
              <option value="">Seleccionar destino</option>
              {bodegasMock
                .filter((bodega) => bodega.activa)
                .map((bodega) => (
                  <option key={bodega.id} value={bodega.id}>
                    {bodega.nombre}
                  </option>
                ))}
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">
            Escanear número de serie o IMEI
          </p>
          <BarcodeScannerInput
            onScan={agregarSerie}
            placeholder="Escanea o escribe el código y presiona Enter"
            disabled={procesando}
          />
        </div>

        {series.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">
              Unidades agregadas ({series.length})
            </p>

            <ul className="space-y-2">
              {series.map((serie) => (
                <li
                  key={serie}
                  className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
                >
                  <span className="font-mono text-sm">{serie}</span>
                  <button
                    type="button"
                    onClick={() => quitarSerie(serie)}
                    disabled={procesando}
                    className="text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => void confirmarTraslado()}
          disabled={
            procesando ||
            !bodegaOrigenId ||
            !bodegaDestinoId ||
            series.length === 0
          }
          className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {procesando ? "Procesando..." : "Confirmar traslado"}
        </button>

        {mensaje && (
          <p className="text-sm text-slate-700" role="status">
            {mensaje}
          </p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Historial de traslados
        </h2>

        {traslados.length === 0 ? (
          <EstadoVacio
            titulo="No hay traslados registrados"
            descripcion="Los traslados que crees aparecerán aquí."
          />
        ) : (
          <DataTable
            columnas={columnas}
            datos={filas}
            textoBusqueda={(fila) =>
              `${fila.codigo} ${fila.origenNombre} ${fila.destinoNombre} ${fila.series.join(" ")}`
            }
            placeholderBusqueda="Buscar por código, bodega o serie..."
          />
        )}
      </section>
    </div>
  );
}
