class AudioManager {
    constructor() {
        this.audioContext = null;
        this.sounds = {};
        this.enabled = true;
        
        this.initAudioContext();
        this.createSounds();
    }
    
    initAudioContext() {
        try {
            // Initialize Web Audio API
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Resume context on user interaction (required by some browsers)
            document.addEventListener('click', () => {
                if (this.audioContext.state === 'suspended') {
                    this.audioContext.resume();
                }
            }, { once: true });
            
        } catch (error) {
            console.warn('Web Audio API not supported:', error);
            this.enabled = false;
        }
    }
    
    createSounds() {
        if (!this.enabled || !this.audioContext) return;
        
        // Create sound definitions
        this.sounds = {
            levelUp: this.createLevelUpSound(),
            questComplete: this.createQuestCompleteSound(),
            notification: this.createNotificationSound()
        };
    }
    
    createLevelUpSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const oscillator1 = this.audioContext.createOscillator();
            const oscillator2 = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filterNode = this.audioContext.createBiquadFilter();
            
            // Configure oscillators for a magical, triumphant sound
            oscillator1.type = 'sine';
            oscillator2.type = 'triangle';
            
            // Frequency sweep upward
            oscillator1.frequency.setValueAtTime(220, this.audioContext.currentTime);
            oscillator1.frequency.linearRampToValueAtTime(440, this.audioContext.currentTime + 0.3);
            oscillator1.frequency.linearRampToValueAtTime(660, this.audioContext.currentTime + 0.6);
            
            oscillator2.frequency.setValueAtTime(330, this.audioContext.currentTime);
            oscillator2.frequency.linearRampToValueAtTime(550, this.audioContext.currentTime + 0.3);
            oscillator2.frequency.linearRampToValueAtTime(880, this.audioContext.currentTime + 0.6);
            
            // Configure filter for brightness
            filterNode.type = 'highpass';
            filterNode.frequency.setValueAtTime(200, this.audioContext.currentTime);
            filterNode.frequency.linearRampToValueAtTime(800, this.audioContext.currentTime + 0.6);
            
            // Configure gain envelope
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.1, this.audioContext.currentTime + 0.4);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.8);
            
            // Connect nodes
            oscillator1.connect(filterNode);
            oscillator2.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Play sound
            oscillator1.start(this.audioContext.currentTime);
            oscillator2.start(this.audioContext.currentTime);
            oscillator1.stop(this.audioContext.currentTime + 0.8);
            oscillator2.stop(this.audioContext.currentTime + 0.8);
        };
    }
    
    createQuestCompleteSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filterNode = this.audioContext.createBiquadFilter();
            
            // Configure oscillator for a bright, cheerful sound
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(523, this.audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1); // E5
            oscillator.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.2); // G5
            
            // Configure filter
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(2000, this.audioContext.currentTime);
            filterNode.Q.setValueAtTime(5, this.audioContext.currentTime);
            
            // Configure gain envelope
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.2, this.audioContext.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.05, this.audioContext.currentTime + 0.2);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.4);
            
            // Connect nodes
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Play sound
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.4);
        };
    }
    
    createNotificationSound() {
        return () => {
            if (!this.enabled || !this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            // Configure oscillator for a subtle notification sound
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
            oscillator.frequency.linearRampToValueAtTime(554, this.audioContext.currentTime + 0.1);
            
            // Configure gain envelope
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.15, this.audioContext.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
            
            // Connect nodes
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Play sound
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        };
    }
    
    playLevelUp() {
        if (this.enabled && this.sounds.levelUp) {
            try {
                this.sounds.levelUp();
            } catch (error) {
                console.warn('Error playing level up sound:', error);
            }
        }
    }
    
    playQuestComplete() {
        if (this.enabled && this.sounds.questComplete) {
            try {
                this.sounds.questComplete();
            } catch (error) {
                console.warn('Error playing quest complete sound:', error);
            }
        }
    }
    
    playNotification() {
        if (this.enabled && this.sounds.notification) {
            try {
                this.sounds.notification();
            } catch (error) {
                console.warn('Error playing notification sound:', error);
            }
        }
    }
    
    setEnabled(enabled) {
        this.enabled = enabled;
        
        if (!enabled && this.audioContext) {
            // Stop any currently playing sounds by suspending context
            this.audioContext.suspend();
        } else if (enabled && this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
    
    createMelody(notes, duration = 0.2, type = 'sine') {
        if (!this.enabled || !this.audioContext) return;
        
        notes.forEach((frequency, index) => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime + index * duration);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime + index * duration);
            gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + index * duration + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + (index + 1) * duration);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.start(this.audioContext.currentTime + index * duration);
            oscillator.stop(this.audioContext.currentTime + (index + 1) * duration);
        });
    }
    
    createChord(frequencies, duration = 0.5) {
        if (!this.enabled || !this.audioContext) return;
        
        frequencies.forEach(frequency => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.1);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        });
    }
}

// Export for use in other scripts
window.AudioManager = AudioManager;