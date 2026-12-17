
// navigation.ts
// Centraliza el resaltado de la opción activa del menú lateral.

export function inicializarNavegacionDashboard(): void {

    const elementosNavegacion =
        document.querySelectorAll<HTMLAnchorElement>('.nav-item');

    elementosNavegacion.forEach(elemento => {

        elemento.addEventListener('click', () => {

            // Quitar el resaltado de los demás elementos.
            elementosNavegacion.forEach(item => {
                item.classList.remove('active');
            });

            // Resaltar únicamente el elemento seleccionado.
            elemento.classList.add('active');
        });
    });
}
