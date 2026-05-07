// protection.js
// Implementa medidas básicas disuasivas para proteger el frontend

document.addEventListener('DOMContentLoaded', () => {
    // 1. Bloquear click derecho
    document.addEventListener('contextmenu', e => e.preventDefault());

    // 2. Bloquear teclas específicas (F12, Ctrl+Shift+I, etc.)
    document.addEventListener('keydown', e => {
        // F12
        if (e.key === 'F12') {
            e.preventDefault();
        }
        // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C
        if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C' || e.key === 'i' || e.key === 'j' || e.key === 'c')) {
            e.preventDefault();
        }
        // Ctrl+U (Ver código fuente)
        if (e.ctrlKey && (e.key === 'U' || e.key === 'u')) {
            e.preventDefault();
        }
        // Ctrl+S (Guardar)
        if (e.ctrlKey && (e.key === 'S' || e.key === 's')) {
            e.preventDefault();
        }
    });

    // 4. Desactivar arrastre de imágenes y enlaces
    document.addEventListener('dragstart', e => {
        if (e.target.tagName === 'IMG' || e.target.tagName === 'A') {
            e.preventDefault();
        }
    });

    // 6. Detección simple de DevTools (basado en diferencia de tamaño o debugger)
    // Nota: Esto es disuasivo, no infalible.
    const detectDevTools = () => {
        const threshold = 160;
        const widthDiff = window.outerWidth - window.innerWidth > threshold;
        const heightDiff = window.outerHeight - window.innerHeight > threshold;
        
        const overlay = document.getElementById('devtools-overlay');
        if (overlay) {
            if (widthDiff || heightDiff) {
                overlay.classList.remove('hidden');
            } else {
                overlay.classList.add('hidden');
            }
        }
    };

    // Revisar periódicamente
    setInterval(detectDevTools, 1000);
});
