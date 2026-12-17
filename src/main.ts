import './style.css'
import { iniciarDashboard } from './dashboard';
import { inicializarMapa } from './map';
import { inicializarNavegacion } from './navigation';
import { inicializarAnimaciones } from './animations';
// FORMULARIO DE REGISTRO DE ENTIDADES
import formularioEntidadHTML from './views/formulario-entidad.html?raw';
import { inicializarFormularioEntidad } from './formulario-entidad';
// FORMULARIO DE REGISTRO DE EMPRESAS
import formularioEmpresaHTML from './views/formulario-empresa.html?raw';
// VISTA PANORAMA NACIONAL
import panoramaHTML from './views/panorama.html?raw';
// VISTA NECESIDADES DE APOYO
import apoyosHTML from './views/apoyos.html?raw';
// VISTA ACCIONES Y RESULTADOS
import accionesHTML from './views/acciones.html?raw';
// VISTA COMPARACIÓN ENTRE ENTIDADES
import comparacionHTML from './views/comparacion.html?raw';
// VISTA COLABORACIÓN
import colaborarHTML from './views/colaborar.html?raw';
// MODAL DE DETALLE DE ACCIÓN
import modalAccionHTML from './views/modal-accion.html?raw';


document.querySelector<HTMLDivElement>('#app')!.innerHTML = `

    <header class="institutional-banner" id="institutional-banner">
        <img src="/image/CNSV.png" alt="Cruzada Nacional por la Seguridad Vial">
    </header>
    <div class="dashboard">

        <aside class="sidebar">
            <div class="brand">
                <img
                    src="/public/image/CNSV1.png"
                    alt="Identidad de la Cruzada Nacional"
                    class="brand-image"
                >
            </div>

            <nav class="navigation">
                <a class="nav-item active" href="#panorama">▣ Panorama nacional</a>
                <a class="nav-item" href="#acciones">☷ Acciones y resultados</a>
                <a class="nav-item" href="#apoyos">◎ Necesidades de apoyo</a>
                <a class="nav-item" href="#comparacion">⇄ Comparación entre entidades</a>
                <a class="nav-item" href="#colaborar">
                    ＋ ¿Te gustaría colaborar?
                </a>
            </nav>
        </aside>

        <main class="main-content">

            <header class="topbar">
                <span>CRUZADA NACIONAL POR LA SEGURIDAD VIAL</span>
                <span class="prototype">Prototipo · octubre 2026</span>
            </header>

            <section class="page-heading" id="page-heading">
                <div>
                    <span class="eyebrow" id="page-eyebrow">
                        SEGUIMIENTO TERRITORIAL
                    </span>

                    <h1 id="page-title">Panorama nacional</h1>

                    <p id="page-description">
                        Acciones que construyen una movilidad más segura.
                    </p>
                </div>
            </section>

            <section class="filters dashboard-filters">
                <label>
                    Entidad
                    <select id="filter-entity">
                        <option value="Todos">Todos</option>
                        <option value="Aguascalientes">Aguascalientes</option>
                        <option value="Baja California">Baja California</option>
                        <option value="Baja California Sur">Baja California Sur</option>
                        <option value="Campeche">Campeche</option>
                        <option value="Chiapas">Chiapas</option>
                        <option value="Chihuahua">Chihuahua</option>
                        <option value="Ciudad de México">Ciudad de México</option>
                        <option value="Coahuila">Coahuila</option>
                        <option value="Colima">Colima</option>
                        <option value="Durango">Durango</option>
                        <option value="Estado de México">Estado de México</option>
                        <option value="Guanajuato">Guanajuato</option>
                        <option value="Guerrero">Guerrero</option>
                        <option value="Hidalgo">Hidalgo</option>
                        <option value="Jalisco">Jalisco</option>
                        <option value="Michoacán">Michoacán</option>
                        <option value="Morelos">Morelos</option>
                        <option value="Nayarit">Nayarit</option>
                        <option value="Nuevo León">Nuevo León</option>
                        <option value="Oaxaca">Oaxaca</option>
                        <option value="Puebla">Puebla</option>
                        <option value="Querétaro">Querétaro</option>
                        <option value="Quintana Roo">Quintana Roo</option>
                        <option value="San Luis Potosí">San Luis Potosí</option>
                        <option value="Sinaloa">Sinaloa</option>
                        <option value="Sonora">Sonora</option>
                        <option value="Tabasco">Tabasco</option>
                        <option value="Tamaulipas">Tamaulipas</option>
                        <option value="Tlaxcala">Tlaxcala</option>
                        <option value="Veracruz">Veracruz</option>
                        <option value="Yucatán">Yucatán</option>
                        <option value="Zacatecas">Zacatecas</option>
                    </select>
                </label>

                <label>
                    Año reportado
                    <select id="filter-year">
                        <option value="Todos">Todos</option>
                        <option value="2025">2025</option>
                        <option value="2026">2026</option>
                    </select>
                </label>

                <label>
                    Tipo de acción
                    <select id="filter-type">
                        <option value="Todos">Todos</option>
                        <option value="Capacitación o profesionalización">Capacitación o profesionalización</option>
                        <option value="Comunicación y cambio de comportamiento">Comunicación y cambio de comportamiento
                        </option>
                        <option value="Fortalecimiento institucional">Fortalecimiento institucional</option>
                        <option value="Infraestructura vial segura">Infraestructura vial segura</option>
                        <option value="Seguridad vehicular">Seguridad vehicular</option>
                        <option value="Planeación, diagnóstico o generación de información">
                            Planeación, diagnóstico o generación de información
                        </option>
                        <option value="Otro">Otro</option>
                    </select>
                </label>

                <label>
                    Eje de la Cruzada
                    <select id="filter-axis">
                        <option value="Todos">Todos</option>
                        <option value="I. Fortalecimiento institucional.">I. Fortalecimiento institucional.</option>
                        <option value="II. Infraestructura segura.">II. Infraestructura segura.</option>
                        <option value="IV. Personas usuarias seguras.">IV. Personas usuarias seguras.</option>
                        <option value="V. Respuesta tras los siniestros.">
                            V. Respuesta tras los siniestros.
                        </option>
                        <option value="VI. Cambio de paradigma.">VI. Cambio de paradigma.</option>
                    </select>
                </label>

                <button class="clear-button" id="clear-filters">
                    Limpiar filtros ↻
                </button>

            </section>

            <section class="stats-grid dashboard-stats">
                <article class="stat-card featured">
                    <span>Registros recibidos</span>
                    <strong id="stat-total">0</strong>
                    <small>Acciones declaradas</small>
                </article>

                <article class="stat-card">
                    <span>Entidades representadas</span>
                    <strong id="stat-entidades">0</strong>
                    <small id="stat-porcentaje">0% de las 32 entidades</small>
                </article>

                <article class="stat-card">
                    <span>Con indicadores declarados</span>
                    <strong id="total-indicadores">0</strong>
                    <small>Pendientes de revisión técnica</small>
                </article>

                <article class="stat-card">
                    <span>Con enlace de evidencia</span>
                    <strong id="total-evidencias">0</strong>
                    <small>Acceso y contenido no verificados</small>
                </article>
            </section>

            ${panoramaHTML}

            ${apoyosHTML}

            ${accionesHTML}

            ${comparacionHTML}

            ${colaborarHTML}
            
            ${modalAccionHTML}

        </main>
    </div>
    `
// =========================================
// MOSTRAR FORMULARIO DE ENTIDAD
// =========================================

const btnSoyEntidad = document.querySelector<HTMLButtonElement>(
    '#btn-soy-entidad'
);

const opcionesColaborar = document.querySelector<HTMLElement>(
    '#opciones-colaborar'
);

const contenedorFormulario = document.querySelector<HTMLElement>(
    '#formulario-entidad-contenedor'
);

if (btnSoyEntidad && opcionesColaborar && contenedorFormulario) {
    btnSoyEntidad.addEventListener('click', () => {

        // Ocultar las opciones de colaboración.
        opcionesColaborar.hidden = true;

        // Insertar el HTML del formulario.
        contenedorFormulario.innerHTML = formularioEntidadHTML;

        // Mostrar el formulario.
        contenedorFormulario.hidden = false;

        // Inicializar validaciones y navegación.
        inicializarFormularioEntidad();

        // Desplazarse hacia el formulario.
        contenedorFormulario.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    });
}

//CAMBIO 7
//Se prepara la visualización independiente del formulario de emp

const btnSoyEmpresa = document.querySelector<HTMLElement>(
    '#btn-soy-empresa'
)
const contenedorFormularioEmpresa = document.querySelector<HTMLElement>(
    '#formulario-empresa-contenedor'
)


if (btnSoyEmpresa && opcionesColaborar && contenedorFormularioEmpresa) {
    btnSoyEmpresa.addEventListener('click', () => {

        // Ocultar las opciones de colaboración
        opcionesColaborar.hidden = true;

        // Insertar el HTML del formulario
        contenedorFormularioEmpresa.innerHTML = formularioEmpresaHTML;

        // Mostrar el formulario
        contenedorFormularioEmpresa.hidden = false;

        // Desplazarse hacia el formulario
        contenedorFormularioEmpresa.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });

    });
}


iniciarDashboard();
inicializarMapa();
inicializarNavegacion();
inicializarAnimaciones();

