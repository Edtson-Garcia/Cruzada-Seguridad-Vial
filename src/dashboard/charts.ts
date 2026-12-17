
import type { RegistroCNSV } from '../api';
import {
    calcularApoyos,
    calcularLimitaciones,
    normalizarEje
} from '../data';
import { obtenerNombreEje } from './utils';

// Actualizar gráfica de tipos de acción.
export function actualizarGraficaTiposAccion(
    registrosActuales: RegistroCNSV[],
    graficaTiposAccion: HTMLElement
): void {

    const conteo = new Map<string, number>();

    registrosActuales.forEach(registro => {
        const tipo = String(registro.tipoAccion ?? '').trim();

        if (!tipo) return;

        conteo.set(tipo, (conteo.get(tipo) || 0) + 1);
    });

    const tiposOrdenados = Array.from(conteo.entries())
        .map(([nombre, total]) => ({ nombre, total }))
        .sort((a, b) => {
            if (b.total !== a.total) {
                return b.total - a.total;
            }

            return a.nombre.localeCompare(b.nombre, 'es');
        });

    if (tiposOrdenados.length === 0) {
        const mensaje = document.createElement('p');

        mensaje.className = 'territorial-empty-state';
        mensaje.textContent = 'Sin registros para esta selección.';

        graficaTiposAccion.replaceChildren(mensaje);
        return;
    }

    const maximoRegistros = Math.max(
        ...tiposOrdenados.map(tipo => tipo.total)
    );

    const lista = document.createElement('div');
    lista.className = 'territorial-ranking';

    tiposOrdenados.forEach(tipo => {
        const elemento = document.createElement('div');
        elemento.className = 'territorial-ranking-item';

        const encabezado = document.createElement('div');
        encabezado.className = 'territorial-ranking-header';

        const nombre = document.createElement('span');
        nombre.className = 'territorial-ranking-name';
        nombre.textContent = tipo.nombre;

        const total = document.createElement('strong');
        total.className = 'territorial-ranking-count';
        total.textContent = String(tipo.total);

        encabezado.append(nombre, total);

        const barraFondo = document.createElement('div');
        barraFondo.className = 'territorial-ranking-bar';

        const barraProgreso = document.createElement('div');
        barraProgreso.className = 'territorial-ranking-fill';

        barraProgreso.style.width =
            `${(tipo.total / maximoRegistros) * 100}%`;

        barraFondo.appendChild(barraProgreso);

        elemento.append(encabezado, barraFondo);
        lista.appendChild(elemento);
    });

    graficaTiposAccion.replaceChildren(lista);
}

// Actualizar gráfica de ejes de la Cruzada.
export function actualizarGraficaEjesCruzada(
    registrosActuales: RegistroCNSV[],
    graficaEjesCruzada: HTMLElement
): void {

    const conteo = new Map<string, number>();

    registrosActuales.forEach(registro => {
        const ejeOriginal = String(registro.ejeCruzada ?? '').trim();

        if (!ejeOriginal) return;

        const clave = normalizarEje(ejeOriginal);

        if (!clave) return;

        conteo.set(clave, (conteo.get(clave) || 0) + 1);
    });

    const ejesOrdenados = Array.from(conteo.entries())
        .map(([nombre, total]) => ({
            nombre: obtenerNombreEje(nombre),
            total
        }))
        .sort((a, b) => {
            if (b.total !== a.total) {
                return b.total - a.total;
            }

            return a.nombre.localeCompare(b.nombre, 'es');
        });

    if (ejesOrdenados.length === 0) {
        const mensaje = document.createElement('p');

        mensaje.className = 'territorial-empty-state';
        mensaje.textContent = 'Sin registros para esta selección.';

        graficaEjesCruzada.replaceChildren(mensaje);
        return;
    }

    const maximoRegistros = Math.max(
        ...ejesOrdenados.map(eje => eje.total)
    );

    const lista = document.createElement('div');
    lista.className = 'territorial-ranking';

    ejesOrdenados.forEach(eje => {
        const elemento = document.createElement('div');
        elemento.className = 'territorial-ranking-item';

        const encabezado = document.createElement('div');
        encabezado.className = 'territorial-ranking-header';

        const nombre = document.createElement('span');
        nombre.className = 'territorial-ranking-name';
        nombre.textContent = eje.nombre;

        const total = document.createElement('strong');
        total.className = 'territorial-ranking-count';
        total.textContent = String(eje.total);

        encabezado.append(nombre, total);

        const barraFondo = document.createElement('div');
        barraFondo.className = 'territorial-ranking-bar';

        const barraProgreso = document.createElement('div');
        barraProgreso.className = 'territorial-ranking-fill';

        barraProgreso.style.width =
            `${(eje.total / maximoRegistros) * 100}%`;

        barraFondo.appendChild(barraProgreso);

        elemento.append(encabezado, barraFondo);
        lista.appendChild(elemento);
    });

    graficaEjesCruzada.replaceChildren(lista);
}

// Función reutilizable para gráficas de ranking.
export function renderizarGraficaRanking(
    contenedor: HTMLElement,
    elementos: { nombre: string; cantidad: number }[],
    mensajeVacio: string
): void {

    if (elementos.length === 0) {
        const mensaje = document.createElement('p');

        mensaje.className = 'territorial-empty-state';
        mensaje.textContent = mensajeVacio;

        contenedor.replaceChildren(mensaje);
        return;
    }

    const maximoRegistros = Math.max(
        ...elementos.map(elemento => elemento.cantidad)
    );

    const lista = document.createElement('div');
    lista.className = 'territorial-ranking';

    elementos.forEach(elemento => {
        const item = document.createElement('div');
        item.className = 'territorial-ranking-item';

        const encabezado = document.createElement('div');
        encabezado.className = 'territorial-ranking-header';

        const nombre = document.createElement('span');
        nombre.className = 'territorial-ranking-name';
        nombre.textContent = elemento.nombre;

        const total = document.createElement('strong');
        total.className = 'territorial-ranking-count';
        total.textContent = String(elemento.cantidad);

        encabezado.append(nombre, total);

        const barraFondo = document.createElement('div');
        barraFondo.className = 'territorial-ranking-bar';

        const barraProgreso = document.createElement('div');
        barraProgreso.className = 'territorial-ranking-fill';

        barraProgreso.style.width =
            `${(elemento.cantidad / maximoRegistros) * 100}%`;

        barraFondo.appendChild(barraProgreso);

        item.append(encabezado, barraFondo);
        lista.appendChild(item);
    });

    contenedor.replaceChildren(lista);
}

// Actualizar gráfica de apoyos requeridos.
export function actualizarGraficaApoyos(
    registrosActuales: RegistroCNSV[],
    contenedor: HTMLElement
): void {

    const apoyosOrdenados = calcularApoyos(registrosActuales);

    renderizarGraficaRanking(
        contenedor,
        apoyosOrdenados,
        'Sin información de apoyos para esta selección.'
    );
}

// Actualizar gráfica de limitaciones encontradas.
export function actualizarGraficaLimitaciones(
    registrosActuales: RegistroCNSV[],
    graficaLimitaciones: HTMLElement
): void {

    const limitacionesOrdenadas =
        calcularLimitaciones(registrosActuales);

    renderizarGraficaRanking(
        graficaLimitaciones,
        limitacionesOrdenadas,
        'Sin información de limitaciones para esta selección.'
    );
}
