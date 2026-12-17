
import type { RegistroCNSV } from '../api';
import { normalizarEntidad } from './utils';

// Inicializar la comparación de acciones entre entidades.
export function inicializarComparacion(
    registros: RegistroCNSV[],
    selectorComparacion1: HTMLSelectElement,
    selectorComparacion2: HTMLSelectElement,
    resultadoComparacion: HTMLElement
): void {

    // Actualizar resultados de la comparación.
    function actualizarComparacion(): void {

        const entidad1 = selectorComparacion1.value;
        const entidad2 = selectorComparacion2.value;

        // Limpiar resultados anteriores.
        resultadoComparacion.replaceChildren();

        // Comprobar que ambas entidades estén seleccionadas.
        if (!entidad1 || !entidad2) {
            resultadoComparacion.textContent =
                'Selecciona dos entidades para comenzar la comparación.';
            return;
        }

        // Evitar comparar una entidad consigo misma.
        if (normalizarEntidad(entidad1) === normalizarEntidad(entidad2)) {
            resultadoComparacion.textContent =
                'Selecciona dos entidades diferentes para realizar la comparación.';
            return;
        }

        // Obtener las acciones de cada entidad.
        const accionesEntidad1 = registros.filter(registro =>
            normalizarEntidad(registro.entidad) ===
            normalizarEntidad(entidad1)
        );

        const accionesEntidad2 = registros.filter(registro =>
            normalizarEntidad(registro.entidad) ===
            normalizarEntidad(entidad2)
        );

        // Crear las dos columnas.
        const contenedor = document.createElement('div');
        contenedor.className = 'comparacion-resultados';

        function crearColumna(
            nombreEntidad: string,
            acciones: RegistroCNSV[]
        ): HTMLElement {

            const columna = document.createElement('div');
            columna.className = 'comparacion-columna';

            // Encabezado de la entidad.
            const encabezado = document.createElement('div');
            encabezado.className = 'comparacion-columna-header';

            const titulo = document.createElement('h3');
            titulo.textContent = nombreEntidad;

            const total = document.createElement('span');
            total.textContent =
                `${acciones.length} ${acciones.length === 1 ? 'acción declarada' : 'acciones declaradas'}`;

            encabezado.append(titulo, total);

            // Lista de acciones.
            const lista = document.createElement('div');
            lista.className = 'comparacion-lista-acciones';

            if (acciones.length === 0) {

                const mensaje = document.createElement('p');
                mensaje.className = 'comparacion-sin-acciones';
                mensaje.textContent =
                    'Esta entidad todavía no tiene acciones reportadas.';

                lista.appendChild(mensaje);

            } else {

                acciones.forEach(registro => {

                    const tarjeta = document.createElement('article');
                    tarjeta.className = 'comparacion-accion';

                    const nombre = document.createElement('h4');
                    nombre.textContent =
                        registro.nombreAccion || 'Acción sin nombre';

                    const tipo = document.createElement('p');
                    tipo.textContent =
                        registro.tipoAccion || 'Tipo de acción no especificado';

                    const anio = document.createElement('span');
                    anio.textContent =
                        registro.anio || 'Año no especificado';

                    tarjeta.append(nombre, tipo, anio);
                    lista.appendChild(tarjeta);
                });
            }

            columna.append(encabezado, lista);

            return columna;
        }

        contenedor.append(
            crearColumna(entidad1, accionesEntidad1),
            crearColumna(entidad2, accionesEntidad2)
        );

        resultadoComparacion.appendChild(contenedor);
    }

    // Actualizar comparación al cambiar cualquiera de las entidades.
    selectorComparacion1.addEventListener(
        'change',
        actualizarComparacion
    );

    selectorComparacion2.addEventListener(
        'change',
        actualizarComparacion
    );
}
