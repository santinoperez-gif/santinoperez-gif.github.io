
// Navegación de FOOD4FUTURE

document.querySelectorAll('.menu a').forEach(enlace => {
    enlace.addEventListener('click', () => {
        console.log('Sección seleccionada:', enlace.textContent);
    });
});

console.log('FOOD4FUTURE está funcionando.');
