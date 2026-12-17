
import type { RegistroCNSV } from './api';

export interface FiltrosCNSV {
    entidad: string;
    anio: string;
    tipoAccion: string;
    ejeCruzada: string;
}

// Normalizar textos para comparar valores
function normalizarTexto(texto: string): string {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[.,;:]+$/g, '')
        .replace(/\s+/g, ' ');
}

// Unificar nombres alternativos de entidades
const ALIAS_ENTIDADES: Record<string, string> = {
    'coahuila de zaragoza': 'coahuila',
    'veracruz de ignacio de la llave': 'veracruz'
};

function normalizarEntidad(entidad: string): string {
    const nombre = normalizarTexto(entidad);
    return ALIAS_ENTIDADES[nombre] || nombre;
}

// Unificar nombres alternativos de los ejes de la Cruzada
export function normalizarEje(eje: string): string {
    return normalizarTexto(eje)
        .replace(/^([ivx]+)\s*\.\s*/i, '$1 ')
        .replace(/\s+/g, ' ')
        .trim();
}

// Filtrar registros
export function filtrarRegistros(
    registros: RegistroCNSV[],
    filtros: FiltrosCNSV
): RegistroCNSV[] {
    return registros.filter(registro => {
        const coincideEntidad =
            filtros.entidad === 'Todos' ||
            normalizarEntidad(registro.entidad) ===
            normalizarEntidad(filtros.entidad);

        const coincideAnio =
            filtros.anio === 'Todos' ||
            normalizarTexto(registro.anio) ===
            normalizarTexto(filtros.anio);

        const coincideTipo =
            filtros.tipoAccion === 'Todos' ||
            normalizarTexto(registro.tipoAccion) ===
            normalizarTexto(filtros.tipoAccion);

        const coincideEje =
            filtros.ejeCruzada === 'Todos' ||
            normalizarEje(registro.ejeCruzada) ===
            normalizarEje(filtros.ejeCruzada);

        return (
            coincideEntidad &&
            coincideAnio &&
            coincideTipo &&
            coincideEje
        );
    });
}

// Calcular indicadores
export function calcularIndicadores(registros: RegistroCNSV[]) {
    return {
        totalAcciones: registros.length,

        totalEntidades: new Set(
            registros.map(registro => normalizarEntidad(registro.entidad))
                .filter(Boolean)
        ).size,

        totalTipos: new Set(
            registros.map(registro => normalizarTexto(registro.tipoAccion))
                .filter(Boolean)
        ).size,

        totalEjes: new Set(
            registros.map(registro => normalizarEje(registro.ejeCruzada))
                .filter(Boolean)
        ).size
    };
}


/* CALCULAR APOYOS REQUERIDOS */

export function calcularApoyos(registros: RegistroCNSV[]) {
    const conteo = new Map<string, {
        nombre: string;
        cantidad: number;
    }>();

    registros.forEach(registro => {
        const valor = String(registro.apoyoRequerido ?? '').trim();

        if (!valor) return;

        // Separar las opciones seleccionadas en el formulario
        const apoyos = valor
            .split(',')
            .map(apoyo => apoyo.trim())
            .filter(Boolean);

        apoyos.forEach(nombre => {
            const clave = normalizarTexto(nombre);

            if (!clave) return;

            const existente = conteo.get(clave);

            if (existente) {
                existente.cantidad++;
            } else {
                conteo.set(clave, {
                    nombre,
                    cantidad: 1
                });
            }
        });
    });

    // Ordenar de mayor a menor cantidad
    return Array.from(conteo.values())
        .sort((a, b) => b.cantidad - a.cantidad);
}

/* CALCULAR LIMITACIONES ENCONTRADAS */

export function calcularLimitaciones(registros: RegistroCNSV[]) {
    const conteo = new Map<string, {
        nombre: string;
        cantidad: number;
    }>();

    registros.forEach(registro => {
        const valor = String(registro.limitaciones ?? '').trim();

        if (!valor) return;

        const limitaciones = valor
            .split(',')
            .map(limitacion => limitacion.trim())
            .filter(Boolean);

        limitaciones.forEach(nombre => {
            const clave = normalizarTexto(nombre);

            if (!clave) return;

            const existente = conteo.get(clave);

            if (existente) {
                existente.cantidad++;
            } else {
                conteo.set(clave, {
                    nombre,
                    cantidad: 1
                });
            }
        });
    });

    return Array.from(conteo.values())
        .sort((a, b) => b.cantidad - a.cantidad);
}

/* CALCULAR ACCIONES POR MUNICIPIO */

export function calcularMunicipios(registros: RegistroCNSV[]) {

    const conteo = new Map<string, {
        nombre: string;
        cantidad: number;
    }>();

    registros.forEach(registro => {

        const valor = String(registro.municipio ?? '').trim();

        if (!valor) return;

        // Separar los municipios por comas,
        // punto y coma, saltos de línea y conjunción "y"
        const municipios = valor
            .split(/[,;\n]+|\s+y\s+/i)
            .map(nombre => nombre.trim())
            .filter(Boolean);

        // Evitar contar dos veces el mismo municipio
        // dentro de una misma respuesta
        const municipiosUnicos = new Map<string, string>();

        municipios.forEach(nombre => {

            const clave = normalizarTexto(nombre);

            if (clave && !municipiosUnicos.has(clave)) {
                municipiosUnicos.set(clave, nombre);
            }

        });

        // Acumular cada municipio por separado
        municipiosUnicos.forEach((nombre, clave) => {

            const existente = conteo.get(clave);

            if (existente) {

                existente.cantidad++;

            } else {

                conteo.set(clave, {
                    nombre,
                    cantidad: 1
                });

            }

        });

    });

    // Ordenar de mayor a menor cantidad
    return Array.from(conteo.values())
        .sort((a, b) => {

            if (b.cantidad !== a.cantidad) {
                return b.cantidad - a.cantidad;
            }

            return a.nombre.localeCompare(b.nombre, 'es');

        });
}

