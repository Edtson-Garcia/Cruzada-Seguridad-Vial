
import type { RegistroCNSV } from '../api';
import { calcularIndicadores } from '../data';

// Actualizar las tarjetas principales y las tarjetas de indicadores.
export function actualizarTarjetasIndicadores(
    registros: RegistroCNSV[],
    tarjetas: {
        total: HTMLElement;
        entidades: HTMLElement;
        porcentaje: HTMLElement;
        indicadores: HTMLElement;
        evidencias: HTMLElement;
    }
): void {

    // Calcular indicadores generales de los registros visibles.
    const indicadores = calcularIndicadores(registros);

    tarjetas.total.textContent =
        indicadores.totalAcciones.toLocaleString('es-MX');

    tarjetas.entidades.textContent =
        indicadores.totalEntidades.toString();

    const porcentaje = (indicadores.totalEntidades / 32) * 100;

    tarjetas.porcentaje.textContent =
        `${porcentaje.toLocaleString('es-MX', {
            maximumFractionDigits: 1
        })}% de las 32 entidades`;

    // Contar acciones que declaran tener indicadores.
    const totalIndicadores = registros.filter(registro =>
        String(registro.tieneIndicador ?? '')
            .trim()
            .toLowerCase()
            .startsWith('sí')
    ).length;

    // Contar registros que contienen una URL de evidencia válida.
    const totalEvidencias = registros.filter(registro =>
        /^https?:\/\/\S+/i.test(
            String(registro.evidenciaUrl ?? '').trim()
        )
    ).length;

    tarjetas.indicadores.textContent =
        totalIndicadores.toLocaleString('es-MX');

    tarjetas.evidencias.textContent =
        totalEvidencias.toLocaleString('es-MX');
}
