
import { calcularMunicipios } from '../data';
import {
    normalizarEntidad,
    calcularRankingTerritorial,
    type EntidadRanking
} from './utils';

// Obtener las seis entidades destacadas del ranking histórico.
export function obtenerSeisEntidades(
    registros: Parameters<typeof calcularRankingTerritorial>[0]
): EntidadRanking[] {

    const rankingHistorico = calcularRankingTerritorial(registros);

    const todasAlcanzaronSeis =
        rankingHistorico.filter(entidad => entidad.total >= 6).length === 32;

    if (todasAlcanzaronSeis) {
        return [...rankingHistorico]
            .filter(entidad => entidad.total >= 6)
            .sort((a, b) =>
                b.fechaAlcanzoSeis - a.fechaAlcanzoSeis
            )
            .slice(0, 6);
    }

    return [...rankingHistorico]
        .sort((a, b) => {
            if (b.total !== a.total) {
                return b.total - a.total;
            }

            return b.fechaUltimoRegistro - a.fechaUltimoRegistro;
        })
        .slice(0, 6);
}

// Seleccionar una entidad desde el ranking territorial.
export function seleccionarEntidad(
    nombre: string,
    filtroEntidad: HTMLSelectElement
): void {

    const opcion = Array.from(filtroEntidad.options).find(
        opcion =>
            normalizarEntidad(opcion.value) === normalizarEntidad(nombre)
    );

    if (!opcion) return;

    filtroEntidad.value = opcion.value;

    filtroEntidad.dispatchEvent(
        new Event('change', { bubbles: true })
    );
}

// Actualizar la presencia territorial del dashboard.
export function actualizarPresenciaTerritorial(
    registrosActuales: Parameters<typeof calcularMunicipios>[0],
    filtroEntidad: HTMLSelectElement,
    presenciaTerritorial: HTMLElement,
    seisEntidades: EntidadRanking[],
    alSeleccionarEntidad: (nombre: string) => void
): void {

    const entidadSeleccionada = filtroEntidad.value;

    // Mostrar municipios cuando hay una entidad seleccionada.
    if (entidadSeleccionada !== 'Todos') {

        const registrosEntidad = registrosActuales.filter(registro =>
            normalizarEntidad(registro.entidad) ===
            normalizarEntidad(entidadSeleccionada)
        );

        const municipios = calcularMunicipios(registrosEntidad);

        if (municipios.length === 0) {
            const mensaje = document.createElement('p');

            mensaje.className = 'territorial-empty-state';
            mensaje.textContent =
                'No hay registros municipales para esta selección.';

            presenciaTerritorial.replaceChildren(mensaje);
            return;
        }

        const maximoRegistros = Math.max(
            ...municipios.map(municipio => municipio.cantidad)
        );

        const lista = document.createElement('div');
        lista.className = 'territorial-ranking';

        municipios.forEach(municipio => {

            const elemento = document.createElement('div');
            elemento.className = 'territorial-ranking-item';

            const encabezado = document.createElement('div');
            encabezado.className = 'territorial-ranking-header';

            const nombre = document.createElement('span');
            nombre.className = 'territorial-ranking-name';
            nombre.textContent = municipio.nombre;

            const total = document.createElement('strong');
            total.className = 'territorial-ranking-count';
            total.textContent = String(municipio.cantidad);

            encabezado.append(nombre, total);

            const barraFondo = document.createElement('div');
            barraFondo.className = 'territorial-ranking-bar';

            const barraProgreso = document.createElement('div');
            barraProgreso.className = 'territorial-ranking-fill';

            barraProgreso.style.width =
                `${(municipio.cantidad / maximoRegistros) * 100}%`;

            barraFondo.appendChild(barraProgreso);
            elemento.append(encabezado, barraFondo);
            lista.appendChild(elemento);
        });

        presenciaTerritorial.replaceChildren(lista);
        return;
    }

    // Mostrar las seis entidades destacadas cuando se selecciona Todos.
    const lista = document.createElement('div');
    lista.className = 'territorial-ranking';

    const maximoRegistros = Math.max(
        1,
        ...seisEntidades.map(entidad => entidad.total)
    );

    seisEntidades.forEach(entidad => {

        const elemento = document.createElement('div');
        elemento.className = 'territorial-ranking-item';

        const encabezado = document.createElement('div');
        encabezado.className = 'territorial-ranking-header';

        const nombre = document.createElement('span');
        nombre.className = 'territorial-ranking-name';
        nombre.textContent = `${entidad.nombre} ↗`;

        const total = document.createElement('strong');
        total.className = 'territorial-ranking-count';
        total.textContent = String(entidad.total);

        encabezado.append(nombre, total);

        const barraFondo = document.createElement('div');
        barraFondo.className = 'territorial-ranking-bar';

        const barraProgreso = document.createElement('div');
        barraProgreso.className = 'territorial-ranking-fill';

        barraProgreso.style.width =
            `${(entidad.total / maximoRegistros) * 100}%`;

        barraFondo.appendChild(barraProgreso);
        elemento.append(encabezado, barraFondo);

        // Permitir seleccionar una entidad desde el ranking.
        elemento.style.cursor = 'pointer';
        elemento.title = `Ver municipios de ${entidad.nombre}`;

        elemento.addEventListener('click', () => {
            alSeleccionarEntidad(entidad.nombre);
        });

        lista.appendChild(elemento);
    });

    if (seisEntidades.length === 0) {
        presenciaTerritorial.textContent =
            'Todavía no hay registros territoriales.';
    } else {
        presenciaTerritorial.replaceChildren(lista);
    }
}
