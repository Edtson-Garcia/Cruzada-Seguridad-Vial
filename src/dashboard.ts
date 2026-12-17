import { obtenerDatos } from './api';
import { actualizarMapa, obtenerNombreCorto } from './map';
import { actualizarTarjetasIndicadores } from './dashboard/indicators';
import { actualizarTablaAcciones } from './dashboard/tables';
import { inicializarComparacion } from './dashboard/comparison';
import { inicializarModales } from './dashboard/modals';
import { inicializarNavegacionDashboard } from './dashboard/navigation';
import {
    obtenerFiltrosActuales,
    inicializarFiltros
} from './dashboard/filters';
import {
    filtrarRegistros,
    calcularIndicadores,
} from './data';
import {
    obtenerSeisEntidades,
    seleccionarEntidad,
    actualizarPresenciaTerritorial
} from './dashboard/territorial';
import {
    actualizarGraficaTiposAccion,
    actualizarGraficaEjesCruzada,
    actualizarGraficaApoyos,
    actualizarGraficaLimitaciones
} from './dashboard/charts';

// INICIAR DASHBOARD

export async function iniciarDashboard() {

    
    // Inicializa el resaltado de la navegación lateral.
    inicializarNavegacionDashboard();

    try {

        // 1. OBTENER DATOS DE GOOGLE SHEETS

        const registros = await obtenerDatos();

        // 2. CALCULAR INFORMACIÓN TERRITORIAL HISTÓRICA

        const totalEntidadesHistorico =
            calcularIndicadores(registros).totalEntidades;

        const entidadesSinRegistros =
            Math.max(0, 32 - totalEntidadesHistorico);

        // Obtener las seis entidades destacadas del ranking histórico.
        const seisEntidades = obtenerSeisEntidades(registros);

        // 3. REFERENCIAS A LOS FILTROS

        const filtroEntidad =
            document.querySelector<HTMLSelectElement>('#filter-entity')!;

        const filtroAnio =
            document.querySelector<HTMLSelectElement>('#filter-year')!;

        const filtroTipo =
            document.querySelector<HTMLSelectElement>('#filter-type')!;

        const filtroEje =
            document.querySelector<HTMLSelectElement>('#filter-axis')!;

        const botonLimpiar =
            document.querySelector<HTMLButtonElement>('#clear-filters')!;

        const botonVerTodas =
            document.querySelector<HTMLButtonElement>('#view-all-entities')!;

        // 5. REFERENCIAS A LAS TARJETAS

        const tarjetaTotal =
            document.querySelector<HTMLElement>('#stat-total')!;

        const tarjetaEntidades =
            document.querySelector<HTMLElement>('#stat-entidades')!;

        const tarjetaPorcentaje =
            document.querySelector<HTMLElement>('#stat-porcentaje')!;

        const tarjetaIndicadores =
            document.querySelector<HTMLElement>('#total-indicadores')!;

        const tarjetaEvidencias =
            document.querySelector<HTMLElement>('#total-evidencias')!;

        // 6. REFERENCIAS AL RESUMEN Y LAS GRÁFICAS

        const resumenEntidades =
            document.querySelector<HTMLElement>('#resumen-entidades')!;

        const presenciaTerritorial =
            document.querySelector<HTMLElement>('#presencia-territorial')!;

        const graficaTiposAccion =
            document.querySelector<HTMLElement>('#grafica-tipos-accion')!;

        const graficaEjesCruzada =
            document.querySelector<HTMLElement>('#grafica-ejes-cruzada')!;

        const graficaApoyos =
            document.querySelector<HTMLElement>('#grafica-apoyos')!;

        const graficaApoyosSolicitados =
            document.querySelector<HTMLElement>('#grafica-apoyos-solicitados')!;

        const graficaLimitaciones =
            document.querySelector<HTMLElement>('#grafica-limitaciones')!;

        const tablaAcciones =
            document.querySelector<HTMLElement>('.table-placeholder')!;

        const modalAccion =
            document.querySelector<HTMLElement>('#modal-accion')!;

        const botonCerrarModal =
            document.querySelector<HTMLButtonElement>('#modal-accion-cerrar')!;

        // SELECTORES Y RESULTADOS DE COMPARACIÓN

        const selectorComparacion1 =
            document.querySelector<HTMLSelectElement>('#comparar-entidad-1')!;

        const selectorComparacion2 =
            document.querySelector<HTMLSelectElement>('#comparar-entidad-2')!;

        const resultadoComparacion =
            document.querySelector<HTMLElement>('#resultado-comparacion')!;

        // 7. COMPROBAR ELEMENTOS DEL DASHBOARD

        if (
            !filtroEntidad ||
            !filtroAnio ||
            !filtroTipo ||
            !filtroEje ||
            !botonLimpiar ||
            !botonVerTodas ||
            !tarjetaTotal ||
            !tarjetaEntidades ||
            !tarjetaPorcentaje ||
            !tarjetaIndicadores ||
            !tarjetaEvidencias ||
            !resumenEntidades ||
            !presenciaTerritorial ||
            !graficaTiposAccion ||
            !graficaEjesCruzada ||
            !graficaApoyos ||
            !graficaApoyosSolicitados ||
            !graficaLimitaciones ||
            !modalAccion ||
            !botonCerrarModal ||
            !tablaAcciones
        ) {
            throw new Error(
                'No se encontraron todos los elementos necesarios del dashboard.'
            );
        }

        // Inicializar ventanas de detalle de acciones.
        const abrirFichaAccion = inicializarModales(
            registros,
            modalAccion,
            botonCerrarModal
        );

        // Inicializar comparación de acciones entre entidades.
        if (
            selectorComparacion1 &&
            selectorComparacion2 &&
            resultadoComparacion
        ) {
            inicializarComparacion(
                registros,
                selectorComparacion1,
                selectorComparacion2,
                resultadoComparacion
            );
        }

        // 11. ACTUALIZAR TODO EL DASHBOARD

        function actualizarDashboard() {

            // Obtener valores de los filtros
            const filtros = obtenerFiltrosActuales({
                filtroEntidad,
                filtroAnio,
                filtroTipo,
                filtroEje
            });

            // ACTUALIZAR MAPA

            actualizarMapa(
                registros,
                filtroEntidad.value
            );

            // Aplicar filtros simultáneamente a las tarjetas

            const registrosFiltrados = filtrarRegistros(
                registros,
                filtros
            );

            // Los registros visibles dependen únicamente de los filtros

            const registrosVisibles = registrosFiltrados;

            // ACTUALIZAR PRESENCIA TERRITORIAL

            actualizarPresenciaTerritorial(
                registrosVisibles,
                filtroEntidad,
                presenciaTerritorial,
                seisEntidades,
                nombre => seleccionarEntidad(nombre, filtroEntidad)
            );

            // ACTUALIZAR GRÁFICA DE TIPOS DE ACCIÓN
            actualizarGraficaTiposAccion(
                registrosVisibles,
                graficaTiposAccion
            );

            // ACTUALIZAR GRÁFICA DE EJES DE LA CRUZADA
            actualizarGraficaEjesCruzada(
                registrosVisibles,
                graficaEjesCruzada
            );

            // ACTUALIZAR GRÁFICA DE APOYOS EN PANORAMA NACIONAL
            actualizarGraficaApoyos(
                registrosVisibles,
                graficaApoyos
            );

            // ACTUALIZAR GRÁFICA DE APOYOS SOLICITADOS
            actualizarGraficaApoyos(
                registrosVisibles,
                graficaApoyosSolicitados
            );

            // ACTUALIZAR GRÁFICA DE LIMITACIONES
            actualizarGraficaLimitaciones(
                registrosVisibles,
                graficaLimitaciones
            );

            // Actualizar tabla de acciones.
            actualizarTablaAcciones(
                registrosVisibles,
                registros,
                tablaAcciones,
                abrirFichaAccion,
                obtenerNombreCorto
            );

            // 12. ACTUALIZAR TARJETAS E INDICADORES

            actualizarTarjetasIndicadores(registrosVisibles, {
                total: tarjetaTotal,
                entidades: tarjetaEntidades,
                porcentaje: tarjetaPorcentaje,
                indicadores: tarjetaIndicadores,
                evidencias: tarjetaEvidencias
            });

            // 15. ACTUALIZAR RESUMEN TERRITORIAL DEL MAPA

            resumenEntidades.textContent =
                `32 entidades · ${totalEntidadesHistorico} con información · ${entidadesSinRegistros} sin registros recibidos`;
        }

        // Inicializar eventos y controles de los filtros.
        inicializarFiltros({
            filtroEntidad,
            filtroAnio,
            filtroTipo,
            filtroEje,
            botonLimpiar,
            botonVerTodas,
            actualizarDashboard
        });

        // 18. INICIAR DASHBOARD

        actualizarDashboard();

    } catch (error) {
        console.error('Error al iniciar el dashboard:', error);
    }
}
