// touch.js
// Manejo de eventos multitáctiles simultáneos usando Pointer Events

const AppTouch = {
    init: (onOptionSelected) => {
        const optionBtns = document.querySelectorAll('.option-btn');
        
        optionBtns.forEach(btn => {
            // Usamos pointerdown en lugar de click o touchstart para soportar todo
            btn.addEventListener('pointerdown', (e) => {
                e.preventDefault(); // Prevenir comportamientos por defecto
                
                // Si el botón ya está presionado o desactivado, ignorar
                if (btn.classList.contains('pressed') || btn.disabled) return;
                
                // Capturar el pointer para evitar perder eventos si el dedo se mueve ligeramente
                btn.setPointerCapture(e.pointerId);
                btn.classList.add('pressed');
                
                const team = btn.getAttribute('data-team');
                const key = btn.getAttribute('data-key');
                
                // Llamar al callback del juego
                if (onOptionSelected) {
                    onOptionSelected(team, key, btn);
                }
            });

            btn.addEventListener('pointerup', (e) => {
                btn.classList.remove('pressed');
                try {
                    btn.releasePointerCapture(e.pointerId);
                } catch(err) {}
            });

            btn.addEventListener('pointercancel', (e) => {
                btn.classList.remove('pressed');
            });
        });
    },

    disableTeam: (team) => {
        const btns = document.querySelectorAll(`.option-btn[data-team="${team}"]`);
        btns.forEach(b => b.disabled = true);
    },

    enableAll: () => {
        const btns = document.querySelectorAll('.option-btn');
        btns.forEach(b => {
            b.disabled = false;
            b.classList.remove('pressed', 'correct', 'incorrect');
        });
    }
};

window.AppTouch = AppTouch;
