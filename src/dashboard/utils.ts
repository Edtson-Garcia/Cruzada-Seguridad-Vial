
import { obtenerDatos } from '../api';
import { obtenerNombreCorto } from '../map';

// Tipo de datos para el ranking territorial
export interface EntidadRanking {
    nombre: string;
    clave: string;
    total: number;
    fechaUltimoRegistro: number;
    fechaAlcanzoSeis: number;
}

// Normalizar nombres de entidades federativas
export function normalizarEntidad(nombre: string): string {
    const nombreNormalizado = nombre
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

    const equivalencias: Record<string, string> = {
        'coahuila de zaragoza': 'coahuila',
        'veracruz de ignacio de la llave': 'veracruz',
        'michoacan de ocampo': 'michoacan'
    };

    return equivalencias[nombreNormalizado] || nombreNormalizado;
}

// Obtener el nombre completo de los ejes estratégicos
export function obtenerNombreEje(eje: string): string {
    const nombres: Record<string, string> = {
        'iv personas usuarias seguras':
            'IV. Personas usuarias seguras.',

        'ii infraestructura segura':
            'II. Infraestructura segura.',

        'i fortalecimiento institucional':
            'I. Fortalecimiento institucional.',

        'vi cambio de paradigma':
            'VI. Cambio de paradigma.',

        'v respuesta tras los siniestros':
            'V. Respuesta tras los siniestros.'
    };

    return nombres[eje] || eje;
}

// Calcular el ranking territorial histórico
export function calcularRankingTerritorial(
    registros: Awaited<ReturnType<typeof obtenerDatos>>
): EntidadRanking[] {

    const entidades = new Map<string, {
        nombre: string;
        fechas: number[];
    }>();

    registros.forEach(registro => {
        const nombre = registro.entidad.trim();

        if (!nombre) return;

        const clave = normalizarEntidad(nombre);

        if (!entidades.has(clave)) {
            entidades.set(clave, {
                nombre: obtenerNombreCorto(nombre),
                fechas: []
            });
        }

        const fecha = Date.parse(registro.marcaTemporal);

        entidades.get(clave)!.fechas.push(
            Number.isFinite(fecha) ? fecha : 0
        );
    });

    const ranking: EntidadRanking[] = [];

    entidades.forEach((entidad, clave) => {
        entidad.fechas.sort((a, b) => a - b);

        ranking.push({
            nombre: entidad.nombre,
            clave,
            total: entidad.fechas.length,

            // Momento en que alcanzó su número actual de registros
            fechaUltimoRegistro:
                entidad.fechas[entidad.fechas.length - 1] || 0,

            // Momento en que alcanzó su sexto registro
            fechaAlcanzoSeis:
                entidad.fechas.length >= 6
                    ? entidad.fechas[5]
                    : 0
        });
    });

    return ranking;
}
