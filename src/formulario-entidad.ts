
/**
 * FORMULARIO DE REGISTRO DE ACCIONES
 * Cruzada Nacional por la Seguridad Vial
 */

export function inicializarFormularioEntidad(): void {
    const formulario = document.querySelector<HTMLElement>(
        '.formulario-contenedor'
    );

    // Evitar inicializar si el formulario todavía no está en pantalla.
    if (!formulario) {
        return;
    }

    const formularioSeguro = formulario;

    // =========================================
    // VALIDACIÓN DE INSTRUMENTOS Y FUENTES
    // =========================================

    const instrumentos = formulario.querySelectorAll<HTMLInputElement>(
        '.instrumento-opcion'
    );

    const primeraOpcion = instrumentos[0];

    const opcionOtro = formulario.querySelector<HTMLInputElement>(
        '#instrumentoOtro'
    );

    const textoOtro = formulario.querySelector<HTMLInputElement>(
        '#instrumentoOtroTexto'
    );

    function validarInstrumentos(): void {
        if (!primeraOpcion || !opcionOtro || !textoOtro) {
            return;
        }

        const haySeleccion = Array.from(instrumentos)
            .some(opcion => opcion.checked);

        primeraOpcion.setCustomValidity(
            haySeleccion
                ? ''
                : 'Selecciona al menos un instrumento o fuente de información.'
        );

        textoOtro.required = opcionOtro.checked;

        if (!opcionOtro.checked) {
            textoOtro.value = '';
        }
    }

    instrumentos.forEach(opcion => {
        opcion.addEventListener('change', validarInstrumentos);
    });

    validarInstrumentos();

    // =========================================
    // VALIDACIÓN DE LOS GRUPOS DE OPCIONES
    // =========================================

    function configurarGrupoRadio(
        clase: string,
        otroId: string,
        textoId: string
    ): void {
        const opciones = formularioSeguro.querySelectorAll<HTMLInputElement>(
            `.${clase}`
        );

        const primeraOpcion = opciones[0];

        const opcionOtro = formularioSeguro.querySelector<HTMLInputElement>(
            `#${otroId}`
        );

        const textoOtro = formularioSeguro.querySelector<HTMLInputElement>(
            `#${textoId}`
        );

        if (!primeraOpcion || !opcionOtro || !textoOtro) {
            return;
        }

        const opcionOtroSegura = opcionOtro;
        const textoOtroSeguro = textoOtro;

        function validarGrupo(): void {
            const haySeleccion = Array.from(opciones)
                .some(opcion => opcion.checked);

            primeraOpcion.setCustomValidity(
                haySeleccion ? '' : 'Selecciona una opción.'
            );

            textoOtroSeguro.required = opcionOtroSegura.checked;

            if (!opcionOtroSegura.checked) {
                textoOtroSeguro.value = '';
            }
        }

        opciones.forEach(opcion => {
            opcion.addEventListener('change', validarGrupo);
        });
        validarGrupo();
    }

    // Configurar los grupos de opciones del formulario
    configurarGrupoRadio(
        'evidencia-opcion',
        'evidenciaOtro',
        'evidenciaOtroTexto'
    );

    configurarGrupoRadio(
        'grupo-opcion',
        'grupoOtro',
        'grupoOtroTexto'
    );

    configurarGrupoRadio(
        'fuente-opcion',
        'fuenteOtro',
        'fuenteOtroTexto'
    );

    configurarGrupoRadio(
        'financiamiento-opcion',
        'financiamientoOtro',
        'financiamientoOtroTexto'
    );

    configurarGrupoRadio(
        'geografia-opcion',
        'geografiaOtro',
        'geografiaOtroTexto'
    );

    configurarGrupoRadio(
        'evidencia-accion-opcion',
        'evidenciaAccionOtro',
        'evidenciaAccionOtroTexto'
    );

    configurarGrupoRadio(
        'limitacion-opcion',
        'limitacionOtro',
        'limitacionOtroTexto'
    );

    configurarGrupoRadio(
        'facilitador-opcion',
        'facilitadorOtro',
        'facilitadorOtroTexto'
    );

    configurarGrupoRadio(
        'condicion-opcion',
        'condicionOtro',
        'condicionOtroTexto'
    );

    configurarGrupoRadio(
        'acompanamiento-opcion',
        'acompanamientoOtro',
        'acompanamientoOtroTexto'
    );

    configurarGrupoRadio(
        'apoyo-requerido-opcion',
        'apoyoRequeridoOtro',
        'apoyoRequeridoOtroTexto'
    );

    // =========================================
    // VALIDACIÓN DEL ALCANCE TERRITORIAL
    // =========================================

    const alcanceOtro = formulario.querySelector<HTMLInputElement>(
        '#alcanceOtro'
    );

    const alcanceOtroTexto = formulario.querySelector<HTMLInputElement>(
        '#alcanceOtroTexto'
    );

    function validarAlcanceOtro(): void {
        if (!alcanceOtro || !alcanceOtroTexto) {
            return;
        }

        alcanceOtroTexto.required = alcanceOtro.checked;

        if (!alcanceOtro.checked) {
            alcanceOtroTexto.value = '';
        }
    }

    formulario.querySelectorAll<HTMLInputElement>(
        'input[name="tipoAlcanceTerritorial"]'
    ).forEach(opcion => {
        opcion.addEventListener('change', validarAlcanceOtro);
    });

    validarAlcanceOtro();


    // =========================================
    // NAVEGACIÓN ENTRE LAS 17 SECCIONES
    // =========================================

    const pasos = Array.from(
        formulario.querySelectorAll<HTMLElement>(
            ':scope > section:not(.tarjeta-presentacion)'
        )
    );

    const btnAnterior = formulario.querySelector<HTMLButtonElement>(
        '#btnAnterior'
    );

    const btnSiguiente = formulario.querySelector<HTMLButtonElement>(
        '#btnSiguiente'
    );

    const btnEnviar = formulario.querySelector<HTMLButtonElement>(
        '#btnEnviarFormulario'
    );

    const nombrePasoActual = formulario.querySelector<HTMLElement>(
        '#nombrePasoActual'
    );

    const contadorPasos = formulario.querySelector<HTMLElement>(
        '#contadorPasos'
    );

    const progresoRelleno = formulario.querySelector<HTMLElement>(
        '#progresoRelleno'
    );

    const barraProgreso = formulario.querySelector<HTMLElement>(
        '#barraProgreso'
    );

    const mensajeValidacion = formulario.querySelector<HTMLElement>(
        '#mensajeValidacion'
    );

    const navegacion = formulario.querySelector<HTMLElement>(
        '#navegacionPasos'
    );

    // Verificar que existan todos los elementos necesarios.
    if (
        pasos.length === 0 ||
        !btnAnterior ||
        !btnSiguiente ||
        !btnEnviar ||
        !nombrePasoActual ||
        !contadorPasos ||
        !progresoRelleno ||
        !barraProgreso ||
        !mensajeValidacion ||
        !navegacion
    ) {
        console.error('No se encontraron todos los elementos de navegación.');
        return;
    }

    // Referencias seguras para funciones internas y controladores de eventos.
    const btnAnteriorSeguro = btnAnterior;
    const btnSiguienteSeguro = btnSiguiente;
    const btnEnviarSeguro = btnEnviar;
    const nombrePasoActualSeguro = nombrePasoActual;
    const contadorPasosSeguro = contadorPasos;
    const progresoRellenoSeguro = progresoRelleno;
    const barraProgresoSeguro = barraProgreso;
    const mensajeValidacionSeguro = mensajeValidacion;
    const navegacionSegura = navegacion;

    let pasoActual = 0;

    // Mostrar una sección específica del formulario.
    function mostrarPaso(indice: number): void {
        if (indice < 0 || indice >= pasos.length) {
            return;
        }

        pasoActual = indice;

        pasos.forEach((paso, i) => {
            const activo = i === pasoActual;

            paso.classList.toggle('paso-activo', activo);
            paso.setAttribute('aria-hidden', String(!activo));
        });

        // Obtener el título de la sección actual.
        const encabezado = pasos[pasoActual].querySelector(
            '.encabezado-seccion h2'
        );

        const titulo = encabezado
            ? encabezado.textContent?.trim() ?? ''
            : `Sección ${pasoActual + 1}`;

        nombrePasoActualSeguro.textContent = titulo;

        contadorPasosSeguro.textContent =
            `Paso ${pasoActual + 1} de ${pasos.length}`;

        // Actualizar la barra de progreso.
        const porcentaje = ((pasoActual + 1) / pasos.length) * 100;

        progresoRellenoSeguro.style.width = `${porcentaje}%`;

        barraProgresoSeguro.setAttribute(
            'aria-valuemax',
            String(pasos.length)
        );

        barraProgresoSeguro.setAttribute(
            'aria-valuenow',
            String(pasoActual + 1)
        );

        // Cambiar el color según la sección activa.
        const estilosSeccion = getComputedStyle(pasos[pasoActual]);

        const colorSeccion = estilosSeccion
            .getPropertyValue('--color-seccion')
            .trim();

        navegacionSegura.style.setProperty(
            '--color-seccion',
            colorSeccion
        );

        // Controlar la visibilidad de los botones.
        btnAnteriorSeguro.hidden = pasoActual === 0;

        btnSiguienteSeguro.hidden =
            pasoActual === pasos.length - 1;

        btnEnviarSeguro.hidden =
            pasoActual !== pasos.length - 1;

        // Ocultar mensajes de validación anteriores.
        mensajeValidacionSeguro.classList.remove('visible');

        // Regresar al inicio de la sección activa.
        pasos[pasoActual].scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }

    // Validar los campos de la sección actual.
    function validarPasoActual(): boolean {
        const paso = pasos[pasoActual];

        const camposInvalidos = Array.from(
            paso.querySelectorAll<
                HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
            >('input, select, textarea')
        ).filter(campo => !campo.checkValidity());

        // Limpiar errores visuales anteriores.
        paso.querySelectorAll<HTMLElement>(
            '.campo-tarjeta.con-error'
        ).forEach(tarjeta => {
            tarjeta.classList.remove('con-error');
        });

        // Si hay campos inválidos, detener el avance.
        if (camposInvalidos.length > 0) {
            mensajeValidacionSeguro.classList.add('visible');

            const primerCampo = camposInvalidos[0];

            const tarjeta = primerCampo.closest<HTMLElement>(
                '.campo-tarjeta'
            );

            if (tarjeta) {
                tarjeta.classList.add('con-error');
            }

            primerCampo.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

            primerCampo.reportValidity();

            return false;
        }

        mensajeValidacionSeguro.classList.remove('visible');

        return true;
    }

    // BOTÓN SIGUIENTE
    btnSiguienteSeguro.addEventListener('click', () => {
        if (!validarPasoActual()) {
            return;
        }

        mostrarPaso(pasoActual + 1);
    });

    // BOTÓN ANTERIOR
    btnAnteriorSeguro.addEventListener('click', () => {
        if (pasoActual > 0) {
            mostrarPaso(pasoActual - 1);
        }
    });

    // CAMBIO 05
    // Se evita que el formulario se procese más de una vez.
    let formularioEnviado = false;

    // BOTÓN ENVIAR
    btnEnviarSeguro.addEventListener('click', () => {
        
        if (!validarPasoActual()) {
            return;
        }

        // Evitar envíos repetidos
        if (formularioEnviado) {
            return;
        }

        formularioEnviado = true;

        // Bloquear el botón después del primer clic
        btnEnviarSeguro.setAttribute('disabled', 'true');
        btnEnviarSeguro.setAttribute('aria-disabled', 'true');

        // Recopilar las respuestas de todos los campos del formulario
        const contenedor = document.getElementById(
            'formulario-entidad-contenedor'
        );

        if (!contenedor) {
            console.error('No se encontró el contenedor del formulario.');
            return;
        }
        
        // CAMBIO 03
        // Se establece la correspondencia entre los campos del formulario
        // y los encabezados de la hoja de cálculo.

        const equivalenciasColumnas: Record<string, string> = {
            anioReporte: '1. Año de reporte',
            tipoInstitucion: '2. Tipo de Institución que reporta',
            entidadFederativa: '3. Entidad Federativa',
            municipio: '4. Municipio o Demarcación Territorial',
            nombreInstitucion: '5. Nombre oficial de la institución',
            responsable: '6. Nombre de la persona responsable del reporte',
            cargoResponsable: '7. Cargo de la persona responsable del reporte',
            correoInstitucional: '8. Correo electrónico institucional',
            telefonoContacto: '9. Teléfono de contacto',
            cantidadInstituciones: '10. ¿Cuántas instituciones participaron',
            institucionesParticipantes: '11. Indique el nombre de las instituciones',
            areaResponsable: '12. ¿La institución que reporta cuenta',
            personasParticipantes: '13. ¿Cuántas personas del área',
            presupuestoEspecifico: '14. ¿La institución cuenta con presupuesto',
            instrumentosTecnicos: '15. ¿Qué instrumentos técnicos',
            nombreAccion: 'A1. Nombre de la acción.',
            tipoAccion: 'A2. Tipo de acción realizada',
            ejeEstrategico: 'A3. Eje Estratégico de la Cruzada Nacional',
            problemaEspecifico: 'A4. Problema específico que busca atender',
            evidenciaProblema: 'A5. ¿Qué evidencia se utilizó',
            justificacionPrioridad: 'A6. Explique por qué esta acción',
            gruposBeneficiados: 'A7. Grupos Prioritarios Beneficiados',
            lineaBase: 'A8. La acción cuenta con una línea base',
            problemaMedido: 'A9. Problema medido',
            valorLineaBase: 'A10. Valor de la línea base',
            fuenteInformacion: 'A11. Tipo de fuente de información utilizada',
            periodoReferencia: 'A12. Periodo o fecha de referencia',
            nombreFuente: 'A13. Nombre de la fuente de información',
            ligaInformacion: 'A14. Liga a la información',
            descripcionAccion: 'B1. Descripción concreta de la acción realizada',
            fechaInicio: 'B2. Fecha de inicio',
            fechaConclusion: 'B3. Fecha de conclusión o fecha de corte.',
            recursosPresupuestarios: 'B4. La acción utilizó recursos presupuestarios.',
            fuenteFinanciamiento: 'B4.1. Fuente de Financiamiento',
            montoTotalEjercido: 'B4.2 Monto total ejercido',
            personasBeneficiadas: 'C1. Número de personas beneficiadas directamente',
            metodoEstimacion: 'C2. Método utilizado para estimar',
            tipoAlcanceTerritorial: 'C3. Tipo de alcance territorial',
            ubicacionAccion: 'C4. Ubicación específica de la acción',
            informacionGeografica: 'C5. ¿Cuenta con información geográfica?',
            tipoInformacionGeografica: 'C6. ¿Con qué tipo de información geográfica',
            informacionGeograficaDisponible: 'C7. Comparta la información geográfica',
            resultadosObservados: 'D1. Principales resultados observados',
            evidenciaAccion: 'D2. Evidencia de la acción',
            ligaEvidenciaAccion: 'D3. Liga de evidencia de la acción',
            indicadoresGestion: 'E1. ¿La acción cuenta con indicadores',
            nombreIndicador: 'E2. Nombre del indicador principal',
            tipoIndicador: 'E3. Tipo de indicador',
            unidadMedida: 'E4. Unidad de Medida',
            valorLineaBaseIndicador: 'E5. Valor de la línea base',
            fechaLineaBaseIndicador: 'E6. Periodo o fecha de la línea base',
            metaAccion: 'E7. Meta establecida para la acción',
            valorAlcanzado: 'E8. Valor alcanzado al periodo de corte',
            fechaMedicion: 'E9. Fecha de medición o corte',
            fuenteVerificacionIndicador: 'E10. Fuente de verificación del indicador',
            periodicidadSeguimiento: 'E11. Periodicidad del seguimiento',
            areaResponsableIndicador: 'E12. Área responsable de actualizar',
            fechaSiguienteActualizacion: 'E13. Fecha prevista para la siguiente actualización.',
            limitaciones: 'F1. Durante la implementación',
            afectacionLimitacion: 'F2. Describa cómo afectó la principal limitación',
            factoresFacilitadores: 'F3. ¿Qué factores facilitaron',
            factorDeterminante: 'F4. ¿Cuál fue el factor más determinante',
            condicionesPoliticasSociales: 'F5. ¿Qué condiciones políticas',
            acompanamientoExterno: 'F6. ¿La institución recibió acompañamiento externo',
            tipoAcompanamiento: 'F7. ¿Qué tipo de acompañamiento recibió?',
            institucionesAcompanamiento: 'F8. ¿Qué instituciones brindaron',
            apoyosRequeridos: 'F9. ¿Qué apoyo requiere actualmente',
            resultadoApoyoSolicitado: 'F10. ¿Qué resultado se podría alcanzar',
            confirmacionVeracidad: '¿Confirma que la información y evidencia'
        };

        // Almacenar las respuestas recopiladas del formulario
        const respuestas: Record<string, string> = {};

        const campos = contenedor.querySelectorAll<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >('input[name], textarea[name], select[name]');

        campos.forEach(campo => {
            if (campo instanceof HTMLInputElement) {

                // En radios y casillas, recuperar únicamente los seleccionados
                if (
                    campo.type === 'radio' ||
                    campo.type === 'checkbox'
                ) {
                    if (campo.checked) {
                        respuestas[campo.name] = campo.value;
                    }

                    return;
                }
            }

            respuestas[campo.name] = campo.value.trim();
        });
        
        // CAMBIO 04
        // Se transforman las respuestas para que coincidan
        // con los encabezados de Google Sheets.

        const respuestasHoja: Record<string, string> = {};

        // Campos que incluyen una opción "Otros" con texto complementario
        const camposOtros: Record<string, string> = {
            instrumentosTecnicos: 'instrumentoOtroTexto',
            evidenciaProblema: 'evidenciaOtroTexto',
            gruposBeneficiados: 'grupoOtroTexto',
            fuenteInformacion: 'fuenteOtroTexto',
            fuenteFinanciamiento: 'financiamientoOtroTexto',
            tipoAlcanceTerritorial: 'alcanceOtroTexto',
            tipoInformacionGeografica: 'geografiaOtroTexto',
            evidenciaAccion: 'evidenciaAccionOtroTexto',
            unidadMedida: 'unidadMedidaOtroTexto',
            fuenteVerificacionIndicador: 'fuenteVerificacionOtroTexto',
            periodicidadSeguimiento: 'periodicidadOtroTexto',
            limitaciones: 'limitacionOtroTexto',
            factoresFacilitadores: 'facilitadorOtroTexto',
            condicionesPoliticasSociales: 'condicionOtroTexto',
            tipoAcompanamiento: 'acompanamientoOtroTexto',
            apoyosRequeridos: 'apoyoRequeridoOtroTexto'
        };

        // Convertir cada campo a su encabezado correspondiente
        Object.entries(equivalenciasColumnas).forEach(([campo, encabezado]) => {

            let valor = respuestas[campo] ?? '';

            const campoComplementario = camposOtros[campo];

            // Combinar "Otros" con su descripción
            if (valor === 'Otros' && campoComplementario) {
                const descripcion = respuestas[campoComplementario] ?? '';

                if (descripcion) {
                    valor = `Otros: ${descripcion}`;
                }
            }

            respuestasHoja[encabezado] = valor;
        });

        // Agregar el correo de contacto en su columna independiente
        respuestasHoja['Dirección de correo electrónico'] =
            respuestas.correoContacto ?? '';

        // CAMBIO 09
        // Se envían las respuestas a Google Apps Script.
        const URL_APPS_SCRIPT =
            'https://script.google.com/macros/s/AKfycbzsik6HV51IfrZ7rxD0226lfS6J8_Fp-J_c_C2w0-PQYL2j7CrOANGAhU95ZrCm2lgM/exec';

        mensajeValidacionSeguro.textContent = 'Enviando información...';
        mensajeValidacionSeguro.classList.add('visible');

        fetch(URL_APPS_SCRIPT, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                respuestas: respuestasHoja
            })
        })
        .then(() => {
            mensajeValidacionSeguro.textContent =
                'La solicitud de envío fue realizada.';

            mensajeValidacionSeguro.style.borderLeftColor = 'var(--verde)';
            mensajeValidacionSeguro.style.background = '#F1F7F3';
            mensajeValidacionSeguro.style.color = 'var(--verde-oscuro)';
        })
        .catch(error => {
            console.error('Error al enviar el formulario:', error);

            mensajeValidacionSeguro.textContent =
                'No se pudo completar la solicitud. Revisa tu conexión e inténtalo nuevamente.';

            mensajeValidacionSeguro.style.borderLeftColor = '#C0392B';
            mensajeValidacionSeguro.style.background = '#FDEDEC';
            mensajeValidacionSeguro.style.color = '#922B21';

            // Permitir un nuevo intento si ocurre un error de conexión
            formularioEnviado = false;
            btnEnviarSeguro.removeAttribute('disabled');
            btnEnviarSeguro.removeAttribute('aria-disabled');
        });


        mensajeValidacionSeguro.classList.add('visible');
        mensajeValidacionSeguro.style.borderLeftColor = 'var(--verde)';
        mensajeValidacionSeguro.style.background = '#F1F7F3';
        mensajeValidacionSeguro.style.color = 'var(--verde-oscuro)';
    });


    // ACTUALIZAR ERRORES AL MODIFICAR LOS CAMPOS
    pasos.forEach(paso => {
        ['input', 'change'].forEach(tipoEvento => {
            paso.addEventListener(tipoEvento, evento => {
                const objetivo = evento.target;

                if (!(objetivo instanceof Element)) {
                    return;
                }

                const tarjeta = objetivo.closest<HTMLElement>(
                    '.campo-tarjeta'
                );

                if (!tarjeta) {
                    return;
                }

                const campos = Array.from(
                    tarjeta.querySelectorAll<
                        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
                    >('input, select, textarea')
                );

                const todosValidos = campos.every(campo =>
                    campo.checkValidity()
                );

                if (todosValidos) {
                    tarjeta.classList.remove('con-error');
                }

                // Ocultar el aviso cuando toda la sección sea válida.
                const camposDelPaso = Array.from(
                    paso.querySelectorAll<
                        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
                    >('input, select, textarea')
                );

                if (camposDelPaso.every(campo => campo.checkValidity())) {
                    mensajeValidacionSeguro.classList.remove('visible');
                }
            });
        });
    });

    // INICIAR FORMULARIO EN LA PRIMERA SECCIÓN
    mostrarPaso(0);
} 