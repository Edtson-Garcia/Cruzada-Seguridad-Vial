
import type { RegistroCNSV } from '../api';

// Actualizar tabla de acciones.
export function actualizarTablaAcciones(
    registrosActuales: RegistroCNSV[],
    registros: RegistroCNSV[],
    tablaAcciones: HTMLElement,
    abrirFichaAccion: (
        registro: RegistroCNSV,
        indiceOriginal: number
    ) => void,
    obtenerNombreCorto: (entidad: string) => string
): void {

    // Limpiar el contenido anterior.
    tablaAcciones.replaceChildren();

    // Crear la tabla.
    const tabla = document.createElement('table');
    tabla.className = 'tabla-acciones';

    // Encabezados.
    const encabezados = [
        'Acción reportada',
        'Entidad / Año',
        'Tipo de acción',
        'Indicadores'
    ];

    const thead = document.createElement('thead');
    const filaEncabezados = document.createElement('tr');

    encabezados.forEach(encabezado => {
        const th = document.createElement('th');
        th.textContent = encabezado;
        filaEncabezados.appendChild(th);
    });

    thead.appendChild(filaEncabezados);
    tabla.appendChild(thead);

    // Cuerpo de la tabla.
    const tbody = document.createElement('tbody');

    if (registrosActuales.length === 0) {
        const fila = document.createElement('tr');
        const celda = document.createElement('td');

        celda.colSpan = 4;
        celda.textContent =
            'No se encontraron acciones con los filtros seleccionados.';

        fila.appendChild(celda);
        tbody.appendChild(fila);

    } else {

        registrosActuales.forEach(registro => {

            const indiceOriginal = registros.indexOf(registro);

            const fila = document.createElement('tr');

            // ACCIÓN REPORTADA.
            const celdaAccion = document.createElement('td');

            const codigoAccion = document.createElement('span');
            codigoAccion.className = 'codigo-accion';
            codigoAccion.textContent =
                `CNSV-${String(indiceOriginal + 1).padStart(3, '0')}`;

            const nombreAccion = document.createElement('button');

            nombreAccion.type = 'button';
            nombreAccion.className = 'nombre-accion';
            nombreAccion.textContent =
                registro.nombreAccion || 'Sin nombre';

            nombreAccion.title = 'Consultar ficha de esta acción';
            nombreAccion.style.cursor = 'pointer';

            nombreAccion.addEventListener('click', () => {
                abrirFichaAccion(registro, indiceOriginal);
            });

            celdaAccion.append(codigoAccion, nombreAccion);

            // ENTIDAD Y AÑO.
            const celdaEntidad = document.createElement('td');

            const nombreEntidad = document.createElement('span');
            nombreEntidad.className = 'nombre-entidad';
            nombreEntidad.textContent =
                registro.entidad
                    ? obtenerNombreCorto(registro.entidad)
                    : 'Sin entidad';

            const anioEntidad = document.createElement('span');
            anioEntidad.className = 'anio-entidad';
            anioEntidad.textContent =
                registro.anio || 'Sin año';

            celdaEntidad.append(nombreEntidad, anioEntidad);

            // TIPO DE ACCIÓN.
            const celdaTipo = document.createElement('td');
            celdaTipo.textContent =
                registro.tipoAccion || 'No especificado';

            // INDICADORES.
            const celdaIndicadores = document.createElement('td');

            const indicador = (registro.tieneIndicador || '')
                .trim()
                .toLowerCase();

            if (
                indicador.startsWith('sí') ||
                indicador.startsWith('si')
            ) {
                celdaIndicadores.textContent = 'Declarados';
                celdaIndicadores.className = 'indicador-declarado';

            } else if (indicador.includes('no')) {
                celdaIndicadores.textContent = 'Sin indicadores';
                celdaIndicadores.className = 'indicador-no-declarado';

            } else {
                celdaIndicadores.textContent = 'No especificado';
            }

            // Agregar las celdas a la fila.
            fila.append(
                celdaAccion,
                celdaEntidad,
                celdaTipo,
                celdaIndicadores
            );

            tbody.appendChild(fila);
        });
    }

    // Incorporar el cuerpo y mostrar la tabla.
    tabla.appendChild(tbody);
    tablaAcciones.appendChild(tabla);
}
