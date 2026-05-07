// app.js
// Punto de entrada de la aplicación, inicialización y eventos de botones

document.addEventListener('DOMContentLoaded', () => {
    // Referencias a botones principales
    const btnStart = document.getElementById('btn-start');
    const btnFullscreen = document.getElementById('btn-fullscreen');
    const btnTeacherToggle = document.getElementById('btn-teacher-toggle');
    const btnRestart = document.getElementById('btn-restart');
    
    // Referencias a controles docentes
    const teacherPanel = document.getElementById('teacher-panel');
    const btnCloseTeacher = document.getElementById('btn-close-teacher');
    const btnNextQuestion = document.getElementById('btn-next-question');
    const btnCancelQuestion = document.getElementById('btn-cancel-question');
    const btnGiveBlue = document.getElementById('btn-give-blue');
    const btnGiveRed = document.getElementById('btn-give-red');
    const btnToggleSound = document.getElementById('btn-toggle-sound');
    const btnForceRestart = document.getElementById('btn-force-restart');

    // Inicializar UI
    window.AppUI.showScreen('start');

    // Lógica dinámica para mostrar/ocultar categorías
    const subjectSelect = document.getElementById('subject');
    const categoryGroup = document.getElementById('category').parentElement;
    
    subjectSelect.addEventListener('change', () => {
        if (subjectSelect.value === 'computacion') {
            categoryGroup.style.display = 'flex';
        } else {
            categoryGroup.style.display = 'none';
        }
    });

    // Botón Iniciar Batalla
    btnStart.addEventListener('click', () => {
        const config = {
            blueName: document.getElementById('blue-team-name').value.trim() || 'Equipo Azul',
            redName: document.getElementById('red-team-name').value.trim() || 'Equipo Rojo',
            subject: subjectSelect.value,
            difficulty: document.getElementById('difficulty').value,
            category: subjectSelect.value === 'computacion' ? document.getElementById('category').value : 'mixto',
            questionsCount: document.getElementById('questions-count').value,
            mode: document.getElementById('game-mode').value
        };

        if (config.mode === 'teacher') {
            btnTeacherToggle.classList.remove('hidden');
        } else {
            btnTeacherToggle.classList.add('hidden');
        }

        window.AppUI.showScreen('game');
        window.AppGame.init(config);
    });

    // Botón Pantalla Completa
    btnFullscreen.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error al intentar activar fullscreen: ${err.message}`);
            });
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    });

    // Botón Nueva Partida (desde pantalla de victoria)
    btnRestart.addEventListener('click', () => {
        window.AppUI.showScreen('start');
        teacherPanel.classList.add('hidden');
    });

    // Modo Docente - Panel Flotante
    btnTeacherToggle.addEventListener('click', () => {
        teacherPanel.classList.toggle('hidden');
    });
    btnCloseTeacher.addEventListener('click', () => {
        teacherPanel.classList.add('hidden');
    });

    btnNextQuestion.addEventListener('click', () => {
        window.AppGame.forceNextQuestion();
    });

    btnCancelQuestion.addEventListener('click', () => {
        // Anular pregunta (solo avanza a la siguiente sin sumar a nadie)
        window.AppGame.forceNextQuestion();
    });

    btnGiveBlue.addEventListener('click', () => {
        window.AppGame.givePoint('blue');
    });

    btnGiveRed.addEventListener('click', () => {
        window.AppGame.givePoint('red');
    });

    btnToggleSound.addEventListener('click', () => {
        const isEnabled = window.AppAudio.toggleSound();
        btnToggleSound.innerText = isEnabled ? "Silenciar Sonidos" : "Activar Sonidos";
        btnToggleSound.style.color = isEnabled ? "" : "red";
    });

    btnForceRestart.addEventListener('click', () => {
        if (confirm("¿Estás seguro de reiniciar la partida por completo?")) {
            window.AppUI.showScreen('start');
            teacherPanel.classList.add('hidden');
        }
    });

    // Registrar Service Worker para la PWA
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('service-worker.js').then(registration => {
                console.log('SW registrado con éxito:', registration.scope);
            }).catch(err => {
                console.log('Error al registrar SW:', err);
            });
        });
    }
});
