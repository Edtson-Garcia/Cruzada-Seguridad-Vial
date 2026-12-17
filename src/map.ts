import L from 'leaflet';

import 'leaflet/dist/leaflet.css';

import type { RegistroCNSV } from './api';

// COLORES DEL MAPA: NIVELES DE 0 A 6

const COLORES: Record<number, string> = {
    0: '#FFFFFF',
    1: '#F3DCE5',
    2: '#E8B9CA',
    3: '#D68BA6',
    4: '#B85C7B',
    5: '#963653',
    6: '#64112F'
};

// CONFIGURACIÓN VISUAL

const COLOR_BORDE_NORMAL = '#8da69e';
const COLOR_BORDE_HOVER = '#b69a62';

// INTERFAZ DE LOS ESTADOS

interface EstadoMapa {
    nombre: string;
    capa: L.GeoJSON;
    cantidad: number;
}

// VARIABLES GLOBALES DEL MAPA

let mapa: L.Map | null = null;
let estados: EstadoMapa[] = [];
let registrosActuales: RegistroCNSV[] = [];
let entidadSeleccionada = 'Todos';

// CONTROL DEL ÚNICO ESTADO RESALTADO

let estadoResaltado: L.GeoJSON | null = null;


// ARCHIVOS GEOJSON MUNICIPALES POR ENTIDAD

const ARCHIVOS_MUNICIPIOS: Record<string, string> = {
    'aguascalientes': '01-aguascalientes-optimizado.geojson',
    'baja california': '02-baja-california-optimizado.geojson',
    'baja california sur': '03-baja-california-sur-optimizado.geojson',
    'campeche': '04-campeche-optimizado.geojson',
    'coahuila': '05-coahuila-optimizado.geojson',
    'colima': '06-colima-optimizado.geojson',
    'chiapas': '07-chiapas-optimizado.geojson',
    'chihuahua': '08-chihuahua-optimizado.geojson',
    'ciudad de mexico': '09-ciudad-de-mexico-optimizado.geojson',
    'durango': '10-durango-optimizado.geojson',
    'guanajuato': '11-guanajuato-optimizado.geojson',
    'guerrero': '12-guerrero-optimizado.geojson',
    'hidalgo': '13-hidalgo-optimizado.geojson',
    'jalisco': '14-jalisco-optimizado.geojson',
    'mexico': '15-mexico-optimizado.geojson',
    'michoacan': '16-michoacan-optimizado.geojson',
    'morelos': '17-morelos-optimizado.geojson',
    'nayarit': '18-nayarit-optimizado.geojson',
    'nuevo leon': '19-nuevo-leon-optimizado.geojson',
    'oaxaca': '20-oaxaca-optimizado.geojson',
    'puebla': '21-puebla-optimizado.geojson',
    'queretaro': '22-queretaro-optimizado.geojson',
    'quintana roo': '23-quintana-roo-optimizado.geojson',
    'san luis potosi': '24-san-luis-potosi-optimizado.geojson',
    'sinaloa': '25-sinaloa-optimizado.geojson',
    'sonora': '26-sonora-optimizado.geojson',
    'tabasco': '27-tabasco-optimizado.geojson',
    'tamaulipas': '28-tamaulipas-optimizado.geojson',
    'tlaxcala': '29-tlaxcala-optimizado.geojson',
    'veracruz': '30-veracruz-optimizado.geojson',
    'yucatan': '31-yucatan-optimizado.geojson',
    'zacatecas': '32-zacatecas-optimizado.geojson'
};

// MEMORIA CACHÉ DE LAS CAPAS MUNICIPALES

const municipiosCache = new Map<string, L.GeoJSON>();

// LÍMITES DEL TERRITORIO CONTINENTAL PARA EL ENCUADRE
const municipiosLimitesCache = new Map<string, L.LatLngBounds>();

// CALCULAR EL ÁREA DE UN ANILLO GEOJSON
function calcularAreaAnillo(anillo: number[][]): number {
    let area = 0;

    for (let i = 0; i < anillo.length - 1; i++) {
        const [x1, y1] = anillo[i];
        const [x2, y2] = anillo[i + 1];

        area += x1 * y2 - x2 * y1;
    }

    return Math.abs(area / 2);
}

// OBTENER LOS LÍMITES DE LOS POLÍGONOS PRINCIPALES
function obtenerLimitesContinentales(datos: any): L.LatLngBounds {
    const limites = L.latLngBounds([]);

    datos.features.forEach((feature: any) => {
        const geometria = feature.geometry;

        let poligonos: any[] = [];

        if (geometria.type === 'Polygon') {
            poligonos = [geometria.coordinates];
        } else if (geometria.type === 'MultiPolygon') {
            poligonos = geometria.coordinates;
        }

        let poligonoPrincipal: any = null;
        let areaMayor = 0;

        poligonos.forEach(poligono => {
            const anilloExterior = poligono[0];

            if (!anilloExterior || anilloExterior.length < 4) return;

            const area = calcularAreaAnillo(anilloExterior);

            if (area > areaMayor) {
                areaMayor = area;
                poligonoPrincipal = poligono;
            }
        });

        if (!poligonoPrincipal) return;

        poligonoPrincipal[0].forEach(([lng, lat]: number[]) => {
            limites.extend([lat, lng]);
        });
    });

    return limites;
}

// CONTROL DE SOLICITUDES PARA EVITAR CARGAS DESACTUALIZADAS

let solicitudMunicipios = 0;

// CAPA MUNICIPAL QUE SE ENCUENTRA ACTUALMENTE EN EL MAPA

let capaMunicipalActiva: L.GeoJSON | null = null;


// NORMALIZAR NOMBRES

function normalizarNombre(nombre: string): string {

    const resultado = String(nombre ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

    const equivalencias: Record<string, string> = {
        'coahuila de zaragoza': 'coahuila',
        'veracruz de ignacio de la llave': 'veracruz',
        'michoacan de ocampo': 'michoacan'
    };

    return equivalencias[resultado] || resultado;
}

// OBTENER NOMBRE CORTO DE LA ENTIDAD

export function obtenerNombreCorto(nombre: string): string {

    const nombreNormalizado = normalizarNombre(nombre);

    if (nombreNormalizado === 'coahuila') {
        return 'Coahuila';
    }

    if (nombreNormalizado === 'veracruz') {
        return 'Veracruz';
    }

    return nombre;
}

// CONTAR REGISTROS POR ENTIDAD

function contarRegistros(): Map<string, number> {

    const cantidades = new Map<string, number>();
    registrosActuales.forEach(registro => {

        const entidad = normalizarNombre(registro.entidad);

        if (!entidad) return;

        cantidades.set(
            entidad,
            (cantidades.get(entidad) || 0) + 1
        );
    });

    return cantidades;
}


// CARGAR MUNICIPIOS DE UNA ENTIDAD

async function cargarMunicipios(nombreEntidad: string): Promise<L.GeoJSON | null> {

    const nombreNormalizado = normalizarNombre(nombreEntidad);

    const archivo = ARCHIVOS_MUNICIPIOS[nombreNormalizado];

    if (!archivo) {
        console.error('No se encontró el archivo municipal de:', nombreEntidad);
        return null;
    }

    // REUTILIZAR CAPA SI YA FUE CARGADA

    if (municipiosCache.has(nombreNormalizado)) {
        return municipiosCache.get(nombreNormalizado)!;
    }

    try {

        const respuesta = await fetch(
            `/data/municipios/${archivo}`
        );

        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        if (
            datos.type !== 'FeatureCollection' ||
            !Array.isArray(datos.features) ||
            datos.features.length === 0
        ) {
            throw new Error('El archivo municipal no contiene geometrías válidas.');
        }

        // CALCULAR LÍMITES SIN INCLUIR ISLAS ALEJADAS
        const limitesContinentales = obtenerLimitesContinentales(datos);

        if (limitesContinentales.isValid()) {
            municipiosLimitesCache.set(
                nombreNormalizado,
                limitesContinentales
            );
        }

        // CREAR CAPA MUNICIPAL

        const capaMunicipal = L.geoJSON(datos, {

            style: {
                color: COLOR_BORDE_NORMAL,
                weight: 0.8,
                opacity: 1,
                fillColor: '#FFFFFF',
                fillOpacity: 0
            }

        });

        // GUARDAR EN MEMORIA

        municipiosCache.set(
            nombreNormalizado,
            capaMunicipal
        );

        return capaMunicipal;

    } catch (error) {

        console.error(
            `Error al cargar municipios de ${nombreEntidad}:`,
            error
        );

        return null;
    }
}

/* RETROILUMINACION DE LOS MUNICIPIOS */

function resaltarMunicipiosAccion(
    municipioTexto: string,
    entidadTexto: string
): void {
    if (!capaMunicipalActiva) return;

    const normalizar = (texto: string): string =>
        normalizarNombre(texto)
            .replace(/[.,]/g, '')
            .trim();

    const municipioNormalizado = normalizar(municipioTexto);
    const entidadNormalizada = normalizar(entidadTexto);

    // Valores que representan cobertura de toda la entidad.
    const coberturaEstatal = [
        'estatal',
        'todos',
        'todo el estado',
        'gobierno del estado de veracruz',
        'gobierno del estado',
        'cdmx',
        'ciudad de mexico'
    ];

    const esCoberturaEstatal =
        coberturaEstatal.includes(municipioNormalizado) ||
        municipioNormalizado === entidadNormalizada;

    // NA o campos vacíos no deben iluminar municipios.
    if (!municipioNormalizado || municipioNormalizado === 'na') {
        return;
    }

    // Identificar los municipios mencionados.
    let municipiosObjetivo: string[] = [];

    if (!esCoberturaEstatal) {
        let texto = municipioNormalizado;

        // Si se menciona una zona metropolitana,
        // por ahora tomaremos únicamente el municipio principal.
        texto = texto.replace(
            /^zona metropolitana de\s+/,
            ''
        );

        // Equivalencias de nombres de zonas metropolitanas.
        if (texto === 'pachuca') {
            municipiosObjetivo = [
                'pachuca de soto',
                'mineral de la reforma',
                'mineral del monte',
                'san agustin tlaxiaca',
                'epazoyucan',
                'zapotlan de juarez',
                'zempoala'
            ];
        }

        // Quitar el nombre de la entidad cuando aparece al final.
        texto = texto.replace(
            new RegExp(`,?\\s*${entidadNormalizada}$`),
            ''
        );

        if (municipiosObjetivo.length === 0) {
            municipiosObjetivo = texto
                .split(/,|\s+y\s+/)
                .map(nombre => nombre.trim())
                .filter(Boolean);
        }
    }

    capaMunicipalActiva.eachLayer((capa: any) => {
        if (!capa.feature || !capa.setStyle) return;

        const nombreMunicipio = normalizar(
            capa.feature.properties?.nomgeo ?? ''
        );

        const debeResaltar =
            esCoberturaEstatal ||
            municipiosObjetivo.includes(nombreMunicipio);

        capa.setStyle({
            color: debeResaltar ? '#B58A45' : COLOR_BORDE_NORMAL,
            weight: debeResaltar ? 2.5 : 0.8,
            opacity: 1,
            fillColor: debeResaltar ? '#D2A45D' : '#FFFFFF',
            fillOpacity: debeResaltar ? 0.55 : 0
        });
    });
}

function restaurarEstiloMunicipios(): void {
    if (!capaMunicipalActiva) return;

    capaMunicipalActiva.setStyle({
        color: COLOR_BORDE_NORMAL,
        weight: 0.8,
        opacity: 1,
        fillColor: '#FFFFFF',
        fillOpacity: 0
    });
}

/* ACTUALIZAR PANEL DE INFORMACIÓN DE LA ENTIDAD */

function actualizarPanelInformacion(): void {
    const panel = document.querySelector<HTMLElement>('#map-info-panel');

    if (!panel) return;

    // Obtener las acciones de la entidad seleccionada
    const seleccion = normalizarNombre(entidadSeleccionada);

    const acciones = registrosActuales.filter(registro =>
        normalizarNombre(registro.entidad) === seleccion &&
        String(registro.nombreAccion ?? '').trim() !== ''
    );

    // Limpiar contenido anterior
    panel.innerHTML = '';

    // Título del panel
    const titulo = document.createElement('h3');
    titulo.textContent = `Acciones registradas en ${obtenerNombreCorto(entidadSeleccionada)}`;
    panel.appendChild(titulo);

    // Contador de acciones
    const contador = document.createElement('p');
    contador.textContent = `${acciones.length} acciones registradas`;
    panel.appendChild(contador);

    // Si no hay acciones disponibles
    if (acciones.length === 0) {
        const mensaje = document.createElement('p');
        mensaje.textContent = 'No hay acciones registradas para esta entidad.';
        panel.appendChild(mensaje);
        return;
    }

    // Crear lista de acciones
    const lista = document.createElement('ul');

    acciones.forEach(registro => {
        const elemento = document.createElement('li');

        elemento.textContent = String(registro.nombreAccion ?? '').trim();
        elemento.classList.add('accion-municipio-hover');

        elemento.addEventListener('mouseenter', () => {
            resaltarMunicipiosAccion(
                registro.municipio ?? '',
                registro.entidad ?? ''
            );
        });

        elemento.addEventListener('click', () => {
            window.dispatchEvent(new CustomEvent('abrir-ficha-accion', {
                detail: { registro }
            }));
        });

        elemento.addEventListener('mouseleave', () => {
            restaurarEstiloMunicipios();
        });

        lista.appendChild(elemento);
    });

    panel.appendChild(lista);
}

// OBTENER COLOR SEGÚN CANTIDAD

function obtenerColor(cantidad: number): string {

    const nivel = Math.min(cantidad, 6);

    return COLORES[nivel];

}

// ACTUALIZAR COLORES Y VISIBILIDAD

function aplicarCambiosMapa(): void {
    if (!mapa || estados.length === 0) return;

    const cantidades = contarRegistros();
    const seleccion = normalizarNombre(entidadSeleccionada);

    const mostrarTodos =
        entidadSeleccionada === 'Todos' ||
        entidadSeleccionada === '';

    // CAMBIAR EL FONDO SEGÚN EL TIPO DE MAPA
    const contenedorMapa =
        document.querySelector<HTMLElement>('#map');

    if (contenedorMapa) {
        contenedorMapa.classList.toggle(
            'mapa-municipal-activo',
            !mostrarTodos
        );
    }

    // IDENTIFICAR CAMBIOS DE SELECCIÓN
    const numeroSolicitud = ++solicitudMunicipios;

    // MOSTRAR U OCULTAR LAS INSTRUCCIONES DEL MAPA
    const instruccionesMapa =
        document.querySelector<HTMLElement>('#map-instructions');

    if (instruccionesMapa) {
        instruccionesMapa.style.display = mostrarTodos ? '' : 'none';
    }

    // CONTROLAR LA DIVISIÓN DEL CONTENEDOR DEL MAPA
    const contenedorDividido =
        document.querySelector<HTMLElement>('#map-split-layout');

    const panelInformacion =
        document.querySelector<HTMLElement>('#map-info-panel');

    if (contenedorDividido && panelInformacion) {
        if (mostrarTodos) {
            // MOSTRAR MAPA COMPLETO
            contenedorDividido.classList.remove('is-split');
            panelInformacion.hidden = true;
        } else {
            // DIVIDIR EL CONTENEDOR EN DOS COLUMNAS
            contenedorDividido.classList.add('is-split');
            panelInformacion.hidden = false;
        }
    }

    actualizarPanelInformacion();

    const estadosVisibles: EstadoMapa[] = [];

    estados.forEach(estado => {
        const nombreNormalizado = normalizarNombre(estado.nombre);

        estado.cantidad =
            cantidades.get(nombreNormalizado) || 0;

        const visible =
            mostrarTodos || nombreNormalizado === seleccion;

        if (visible) {
            estado.capa.setStyle({
                color: COLOR_BORDE_NORMAL,
                weight: 1.1,
                opacity: 1,
                fillColor: mostrarTodos
                    ? obtenerColor(estado.cantidad)
                    : '#FFFFFF',
                fillOpacity: 1
            });

            if (!mapa!.hasLayer(estado.capa)) {
                estado.capa.addTo(mapa!);
            }

            estadosVisibles.push(estado);
        } else {
            if (mapa!.hasLayer(estado.capa)) {
                mapa!.removeLayer(estado.capa);
            }
        }
    });


    // RETIRAR LA CAPA MUNICIPAL ANTERIOR

    if (capaMunicipalActiva && mapa && mapa.hasLayer(capaMunicipalActiva)) {
        mapa.removeLayer(capaMunicipalActiva);
    }

    capaMunicipalActiva = null;

    // SI SE SELECCIONÓ UNA ENTIDAD, CARGAR SUS MUNICIPIOS

    if (!mostrarTodos) {

        void (async () => {

            const capaMunicipal = await cargarMunicipios(entidadSeleccionada);

            // COMPROBAR QUE LA SOLICITUD SIGA SIENDO LA ACTUAL

            if (
                !capaMunicipal ||
                numeroSolicitud !== solicitudMunicipios ||
                !mapa
            ) {
                return;
            }

            // MOSTRAR DIVISIONES MUNICIPALES

            capaMunicipalActiva = capaMunicipal;
            capaMunicipal.addTo(mapa);

            // AJUSTAR EL MAPA AL TAMAÑO DEL CONTENEDOR 

            setTimeout(() => {
                requestAnimationFrame(() => {

                    if (!mapa || numeroSolicitud !== solicitudMunicipios) {
                        return;
                    }

                    mapa.invalidateSize({ pan: false });

                    console.log('DIMENSIONES DEL MAPA:', {
                        leaflet: mapa.getSize(),
                        contenedor: mapa.getContainer().getBoundingClientRect(),
                        anchoReal: mapa.getContainer().clientWidth,
                        altoReal: mapa.getContainer().clientHeight
                    });

                    mapa.setMaxBounds(undefined);

                    const limitesMunicipales =
                        municipiosLimitesCache.get(normalizarNombre(entidadSeleccionada))
                        ?? capaMunicipal.getBounds();

                    console.log('SONORA - LÍMITES:', {
                        norte: limitesMunicipales.getNorth(),
                        sur: limitesMunicipales.getSouth(),
                        este: limitesMunicipales.getEast(),
                        oeste: limitesMunicipales.getWest()
                    });

                    console.log('SONORA - CENTRO:', limitesMunicipales.getCenter());

                    console.log('SONORA - ZOOM:', mapa.getBoundsZoom(
                        limitesMunicipales,
                        false,
                        L.point(25, 25)
                    ));

                    if (!limitesMunicipales.isValid()) {
                        return;
                    }

                    const zoomBase = mapa.getBoundsZoom(
                        limitesMunicipales,
                        false,
                        L.point(25, 25)
                    );

                    const zoomAjustado = Math.min(zoomBase, 10);

                    mapa.options.zoomSnap = 0.1;

                    mapa.setView(
                        limitesMunicipales.getCenter(),
                        zoomAjustado,
                        {
                            animate: true,
                            duration: 0.5
                        }
                    );

                    setTimeout(() => {
                        if (!mapa || numeroSolicitud !== solicitudMunicipios) {
                            return;
                        }

                        console.log('SONORA - POSICIÓN DESPUÉS DE SETVIEW:', {
                            centro: mapa.getCenter(),
                            zoom: mapa.getZoom(),
                            limitesVisibles: mapa.getBounds()
                        });
                    }, 800);
                });

            }, 500);

        })();

        // EVITAR QUE SE EJECUTE EL ENCUADRE DEL MAPA NACIONAL

        return;
    }


    // ESPERAR A QUE EL NAVEGADOR TERMINE DE CAMBIAR EL ANCHO
    // ANTES DE RECALCULAR EL TAMAÑO Y EL ENCUADRE DE LEAFLET
    requestAnimationFrame(() => {

        requestAnimationFrame(() => {
            if (!mapa) return;

            // ACTUALIZAR LAS DIMENSIONES REALES DEL MAPA
            mapa.invalidateSize({ pan: false });

            // AJUSTAR LOS LÍMITES SEGÚN LA SELECCIÓN
            if (mostrarTodos) {

                // RESTAURAR EL COMPORTAMIENTO ORIGINAL DEL ZOOM
                mapa.options.zoomSnap = 1;

                // OBTENER LOS LÍMITES DE TODO MÉXICO
                const grupoCompleto = L.featureGroup(
                    estados.map(estado => estado.capa)
                );

                const limitesMexico = grupoCompleto.getBounds();

                // LIBERAR TEMPORALMENTE LOS LÍMITES ANTERIORES
                mapa.setMaxBounds(undefined);

                // RESTAURAR EL ENCUADRE NACIONAL
                mapa.fitBounds(limitesMexico, {
                    padding: [15, 15],
                    maxZoom: 5,
                    animate: false
                });

                // VOLVER A LIMITAR EL MAPA A MÉXICO
                mapa.setMaxBounds(
                    limitesMexico.pad(0.08)
                );

            } else {

                // PERMITIR CENTRAR LIBREMENTE LA ENTIDAD SELECCIONADA
                mapa.setMaxBounds(undefined);

            }

            if (estadosVisibles.length === 0) return;

            if (estadosVisibles.length === 0) return;

            const grupo = L.featureGroup(
                estadosVisibles.map(estado => estado.capa)
            );

            // AJUSTAR EL TERRITORIO VISIBLE CON ANIMACIÓN
            mapa.fitBounds(grupo.getBounds(), {
                padding: mostrarTodos ? [15, 15] : [25, 25],
                maxZoom: mostrarTodos ? 5 : 7,
                animate: !mostrarTodos,
                duration: 5
            });
            // CENTRAR VISUALMENTE LA ENTIDAD EN LA COLUMNA DEL MAPA
            if (!mostrarTodos) {

                const centroEstado = mapa.latLngToContainerPoint(
                    grupo.getBounds().getCenter()
                );

                const centroContenedor = mapa.getSize().divideBy(2);

                const desplazamientoX =
                    centroEstado.x - centroContenedor.x;

                const desplazamientoY =
                    centroEstado.y - centroContenedor.y;

                mapa.panBy(
                    [desplazamientoX, desplazamientoY],
                    { animate: false }
                );
            }
        });
    });
}


// ACTUALIZAR MAPA DESDE DASHBOARD.TS

export function actualizarMapa(
    registros: RegistroCNSV[],
    entidad: string
): void {

    registrosActuales = registros;
    entidadSeleccionada = entidad;

    aplicarCambiosMapa();
}

// INICIAR MAPA

export async function inicializarMapa(): Promise<void> {

    const contenedor =
        document.querySelector<HTMLElement>('#map');

    const filtroEntidad =
        document.querySelector<HTMLSelectElement>('#filter-entity');

    const tooltipEstado =
        document.querySelector<HTMLElement>('#estado-tooltip');

    const instruccionesMapa =
        document.querySelector<HTMLElement>('#map-instructions');

    if (!contenedor) {
        console.error('No se encontró el contenedor del mapa.');
        return;
    }

    try {

        mapa = L.map(contenedor, {
            zoomControl: false,
            scrollWheelZoom: false,
            doubleClickZoom: false,
            touchZoom: false,
            boxZoom: false,
            dragging: false,
            keyboard: false,
            preferCanvas: false
        });

        // CARGAR ARCHIVO GEOJSON

        const respuesta = await fetch(
            '/data/mexico-optimizado.geojson'
        );

        if (!respuesta.ok) {
            throw new Error(
                `Error al cargar GeoJSON: ${respuesta.status} ${respuesta.statusText}`
            );
        }

        const datos = await respuesta.json();

        // CREAR UNA CAPA INDEPENDIENTE PARA CADA ESTADO

        datos.features.forEach((feature: any) => {

            const nombre = feature.properties?.nom_agee;

            if (!nombre) {
                console.warn(
                    'Estado sin nombre en GeoJSON:',
                    feature
                );

                return;
            }

            // CREAR POLÍGONO DEL ESTADO

            const capa = L.geoJSON(feature, {
                style: {
                    color: COLOR_BORDE_NORMAL,
                    weight: 1.1,
                    opacity: 1,
                    fillColor: '#FFFFFF',
                    fillOpacity: 1
                }
            });

            // TEMPORIZADOR PARA MOSTRAR EL NOMBRE

            let temporizadorNombre: ReturnType<typeof setTimeout> | undefined;

            // AL PASAR EL MOUSE SOBRE EL ESTADO

            capa.on('mouseover', (event: L.LeafletMouseEvent) => {

                // NO ACTIVAR EL HOVER NACIONAL SI HAY UNA ENTIDAD SELECCIONADA
                if (
                    entidadSeleccionada !== 'Todos' &&
                    entidadSeleccionada !== ''
                ) {
                    return;
                }

                // RESTAURAR EL ESTADO ANTERIORMENTE RESALTADO

                if (estadoResaltado && estadoResaltado !== capa) {

                    const estadoAnterior = estados.find(
                        estado => estado.capa === estadoResaltado
                    );

                    estadoResaltado.eachLayer(layer => {
                        if (layer instanceof L.Path) {
                            layer.getElement()?.classList.remove('estado-elevado');
                        }
                    });

                    if (estadoAnterior) {
                        estadoResaltado.setStyle({
                            color: COLOR_BORDE_NORMAL,
                            weight: 1.1,
                            opacity: 1,
                            fillColor: obtenerColor(estadoAnterior.cantidad),
                            fillOpacity: 1
                        });
                    }
                }

                // REGISTRAR EL NUEVO ESTADO RESALTADO

                estadoResaltado = capa;

                // ELEVAR ÚNICAMENTE EL ESTADO SELECCIONADO
                capa.eachLayer((layer) => {
                    if (layer instanceof L.Path) {
                        layer.getElement()?.classList.remove('estado-elevado');
                        layer.getElement()?.classList.add('estado-elevado');
                    }
                });

                // RESALTAR EL BORDE INMEDIATAMENTE
                capa.setStyle({
                    color: COLOR_BORDE_HOVER,
                    weight: 2.5
                });

                capa.bringToFront();

                // MOSTRAR NOMBRE Y REGISTROS INMEDIATAMENTE
                const cantidadActual =
                    contarRegistros().get(
                        normalizarNombre(nombre)
                    ) || 0;

                if (instruccionesMapa) {
                    instruccionesMapa.textContent =
                        `${obtenerNombreCorto(nombre)} · ${cantidadActual} acciones registradas`;
                }

                // CANCELAR TEMPORIZADOR ANTERIOR
                window.clearTimeout(temporizadorNombre);

                // OCULTAR NOMBRE ANTERIOR
                if (tooltipEstado) {
                    tooltipEstado.style.display = 'none';
                }

                // GUARDAR POSICIÓN DEL CURSOR
                const posicion = event.latlng;

                // ESPERAR UN SEGUNDO
                temporizadorNombre = window.setTimeout(() => {

                    // COMPROBAR QUE SIGAMOS EN LA VISTA NACIONAL

                    if (
                        entidadSeleccionada !== 'Todos' &&
                        entidadSeleccionada !== ''
                    ) {
                        return;
                    }

                    if (!tooltipEstado || !mapa) return;

                    const punto = mapa.latLngToContainerPoint(posicion);

                    const cantidad =
                        contarRegistros().get(
                            normalizarNombre(nombre)
                        ) || 0;

                    tooltipEstado.textContent =
                        `${obtenerNombreCorto(nombre)}: ${cantidad} acciones registradas`;

                    // COLOCAR EL RECUADRO A LA DERECHA DEL CURSOR
                    tooltipEstado.style.left = `${punto.x + 15}px`;
                    tooltipEstado.style.top = `${punto.y - 12}px`;

                    tooltipEstado.style.display = 'block';

                }, 1000);
            });

            // DESACTIVAR EFECTOS DE HOVER CUANDO HAY UNA ENTIDAD SELECCIONADA

            if (
                entidadSeleccionada !== 'Todos' &&
                entidadSeleccionada !== ''
            ) {
                return;
            }

            // AL SALIR EL MOUSE DEL ESTADO

            capa.on('mouseout', () => {

                // NO RESTAURAR ESTILOS NACIONALES SI HAY UNA ENTIDAD SELECCIONADA
                if (
                    entidadSeleccionada !== 'Todos' &&
                    entidadSeleccionada !== ''
                ) {
                    return;
                }

                // RESTAURAR LA POSICIÓN ORIGINAL DEL ESTADO
                capa.eachLayer((layer) => {
                    if (layer instanceof L.Path) {
                        layer.getElement()?.classList.remove('estado-elevado');
                    }
                });

                // CANCELAR TEMPORIZADOR

                window.clearTimeout(temporizadorNombre);



                // OCULTAR NOMBRE

                if (tooltipEstado) {
                    tooltipEstado.style.display = 'none';
                }



                // RESTAURAR INSTRUCCIONES DEL MAPA

                if (instruccionesMapa) {
                    instruccionesMapa.textContent =
                        'Pasa el cursor o selecciona una entidad';
                }



                // RESTAURAR BORDE ORIGINAL

                const cantidad =
                    contarRegistros().get(
                        normalizarNombre(nombre)
                    ) || 0;

                capa.setStyle({
                    color: COLOR_BORDE_NORMAL,
                    weight: 1.1,
                    opacity: 1,
                    fillColor: obtenerColor(cantidad),
                    fillOpacity: 1
                });
            });

            // GUARDAR ESTADO

            estados.push({
                nombre,
                capa,
                cantidad: 0
            });

            // SELECCIONAR ESTADO AL HACER CLIC

            capa.on('click', () => {

                if (!filtroEntidad) return;

                // BUSCAR LA ENTIDAD CORRESPONDIENTE EN EL SELECTOR

                const opcion = Array.from(filtroEntidad.options).find(
                    opcion =>
                        normalizarNombre(opcion.value) ===
                        normalizarNombre(nombre)
                );

                if (!opcion) return;

                // ACTUALIZAR EL FILTRO

                filtroEntidad.value = opcion.value;

                // EJECUTAR LA ACTUALIZACIÓN DEL DASHBOARD

                filtroEntidad.dispatchEvent(
                    new Event('change', { bubbles: true })
                );
            });
        });

        if (estados.length === 0) {
            throw new Error(
                'No se encontraron estados en el GeoJSON.'
            );
        }

        // MOSTRAR TODOS LOS ESTADOS INICIALMENTE

        const grupoCompleto = L.featureGroup(
            estados.map(estado => estado.capa)
        );

        const bounds = grupoCompleto.getBounds();

        if (!bounds.isValid()) {
            throw new Error(
                'El GeoJSON no contiene geometrías válidas.'
            );
        }

        mapa.fitBounds(bounds, {
            padding: [15, 15]
        });

        mapa.setMaxBounds(bounds.pad(0.08));

        // APLICAR DATOS RECIBIDOS

        aplicarCambiosMapa();

        // AJUSTAR TAMAÑO

        setTimeout(() => {
            mapa?.invalidateSize();
        }, 100);

    } catch (error) {

        console.error(
            'Error al cargar el mapa:',
            error
        );

        mapa?.remove();
        mapa = null;

        contenedor.innerHTML = `
            <div class="map-error">
                No se pudo cargar el mapa de México.
                Revisa el archivo GeoJSON y la consola.
            </div>
        `;
    }

}
