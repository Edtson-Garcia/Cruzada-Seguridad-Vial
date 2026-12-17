
export function inicializarAnimaciones(): void {

    // ======================================
    // ANIMACIÓN DE SALIDA DE LA IMAGEN INSTITUCIONAL
    // ======================================

    const bannerInstitucional =
        document.querySelector<HTMLElement>('#institutional-banner');

    if (bannerInstitucional) {

        const banner = bannerInstitucional;

        let animacionPendiente = false;

        function actualizarAnimacionBanner(): void {

            const desplazamiento = Math.min(
                Math.max(window.scrollY / 220, 0),
                1
            );

            const opacidad = 1 - desplazamiento;
            const movimiento = desplazamiento * -70;

            banner.style.opacity = String(opacidad);

            banner.style.transform =
                `translateY(${movimiento}px)`;

            animacionPendiente = false;
        }

        window.addEventListener('scroll', () => {

            if (!animacionPendiente) {

                window.requestAnimationFrame(
                    actualizarAnimacionBanner
                );

                animacionPendiente = true;
            }

        }, { passive: true });

        actualizarAnimacionBanner();
    }


    // ======================================
    // ANIMAR TARJETAS AL HACER SCROLL
    // ======================================

    const tarjetasIndicadores =
        document.querySelectorAll<HTMLElement>('.stats-grid .stat-card');

    const observadorTarjetas = new IntersectionObserver(
        (entradas, observador) => {

            entradas.forEach(entrada => {

                if (entrada.isIntersecting) {

                    const tarjeta = entrada.target as HTMLElement;

                    tarjeta.classList.add('is-visible');

                    // Dejar de observar una vez que aparece
                    observador.unobserve(tarjeta);
                }

            });

        },
        {
            threshold: 0.15
        }
    );

    tarjetasIndicadores.forEach(tarjeta => {
        observadorTarjetas.observe(tarjeta);
    });
}
