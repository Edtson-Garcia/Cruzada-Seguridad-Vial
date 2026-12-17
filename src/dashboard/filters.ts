// Centraliza los eventos y la lectura de los filtros del dashboard.

export interface FiltrosDashboard {
    entidad: string;
    anio: string;
    tipoAccion: string;
    ejeCruzada: string;
}

interface ElementosFiltros {
    filtroEntidad: HTMLSelectElement;
    filtroAnio: HTMLSelectElement;
    filtroTipo: HTMLSelectElement;
    filtroEje: HTMLSelectElement;
    botonLimpiar: HTMLButtonElement;
    botonVerTodas: HTMLButtonElement;
    actualizarDashboard: () => void;
}

// Obtener los valores actuales de los filtros.
export function obtenerFiltrosActuales(
    elementos: Pick<
        ElementosFiltros,
        'filtroEntidad' | 'filtroAnio' | 'filtroTipo' | 'filtroEje'
    >
): FiltrosDashboard {
    return {
        entidad: elementos.filtroEntidad.value,
        anio: elementos.filtroAnio.value,
        tipoAccion: elementos.filtroTipo.value,
        ejeCruzada: elementos.filtroEje.value
    };
}

// Inicializar eventos y botones de los filtros.
export function inicializarFiltros(
    elementos: ElementosFiltros
): void {

    const {
        filtroEntidad,
        filtroAnio,
        filtroTipo,
        filtroEje,
        botonLimpiar,
        botonVerTodas,
        actualizarDashboard
    } = elementos;

    // Actualizar el dashboard cuando cambie cualquier filtro.
    [
        filtroEntidad,
        filtroAnio,
        filtroTipo,
        filtroEje
    ].forEach(filtro => {
        filtro.addEventListener('change', actualizarDashboard);
    });

    // Mostrar todas las entidades sin modificar los demás filtros.
    botonVerTodas.addEventListener('click', () => {
        filtroEntidad.value = 'Todos';
        actualizarDashboard();
    });

    // Restablecer todos los filtros.
    botonLimpiar.addEventListener('click', () => {
        filtroEntidad.value = 'Todos';
        filtroAnio.value = 'Todos';
        filtroTipo.value = 'Todos';
        filtroEje.value = 'Todos';

        actualizarDashboard();
    });
}
