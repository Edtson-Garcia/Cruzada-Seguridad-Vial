
import type { RegistroCNSV } from '../api';

// Inicializar las ventanas de detalle y devolver la función para abrir una ficha.
export function inicializarModales(
    registros: RegistroCNSV[],
    modalAccion: HTMLElement,
    botonCerrarModal: HTMLButtonElement
): (
    registro: RegistroCNSV,
    indiceOriginal: number
) => void {

    // Abrir la ficha de una acción.
    const abrirFichaAccion = (
        registro: RegistroCNSV,
        indiceOriginal: number
    ): void => {

        const filaArchivo = indiceOriginal + 2;

        // Actualizar meta declarada.
        const metodoMetaModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-meta-declarada'
            );

        if (metodoMetaModal) {
            metodoMetaModal.textContent =
                registro.metaDeclarada || 'No especificado';
        }

        // Actualizar línea base del indicador.
        const metodoBaseModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-base-indicador'
            );

        if (metodoBaseModal) {
            metodoBaseModal.textContent =
                registro.valorLibeaBase || 'No especificado';
        }

        // Actualizar unidad y tipo.
        const metodoUnidadModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-unidad-tipo'
            );

        if (metodoUnidadModal) {
            const unidad = registro.unidadMedida || 'No especificado';
            const tipo = registro.tipoIndicador || 'No especificado';

            metodoUnidadModal.textContent = `${unidad} / ${tipo}`;
        }

        // Actualizar indicador.
        const metodoIndicadorModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-indicador'
            );

        if (metodoIndicadorModal) {
            metodoIndicadorModal.textContent =
                registro.nombreIndicador || 'No especificado';
        }

        // Actualizar línea base.
        const metodoLineaModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-linea-base'
            );

        if (metodoLineaModal) {
            metodoLineaModal.textContent =
                registro.lineaBase || 'No especificado';
        }

        // Actualizar fuente de financiamiento.
        const metodoFinanzaModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-fuente-finanza'
            );

        if (metodoFinanzaModal) {
            metodoFinanzaModal.textContent =
                registro.fuenteFinanciamiento || 'No especificado';
        }

        // Actualizar monto ejercido.
        const metodoMontoModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-monto-ejercido'
            );

        if (metodoMontoModal) {
            metodoMontoModal.textContent =
                registro.montoTotal
                    ? `${Number(registro.montoTotal).toLocaleString('en-US')}`
                    : 'No reportado; no equivale a cero';
        }

        // Actualizar recursos presupuestarios.
        const metodoPresupuestoModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-recursos-presupuestarios'
            );

        if (metodoPresupuestoModal) {
            metodoPresupuestoModal.textContent =
                registro.recursosPresupuestarios || 'No especificado';
        }

        // Actualizar ubicación específica.
        const metodoUbicacionModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-ubicacion-especifica'
            );

        if (metodoUbicacionModal) {
            metodoUbicacionModal.textContent =
                registro.ubicacionEspecifica || 'No especificado';
        }

        // Actualizar método de estimación.
        const metodoEstimacionModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-metodo-estimacion'
            );

        if (metodoEstimacionModal) {
            metodoEstimacionModal.textContent =
                registro.metodoEstimacion || 'No especificado';
        }

        // Actualizar población beneficiada.
        const poblacionModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-poblacion'
            );

        if (poblacionModal) {
            poblacionModal.textContent =
                registro.poblacionBeneficiada
                    ? `${Number(registro.poblacionBeneficiada).toLocaleString('en-US')}`
                    : 'No especificada';
        }

        // Actualizar resultados declarados.
        const resultadosModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-resultados'
            );

        if (resultadosModal) {
            resultadosModal.textContent =
                registro.resultadosDeclarados || 'No especificados';
        }

        // Actualizar fechas de inicio y conclusión o corte.
        const fechasModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-fechas'
            );

        if (fechasModal) {
            const fechaInicio = registro.fechaInicio || 'No especificada';
            const fechaConclusion =
                registro.fechaConclusion || 'No especificada';

            fechasModal.textContent =
                `${fechaInicio} / ${fechaConclusion}`;
        }

        // Actualizar descripción concreta de la acción.
        const descripcionModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-descripcion'
            );

        if (descripcionModal) {
            descripcionModal.textContent =
                registro.descripcionAccion || 'No especificada';
        }

        // Actualizar grupos prioritarios beneficiados.
        const gruposModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-grupos'
            );

        if (gruposModal) {
            gruposModal.textContent =
                registro.gruposPrioritarios || 'No especificados';
        }

        // Actualizar problema específico.
        const problemaModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-problema'
            );

        if (problemaModal) {
            problemaModal.textContent =
                registro.problema || 'No especificado';
        }

        // Actualizar nombre oficial de la institución.
        const institucionModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-institucion'
            );

        if (institucionModal) {
            institucionModal.textContent =
                registro.institucion || 'No especificada';
        }

        // Actualizar tipo de acción y eje de la Cruzada.
        const tipoEjeModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-tipo-eje'
            );

        if (tipoEjeModal) {
            const tipo = registro.tipoAccion || 'No especificado';
            const eje = registro.ejeCruzada || 'No especificado';

            tipoEjeModal.textContent = `${tipo} / ${eje}`;
        }

        // Actualizar identificador y fila del archivo.
        const identificadorModal =
            modalAccion.querySelector<HTMLElement>(
                '.modal-accion-identificador'
            );

        if (identificadorModal) {
            identificadorModal.textContent =
                `CNSV-${String(indiceOriginal + 1).padStart(3, '0')} · FILA ${filaArchivo} DEL ARCHIVO`;
        }

        // Actualizar nombre de la acción.
        const tituloModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-titulo'
            );

        if (tituloModal) {
            tituloModal.textContent =
                registro.nombreAccion || 'Sin nombre';
        }

        // Actualizar entidad y municipio.
        const entidadModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-entidad'
            );

        if (entidadModal) {
            const estadoOriginal = registro.entidad || 'No especificado';

            const estado = estadoOriginal
                .replace('Veracruz de Ignacio de la Llave', 'Veracruz')
                .replace('Coahuila de Zaragoza', 'Coahuila');

            const municipio = registro.municipio || 'No especificado';

            entidadModal.textContent =
                `${estado} · ${municipio}`;
        }

        // Actualizar año reportado y fecha de recepción.
        const anioRecepcionModal =
            modalAccion.querySelector<HTMLElement>(
                '#modal-accion-anio-recepcion'
            );

        if (anioRecepcionModal) {
            const anio = registro.anio || 'No especificado';

            const fechaRecepcion = registro.marcaTemporal
                ? registro.marcaTemporal.split('T')[0].split(' ')[0]
                : 'No especificada';

            anioRecepcionModal.textContent =
                `${anio} / ${fechaRecepcion}`;
        }

        // Mostrar ventana.
        modalAccion.hidden = false;
        document.body.style.overflow = 'hidden';
    };

    // Recibir solicitudes para abrir la ficha desde el mapa.
    window.addEventListener('abrir-ficha-accion', (evento: Event) => {

        const detalle = (
            evento as CustomEvent<{
                registro: RegistroCNSV;
            }>
        ).detail;

        if (!detalle?.registro) return;

        // Buscar la posición original del registro en el historial completo.
        const indiceOriginal = registros.indexOf(detalle.registro);

        if (indiceOriginal === -1) {
            console.warn('No se encontró el registro original de la acción.');
            return;
        }

        abrirFichaAccion(detalle.registro, indiceOriginal);
    });

    // Cerrar la ventana de detalle.
    function cerrarModalAccion(): void {
        modalAccion.hidden = true;
        document.body.style.overflow = '';
    }

    // Cerrar mediante el botón.
    botonCerrarModal.addEventListener('click', evento => {

        evento.preventDefault();
        evento.stopPropagation();

        cerrarModalAccion();
    });

    // Cerrar al hacer clic fuera de la ventana.
    modalAccion.addEventListener('click', evento => {
        if (evento.target === modalAccion) {
            cerrarModalAccion();
        }
    });

    // Cerrar con la tecla Escape.
    document.addEventListener('keydown', evento => {
        if (evento.key === 'Escape' && !modalAccion.hidden) {
            cerrarModalAccion();
        }
    });

    // Entregar la función para utilizarla desde la tabla de acciones.
    return abrirFichaAccion;
}
