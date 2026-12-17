
export function inicializarNavegacion(): void {

    // ======================================
    // NAVEGACIÓN ENTRE VISTAS
    // ======================================

    const enlacesNavegacion = document.querySelectorAll<HTMLAnchorElement>(
        '.navigation .nav-item'
    );

    const vistaPanorama = document.querySelector<HTMLElement>(
        '#vista-panorama'
    );

    const vistaApoyos = document.querySelector<HTMLElement>(
        '#vista-apoyos'
    );
    
    const vistaColaborar = document.querySelector<HTMLElement>(
        '#vista-colaborar'
    );

    const tablaAcciones = document.querySelector<HTMLElement>(
        '#tabla-acciones'
    );

    const tablaComparacion = document.querySelector<HTMLElement>(
        '#tabla-comparacion'
    );

    const tituloPagina = document.querySelector<HTMLElement>(
        '#page-title'
    );

    const descripcionPagina = document.querySelector<HTMLElement>(
        '#page-description'
    );

    // FILTROS E INDICADORES GENERALES
    const filtrosGenerales = document.querySelector<HTMLElement>(
        '.filters'
    );

    const indicadoresGenerales = document.querySelector<HTMLElement>(
        '.stats-grid'
    );

    const eyebrowPagina = document.querySelector<HTMLElement>(
        '#page-eyebrow'
    );

    // ======================================
    // SELECTORES DE COMPARACIÓN
    // ======================================

    const selectorEntidadPrincipal =
        document.querySelector<HTMLSelectElement>('#filter-entity');

    const selectorComparacion1 =
        document.querySelector<HTMLSelectElement>('#comparar-entidad-1');

    const selectorComparacion2 =
        document.querySelector<HTMLSelectElement>('#comparar-entidad-2');

    const botonLimpiarComparacion =
    document.querySelector<HTMLButtonElement>('#limpiar-comparacion');

    // Limpiar las dos entidades seleccionadas.
    botonLimpiarComparacion?.addEventListener('click', () => {
        if (!selectorComparacion1 || !selectorComparacion2) return;

        // Restablecer los selectores
        selectorComparacion1.value = '';
        selectorComparacion2.value = '';

        // Actualizar los resultados
        selectorComparacion1.dispatchEvent(
            new Event('change')
        );
    });


    function cargarEntidadesComparacion(): void {
        if (
            !selectorEntidadPrincipal ||
            !selectorComparacion1 ||
            !selectorComparacion2
        ) {
            return;
        }

        const entidades = Array.from(selectorEntidadPrincipal.options)
            .filter(opcion => opcion.value !== 'Todos');

        [selectorComparacion1, selectorComparacion2].forEach(selector => {
            entidades.forEach(entidad => {
                const nuevaOpcion = entidad.cloneNode(true) as HTMLOptionElement;
                selector.appendChild(nuevaOpcion);
            });
        });
    }

    // Cargar las entidades en ambos selectores.
    cargarEntidadesComparacion();

    enlacesNavegacion.forEach(enlace => {
        enlace.addEventListener('click', evento => {
            const destino = enlace.getAttribute('href');

            // Por ahora solo activamos las vistas ya preparadas.
            if (
                destino !== '#panorama' &&
                destino !== '#acciones' &&
                destino !== '#apoyos' &&
                destino !== '#comparacion' &&
                destino !== '#colaborar'
            ) {
                return;
            }

            evento.preventDefault();

            const mostrarPanorama = destino === '#panorama';
            const mostrarApoyos = destino === '#apoyos';
            const mostrarComparacion = destino === '#comparacion';
            const mostrarColaborar = destino === '#colaborar';

            // OCULTAR FILTROS E INDICADORES EN COMPARACIÓN Y COLABORACIÓN
            const ocultarElementosGenerales =
                mostrarComparacion || mostrarColaborar;

            if (filtrosGenerales) {
                filtrosGenerales.hidden = ocultarElementosGenerales;
            }

            if (indicadoresGenerales) {
                indicadoresGenerales.hidden = ocultarElementosGenerales;
            }

            if (vistaPanorama) {
                vistaPanorama.hidden = !mostrarPanorama;
            }

            if (vistaApoyos) {
                vistaApoyos.hidden = !mostrarApoyos;
            }

            if (tablaAcciones) {
                tablaAcciones.hidden = destino !== '#acciones';
            }

            if (tablaComparacion) {
                tablaComparacion.hidden = destino !== '#comparacion';
            }

            if (vistaColaborar) {
                vistaColaborar.hidden = !mostrarColaborar;
            }

            enlacesNavegacion.forEach(item => {
                item.classList.remove('active');
            });

            enlace.classList.add('active');

            if (tituloPagina && descripcionPagina && eyebrowPagina) {
                if (mostrarPanorama) {
                    eyebrowPagina.textContent = 'SEGUIMIENTO TERRITORIAL';
                    tituloPagina.textContent = 'Panorama nacional';
                    descripcionPagina.textContent =
                        'Acciones que construyen una movilidad más segura.';

                } else if (mostrarApoyos) {
                    eyebrowPagina.textContent = 'FORTALECIMIENTO INSTITUCIONAL';
                    tituloPagina.textContent = 'Necesidades de apoyo';
                    descripcionPagina.textContent =
                        'Identifica los apoyos requeridos y las limitaciones que enfrentan las instituciones.';
                } else if (mostrarComparacion) {
                    eyebrowPagina.textContent = 'ANÁLISIS TERRITORIAL';
                    tituloPagina.textContent = 'Comparación entre entidades';
                    descripcionPagina.textContent =
                        'Compara las acciones reportadas por dos entidades federativas.';

                } else if (mostrarColaborar) {
                    eyebrowPagina.textContent = 'PARTICIPACIÓN Y VINCULACIÓN';
                    tituloPagina.textContent = '¿Te gustaría colaborar?';
                    descripcionPagina.textContent =
                        'Conoce cómo puedes sumarte a los esfuerzos por una movilidad más segura.';
                }else {
                    eyebrowPagina.textContent = 'REGISTRO DE ACCIONES';
                    tituloPagina.textContent = 'Acciones y resultados';
                    descripcionPagina.textContent =
                        'Consulta las acciones reportadas por las instituciones.';
                }
            }
        });
    });
}
