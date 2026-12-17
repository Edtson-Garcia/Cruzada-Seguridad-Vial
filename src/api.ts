
import { CONFIG } from './config';

export interface RegistroCNSV {
    marcaTemporal: string;
    anio: string;
    nombreAccion: string;
    entidad: string;
    municipio: string;
    tipoAccion: string;
    ejeCruzada: string;
    tieneIndicador: string;
    evidenciaUrl: string;
    apoyoRequerido: string;
    limitaciones: string;
    nombreIndicador?: string;
    institucion: string;
    problema: string;
    gruposPrioritarios: string;
    descripcionAccion: string;
    fechaInicio: string;
    fechaConclusion: string;
    resultadosDeclarados: string;
    poblacionBeneficiada: string;
    metodoEstimacion: string;
    ubicacionEspecifica: string;
    recursosPresupuestarios: string;
    montoTotal: string;
    fuenteFinanciamiento: string;
    lineaBase: string; 
    unidadMedida: string;
    tipoIndicador: string;
    valorLibeaBase: string;
    metaDeclarada: string;
}

interface RespuestaCNSV {
    correcto: boolean;
    total: number;
    datos: RegistroCNSV[];
    error?: string;
}

declare global {
    interface Window {
        recibirDatosCNSV?: (respuesta: RespuestaCNSV) => void;
    }
}

export function obtenerDatos(): Promise<RegistroCNSV[]> {
    return new Promise((resolve, reject) => {
        const callback = 'recibirDatosCNSV';

        const script = document.createElement('script');

        const limpiar = () => {
            delete window.recibirDatosCNSV;
            script.remove();
        };

        const temporizador = window.setTimeout(() => {
            limpiar();
            reject(
                new Error('Tiempo de espera agotado al conectar con Google Sheets')
            );
        }, 20000);

        window.recibirDatosCNSV = (respuesta: RespuestaCNSV) => {
            window.clearTimeout(temporizador);
            limpiar();

            if (!respuesta.correcto) {
                reject(
                    new Error(respuesta.error || 'Error al obtener los datos')
                );
                return;
            }

            resolve(respuesta.datos);
        };

        script.onerror = () => {
            window.clearTimeout(temporizador);
            limpiar();

            reject(
                new Error('No se pudo cargar la información de Google Sheets')
            );
        };

        script.src =
            `${CONFIG.API_URL}?callback=${callback}&_=${Date.now()}`;

        document.body.appendChild(script);
    });
}
