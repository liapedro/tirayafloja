// ui.js
// Manejo de la interfaz de usuario, animaciones y actualizaciones del DOM

const AppUI = {
    screens: {
        start: document.getElementById('start-screen'),
        game: document.getElementById('game-screen'),
        victory: document.getElementById('victory-screen')
    },

    elements: {
        ropeContainer: document.getElementById('rope-container'),
        tensionFill: document.getElementById('tension-fill'),
        blueScore: document.getElementById('blue-score'),
        redScore: document.getElementById('red-score'),
        blueStreak: document.getElementById('blue-streak'),
        redStreak: document.getElementById('red-streak'),
        questionText: document.getElementById('question-text'),
        blueNameDisplay: document.getElementById('blue-name-display'),
        redNameDisplay: document.getElementById('red-name-display'),
        victoryTitle: document.getElementById('victory-title'),
        victoryTeam: document.getElementById('victory-team'),
        victoryStats: document.getElementById('victory-stats')
    },

    showScreen: (screenName) => {
        Object.values(AppUI.screens).forEach(screen => screen.classList.remove('active'));
        AppUI.screens[screenName].classList.add('active');
    },

    updateRope: (position) => {
        // position va de -100 (gana azul) a 100 (gana rojo)
        // Transformar position a píxeles para el contenedor de la cuerda (ej. max 200px)
        const maxOffset = 150; // px
        const offset = (position / 100) * maxOffset;
        
        AppUI.elements.ropeContainer.style.transform = `translateX(${offset}px)`;
        
        // Actualizar barra de tensión
        const fillPercent = 50 + (position / 2);
        AppUI.elements.tensionFill.style.width = `${fillPercent}%`;
    },

    updateScore: (team, score, streak) => {
        if (team === 'blue') {
            AppUI.elements.blueScore.innerText = score;
            AppUI.elements.blueStreak.style.opacity = streak >= 3 ? 1 : 0;
            if (streak >= 3) {
                AppUI.elements.blueStreak.innerText = `🔥 x${streak}`;
                AppUI.elements.blueStreak.classList.add('shake');
                setTimeout(() => AppUI.elements.blueStreak.classList.remove('shake'), 500);
            }
        } else {
            AppUI.elements.redScore.innerText = score;
            AppUI.elements.redStreak.style.opacity = streak >= 3 ? 1 : 0;
            if (streak >= 3) {
                AppUI.elements.redStreak.innerText = `🔥 x${streak}`;
                AppUI.elements.redStreak.classList.add('shake');
                setTimeout(() => AppUI.elements.redStreak.classList.remove('shake'), 500);
            }
        }
    },

    renderQuestion: (questionObj) => {
        AppUI.elements.questionText.innerText = questionObj.question;
        
        // Randomizar orden de las opciones temporalmente (opcional), aquí solo las asignamos
        ['blue', 'red'].forEach(team => {
            const container = document.getElementById(`${team}-options`);
            const btns = container.querySelectorAll('.option-btn');
            
            btns.forEach(btn => {
                const key = btn.getAttribute('data-key');
                const opt = questionObj.options.find(o => o.key === key);
                if (opt) {
                    btn.querySelector('.text').innerText = opt.text;
                }
            });
        });
    },

    showVictory: (winnerName, statsText, isBlue) => {
        AppUI.showScreen('victory');
        AppUI.elements.victoryTeam.innerText = winnerName;
        AppUI.elements.victoryTeam.style.color = isBlue ? 'var(--blue-team)' : 'var(--red-team)';
        AppUI.elements.victoryStats.innerText = statsText;
        AppUI.fireConfetti();
    },

    setupNames: (blueName, redName) => {
        AppUI.elements.blueNameDisplay.innerText = blueName || "Equipo Azul";
        AppUI.elements.redNameDisplay.innerText = redName || "Equipo Rojo";
    },

    shakeArena: () => {
        const arena = document.querySelector('.game-arena');
        arena.classList.add('shake');
        setTimeout(() => arena.classList.remove('shake'), 500);
    },

    fireConfetti: () => {
        const canvas = document.getElementById('confetti-canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const particles = [];
        const colors = ['#2563eb', '#e11d48', '#8b5cf6', '#10b981', '#f59e0b'];

        for (let i = 0; i < 100; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                r: Math.random() * 6 + 2,
                d: Math.random() * 5 + 2, // densidad
                color: colors[Math.floor(Math.random() * colors.length)],
                tilt: Math.floor(Math.random() * 10) - 10,
                tiltAngleIncrement: (Math.random() * 0.07) + 0.05,
                tiltAngle: 0
            });
        }

        let angle = 0;
        const render = () => {
            requestAnimationFrame(render);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            angle += 0.01;
            for (let i = 0; i < particles.length; i++) {
                let p = particles[i];
                p.tiltAngle += p.tiltAngleIncrement;
                p.y += (Math.cos(angle + p.d) + 3 + p.r / 2) / 2;
                p.x += Math.sin(angle);
                p.tilt = (Math.sin(p.tiltAngle) * 15);

                ctx.beginPath();
                ctx.lineWidth = p.r;
                ctx.strokeStyle = p.color;
                ctx.moveTo(p.x + p.tilt + p.r, p.y);
                ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
                ctx.stroke();

                if (p.y > canvas.height) {
                    p.x = Math.random() * canvas.width;
                    p.y = -10;
                }
            }
        };
        render();
    }
};

window.AppUI = AppUI;
