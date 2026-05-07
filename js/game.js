// game.js
// Motor principal del juego

const AppGame = {
    state: {
        ropePosition: 0,
        blueScore: 0,
        redScore: 0,
        blueStreak: 0,
        redStreak: 0,
        currentQuestion: null,
        questionList: [],
        responses: { blue: null, red: null },
        isRunning: false,
        blueName: 'Azul',
        redName: 'Rojo'
    },

    init: (config) => {
        AppGame.state.blueName = config.blueName || 'Equipo Azul';
        AppGame.state.redName = config.redName || 'Equipo Rojo';
        AppGame.state.ropePosition = 0;
        AppGame.state.blueScore = 0;
        AppGame.state.redScore = 0;
        AppGame.state.blueStreak = 0;
        AppGame.state.redStreak = 0;
        AppGame.state.isRunning = true;

        // Cargar preguntas por Materia
        let pool = window.AppQuestions.getBySubject(config.subject);
        
        // Si es computación, filtrar además por categoría si no es 'mixto'
        if (config.subject === 'computacion' && config.category !== 'mixto') {
            pool = pool.filter(q => q.category === config.category);
        }

        // Mezclar
        pool = pool.sort(() => Math.random() - 0.5);

        // Limitar
        if (config.questionsCount !== 'infinito') {
            pool = pool.slice(0, parseInt(config.questionsCount));
        }
        
        AppGame.state.questionList = pool;

        AppUI.setupNames(AppGame.state.blueName, AppGame.state.redName);
        AppUI.updateScore('blue', 0, 0);
        AppUI.updateScore('red', 0, 0);
        AppUI.updateRope(0);

        AppTouch.init(AppGame.onOptionSelected);
        
        AppGame.nextQuestion();
    },

    nextQuestion: () => {
        if (!AppGame.state.isRunning) return;
        
        if (AppGame.state.questionList.length === 0) {
            // Si se acaban las preguntas y nadie ganó por jalar, gana el que tenga más puntaje
            AppGame.endGame(null, "¡Se acabaron las preguntas!");
            return;
        }

        AppGame.state.currentQuestion = AppGame.state.questionList.pop();
        AppGame.state.responses = { blue: null, red: null };
        
        AppUI.renderQuestion(AppGame.state.currentQuestion);
        AppTouch.enableAll();
    },

    onOptionSelected: (team, key, btnElement) => {
        if (!AppGame.state.isRunning || AppGame.state.responses[team]) return;

        AppGame.state.responses[team] = {
            key: key,
            isCorrect: key === AppGame.state.currentQuestion.answer,
            time: performance.now(),
            btn: btnElement
        };

        AppTouch.disableTeam(team);

        // Reproducir sonido de toque
        window.AppAudio.playTone(400, 'sine', 0.05, 0.1);

        // Evaluar si ambos ya respondieron
        if (AppGame.state.responses.blue && AppGame.state.responses.red) {
            setTimeout(AppGame.evaluateRound, 300); // Pequeña pausa para drama
        }
    },

    evaluateRound: () => {
        const { blue, red } = AppGame.state.responses;
        
        // Mostrar feedback visual en botones
        if (blue.isCorrect) blue.btn.classList.add('correct');
        else blue.btn.classList.add('incorrect');
        
        if (red.isCorrect) red.btn.classList.add('correct');
        else red.btn.classList.add('incorrect');

        let ropeMovement = 0;

        if (blue.isCorrect && !red.isCorrect) {
            ropeMovement = -10;
            AppGame.state.blueScore += 10;
            AppGame.state.blueStreak++;
            AppGame.state.redStreak = 0;
            window.AppAudio.playCorrect();
        } else if (red.isCorrect && !blue.isCorrect) {
            ropeMovement = 10;
            AppGame.state.redScore += 10;
            AppGame.state.redStreak++;
            AppGame.state.blueStreak = 0;
            window.AppAudio.playCorrect();
        } else if (blue.isCorrect && red.isCorrect) {
            // Empate de acierto, gana el más rápido
            AppGame.state.blueScore += 5;
            AppGame.state.redScore += 5;
            AppGame.state.blueStreak++;
            AppGame.state.redStreak++;
            
            if (blue.time < red.time) {
                ropeMovement = -6; // Azul fue más rápido
                window.AppAudio.playTone(800, 'sine', 0.2, 0.2); // Sonido especial rápido
            } else {
                ropeMovement = 6; // Rojo fue más rápido
                window.AppAudio.playTone(800, 'sine', 0.2, 0.2);
            }
        } else {
            // Ambos incorrectos
            AppGame.state.blueStreak = 0;
            AppGame.state.redStreak = 0;
            window.AppAudio.playIncorrect();
        }

        // Bonos por racha
        if (AppGame.state.blueStreak >= 3 && blue.isCorrect) {
            AppGame.state.blueScore += 5;
            ropeMovement -= 2;
        }
        if (AppGame.state.redStreak >= 3 && red.isCorrect) {
            AppGame.state.redScore += 5;
            ropeMovement += 2;
        }

        // Aplicar movimiento
        if (ropeMovement !== 0) {
            AppGame.state.ropePosition += ropeMovement;
            window.AppAudio.playPull();
            if (Math.abs(ropeMovement) >= 10) AppUI.shakeArena();
        }

        AppUI.updateScore('blue', AppGame.state.blueScore, AppGame.state.blueStreak);
        AppUI.updateScore('red', AppGame.state.redScore, AppGame.state.redStreak);
        AppUI.updateRope(AppGame.state.ropePosition);

        // Checar victoria
        if (AppGame.state.ropePosition <= -100) {
            AppGame.endGame('blue');
        } else if (AppGame.state.ropePosition >= 100) {
            AppGame.endGame('red');
        } else {
            // Siguiente ronda después de 2 segundos
            setTimeout(AppGame.nextQuestion, 2000);
        }
    },

    endGame: (winnerForce, reason = "") => {
        AppGame.state.isRunning = false;
        
        let winnerName = "";
        let isBlue = false;
        let stats = "";

        if (winnerForce === 'blue' || (winnerForce === null && AppGame.state.blueScore > AppGame.state.redScore)) {
            winnerName = AppGame.state.blueName;
            isBlue = true;
            stats = `Dominó la batalla con ${AppGame.state.blueScore} puntos.`;
        } else if (winnerForce === 'red' || (winnerForce === null && AppGame.state.redScore > AppGame.state.blueScore)) {
            winnerName = AppGame.state.redName;
            isBlue = false;
            stats = `Dominó la batalla con ${AppGame.state.redScore} puntos.`;
        } else {
            winnerName = "¡Empate!";
            stats = "Ambos equipos demostraron igual fuerza.";
        }

        if (reason) stats += ` (${reason})`;

        window.AppAudio.playVictory();
        AppUI.showVictory(winnerName, stats, isBlue);
    },

    // Funciones modo docente
    forceNextQuestion: () => {
        AppGame.nextQuestion();
    },
    givePoint: (team) => {
        if (team === 'blue') {
            AppGame.state.ropePosition -= 10;
            AppGame.state.blueScore += 10;
        } else {
            AppGame.state.ropePosition += 10;
            AppGame.state.redScore += 10;
        }
        AppUI.updateScore(team, team === 'blue' ? AppGame.state.blueScore : AppGame.state.redScore, 0);
        AppUI.updateRope(AppGame.state.ropePosition);
        window.AppAudio.playPull();
        
        if (AppGame.state.ropePosition <= -100) AppGame.endGame('blue');
        else if (AppGame.state.ropePosition >= 100) AppGame.endGame('red');
    }
};

window.AppGame = AppGame;
