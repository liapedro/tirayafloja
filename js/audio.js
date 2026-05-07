// audio.js
// Sintetizador de sonido usando Web Audio API para funcionar offline sin assets pesados

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundEnabled = true;

const AppAudio = {
    toggleSound: () => {
        soundEnabled = !soundEnabled;
        return soundEnabled;
    },

    playTone: (freq, type, duration, vol = 0.1) => {
        if (!soundEnabled) return;
        if (audioCtx.state === 'suspended') audioCtx.resume();
        
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + duration);
    },

    playCorrect: () => {
        if (!soundEnabled) return;
        AppAudio.playTone(600, 'sine', 0.1, 0.2);
        setTimeout(() => AppAudio.playTone(800, 'sine', 0.2, 0.2), 100);
    },

    playIncorrect: () => {
        if (!soundEnabled) return;
        AppAudio.playTone(300, 'sawtooth', 0.3, 0.1);
        setTimeout(() => AppAudio.playTone(250, 'sawtooth', 0.3, 0.1), 150);
    },

    playPull: () => {
        if (!soundEnabled) return;
        AppAudio.playTone(150, 'square', 0.1, 0.05);
    },

    playVictory: () => {
        if (!soundEnabled) return;
        const notes = [440, 554, 659, 880, 1108]; // Arpegio
        notes.forEach((freq, i) => {
            setTimeout(() => {
                AppAudio.playTone(freq, 'sine', 0.4, 0.2);
            }, i * 150);
        });
    }
};

window.AppAudio = AppAudio;
