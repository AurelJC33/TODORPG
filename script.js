class RPGStudyApp {
    constructor() {
        this.player = {
            level: 1,
            xp: 0,
            title: "Novice Aventurier",
            glory: 0,
            totalXP: 0
        };
        
        this.quests = [];
        this.questIdCounter = 1;
        
        this.subjects = [
            "Français", "Anglais", "Espagnol", "Mathématiques", 
            "Physique", "EPS", "NSI", "Enseignement Scientifique", 
            "Histoire-Géographie", "EMC"
        ];
        
        this.titles = {
            regular: [
                "Novice Aventurier", "Apprenti Érudit", "Étudiant Déterminé", "Chercheur Assidu",
                "Sage en Formation", "Maître des Bases", "Érudit Confirmé", "Savant Éclairé",
                "Maître du Savoir", "Grand Érudit", "Sage Vénérable", "Maître Suprême",
                "Archimage du Savoir", "Légende Vivante", "Transcendant", "Omniscient"
            ],
            special: {
                50: "Champion du Savoir",
                100: "Héros Légendaire",
                250: "Maître Ascendant",
                500: "Gardien Éternel",
                750: "Sage Immortel",
                1000: "Dieu du Savoir",
                1500: "Titan de l'Érudition",
                2000: "Empereur Cosmique",
                2500: "Archonte Suprême",
                3000: "Divinité Absolue",
                4000: "Créateur Originel",
                5000: "Maître de l'Univers"
            }
        };
        
        this.settings = {
            audioEnabled: true,
            particlesEnabled: true
        };
        
        this.init();
    }
    
    init() {
        this.loadProgress();
        this.bindEvents();
        this.updateUI();
        this.updateQuestsList();
        
        // Initialize particles
        if (window.ParticleSystem && this.settings.particlesEnabled) {
            this.particles = new ParticleSystem('particleCanvas');
        }
        
        // Initialize audio
        if (window.AudioManager) {
            this.audio = new AudioManager();
        }
    }
    
    bindEvents() {
        // Quest form submission
        document.getElementById('questForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createQuest();
        });
        
        // Settings toggles
        document.getElementById('audioEnabled').addEventListener('change', (e) => {
            this.settings.audioEnabled = e.target.checked;
            this.saveProgress();
        });
        
        document.getElementById('particlesEnabled').addEventListener('change', (e) => {
            this.settings.particlesEnabled = e.target.checked;
            if (this.particles) {
                this.particles.enabled = e.target.checked;
            }
            this.saveProgress();
        });
        
        // Reset progress
        document.getElementById('resetProgress').addEventListener('click', () => {
            if (confirm('Êtes-vous sûr de vouloir réinitialiser toute votre progression ? Cette action est irréversible.')) {
                this.resetProgress();
            }
        });
        
        // Modal close events
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModals();
            }
        });
    }
    
    createQuest() {
        const name = document.getElementById('questName').value.trim();
        const subject = document.getElementById('questSubject').value;
        const difficulty = document.getElementById('questDifficulty').value;
        
        if (!name || !subject || !difficulty) {
            alert('Veuillez remplir tous les champs.');
            return;
        }
        
        const quest = {
            id: this.questIdCounter++,
            name,
            subject,
            difficulty,
            createdAt: new Date().toISOString()
        };
        
        this.quests.push(quest);
        this.saveProgress();
        this.updateQuestsList();
        
        // Reset form
        document.getElementById('questForm').reset();
        
        // Show creation feedback
        this.showNotification(`Quête "${name}" créée !`, 'success');
    }
    
    completeQuest(questId) {
        const questIndex = this.quests.findIndex(q => q.id === questId);
        if (questIndex === -1) return;
        
        const quest = this.quests[questIndex];
        const xpGained = this.calculateXPReward(quest.difficulty);
        
        // Add XP and update player
        this.addXP(xpGained);
        
        // Remove quest
        this.quests.splice(questIndex, 1);
        
        // Save progress
        this.saveProgress();
        this.updateQuestsList();
        
        // Show completion modal
        this.showQuestCompleteModal(quest.name, xpGained);
        
        // Trigger effects
        if (this.particles && this.settings.particlesEnabled) {
            this.particles.createQuestCompleteEffect();
        }
        
        if (this.audio && this.settings.audioEnabled) {
            this.audio.playQuestComplete();
        }
    }
    
    deleteQuest(questId) {
        const questIndex = this.quests.findIndex(q => q.id === questId);
        if (questIndex === -1) return;
        
        const quest = this.quests[questIndex];
        
        if (confirm(`Êtes-vous sûr de vouloir supprimer la quête "${quest.name}" ?`)) {
            this.quests.splice(questIndex, 1);
            this.saveProgress();
            this.updateQuestsList();
            this.showNotification('Quête supprimée', 'info');
        }
    }
    
    calculateXPReward(difficulty) {
        const ranges = {
            easy: { min: 0, max: 33 },
            medium: { min: 33, max: 66 },
            hard: { min: 66, max: 100 }
        };
        
        const range = ranges[difficulty];
        return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
    }
    
    addXP(amount) {
        const oldLevel = this.player.level;
        
        this.player.xp += amount;
        this.player.totalXP += amount;
        
        // Check for level ups
        while (this.player.xp >= this.getXPForNextLevel()) {
            this.levelUp();
        }
        
        this.updateUI();
        
        // Show level up effects if leveled up
        if (this.player.level > oldLevel) {
            this.showLevelUpModal(oldLevel, this.player.level);
            
            if (this.particles && this.settings.particlesEnabled) {
                this.particles.createLevelUpEffect();
            }
            
            if (this.audio && this.settings.audioEnabled) {
                this.audio.playLevelUp();
            }
        }
    }
    
    levelUp() {
        const xpNeeded = this.getXPForNextLevel();
        this.player.xp -= xpNeeded;
        this.player.level++;
        
        // Update title and glory
        this.updateTitle();
        this.updateGlory();
    }
    
    getXPForNextLevel() {
        // Progressive XP formula: starts at 50, increases by level
        // Level 1: 50 XP, Level 1000: ~100,000 XP
        return Math.floor(50 + (this.player.level - 1) * 99.95);
    }
    
    updateTitle() {
        // Check for special titles first
        if (this.titles.special[this.player.level]) {
            this.player.title = this.titles.special[this.player.level];
            return;
        }
        
        // Regular titles every 10 levels (up to level 5000)
        if (this.player.level <= 5000) {
            const titleIndex = Math.min(
                Math.floor((this.player.level - 1) / 10),
                this.titles.regular.length - 1
            );
            this.player.title = this.titles.regular[titleIndex];
        }
        // Above level 5000, keep the last title
    }
    
    updateGlory() {
        // +10 Glory every 10 levels
        this.player.glory = Math.floor(this.player.level / 10) * 10;
    }
    
    updateUI() {
        // Update level
        document.getElementById('playerLevel').textContent = this.player.level.toLocaleString();
        
        // Update XP
        document.getElementById('playerXP').textContent = this.player.xp.toLocaleString();
        
        // Update title
        document.getElementById('playerTitle').textContent = this.player.title;
        
        // Update glory
        document.getElementById('playerGlory').textContent = this.player.glory.toLocaleString();
        
        // Update XP bar
        this.updateXPBar();
    }
    
    updateXPBar() {
        const xpForNext = this.getXPForNextLevel();
        const progress = (this.player.xp / xpForNext) * 100;
        
        const xpBar = document.getElementById('xpBar');
        const xpText = document.getElementById('xpText');
        
        // Use CSS custom property for the progress bar
        document.documentElement.style.setProperty('--xp-progress', `${progress}%`);
        xpText.textContent = `${this.player.xp.toLocaleString()} / ${xpForNext.toLocaleString()}`;
    }
    
    updateQuestsList() {
        const container = document.getElementById('questsList');
        const counter = document.getElementById('questCount');
        
        counter.textContent = this.quests.length;
        
        if (this.quests.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-map"></i>
                    <p>Aucune quête active</p>
                    <p class="empty-subtitle">Créez votre première quête pour commencer votre aventure !</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.quests.map(quest => this.createQuestHTML(quest)).join('');
        
        // Bind quest action events
        container.querySelectorAll('.complete-quest-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const questId = parseInt(e.target.closest('[data-quest-id]').dataset.questId);
                this.completeQuest(questId);
            });
        });
        
        container.querySelectorAll('.delete-quest-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const questId = parseInt(e.target.closest('[data-quest-id]').dataset.questId);
                this.deleteQuest(questId);
            });
        });
    }
    
    createQuestHTML(quest) {
        const difficultyClasses = {
            easy: 'difficulty-easy',
            medium: 'difficulty-medium',
            hard: 'difficulty-hard'
        };
        
        const difficultyLabels = {
            easy: 'Facile',
            medium: 'Moyen',
            hard: 'Difficile'
        };
        
        const xpRanges = {
            easy: '0-33 XP',
            medium: '33-66 XP',
            hard: '66-100 XP'
        };
        
        return `
            <div class="quest-card" data-quest-id="${quest.id}">
                <div class="quest-header">
                    <div>
                        <div class="quest-name">${this.escapeHTML(quest.name)}</div>
                        <div class="quest-subject">${quest.subject}</div>
                    </div>
                    <div class="quest-difficulty ${difficultyClasses[quest.difficulty]}">
                        ${difficultyLabels[quest.difficulty]}
                        <br><small>${xpRanges[quest.difficulty]}</small>
                    </div>
                </div>
                
                <div class="quest-actions">
                    <button class="complete-quest-btn">
                        <i class="fas fa-check"></i>
                        Accomplir
                    </button>
                    <button class="delete-quest-btn">
                        <i class="fas fa-trash"></i>
                        Supprimer
                    </button>
                </div>
            </div>
        `;
    }
    
    showLevelUpModal(oldLevel, newLevel) {
        const modal = document.getElementById('levelUpModal');
        const newLevelSpan = document.getElementById('newLevel');
        const newTitleDiv = document.getElementById('newTitleDisplay');
        const gloryBonusDiv = document.getElementById('gloryBonus');
        
        newLevelSpan.textContent = newLevel;
        
        // Show new title if changed
        const newTitle = this.player.title;
        newTitleDiv.innerHTML = `<i class="fas fa-crown"></i> ${newTitle}`;
        
        // Show glory bonus if applicable
        if (newLevel % 10 === 0) {
            gloryBonusDiv.innerHTML = `<i class="fas fa-trophy"></i> +10 Gloire !`;
        } else {
            gloryBonusDiv.innerHTML = '';
        }
        
        modal.style.display = 'block';
        
        // Auto-close after 3 seconds
        setTimeout(() => {
            modal.style.display = 'none';
        }, 3000);
    }
    
    showQuestCompleteModal(questName, xpGained) {
        const modal = document.getElementById('questCompleteModal');
        const xpSpan = document.getElementById('xpGained');
        const questNameDiv = document.getElementById('completedQuestName');
        
        xpSpan.textContent = xpGained;
        questNameDiv.textContent = questName;
        
        modal.style.display = 'block';
        
        // Auto-close after 2 seconds
        setTimeout(() => {
            modal.style.display = 'none';
        }, 2000);
    }
    
    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            ${message}
        `;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? 'var(--fantasy-green)' : 'var(--magic-blue)',
            color: 'white',
            padding: '15px 20px',
            borderRadius: '10px',
            boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
            zIndex: '10000',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 'bold',
            animation: 'slideInRight 0.3s ease-out'
        });
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    saveProgress() {
        const data = {
            player: this.player,
            quests: this.quests,
            questIdCounter: this.questIdCounter,
            settings: this.settings,
            version: '1.0'
        };
        
        localStorage.setItem('rpgStudyApp', JSON.stringify(data));
    }
    
    loadProgress() {
        const saved = localStorage.getItem('rpgStudyApp');
        if (!saved) return;
        
        try {
            const data = JSON.parse(saved);
            
            if (data.player) {
                this.player = { ...this.player, ...data.player };
            }
            
            if (data.quests) {
                this.quests = data.quests;
            }
            
            if (data.questIdCounter) {
                this.questIdCounter = data.questIdCounter;
            }
            
            if (data.settings) {
                this.settings = { ...this.settings, ...data.settings };
                
                // Update UI toggles
                document.getElementById('audioEnabled').checked = this.settings.audioEnabled;
                document.getElementById('particlesEnabled').checked = this.settings.particlesEnabled;
            }
            
            console.log('Progress loaded successfully');
        } catch (error) {
            console.error('Error loading progress:', error);
            this.showNotification('Erreur lors du chargement de la progression', 'error');
        }
    }
    
    resetProgress() {
        this.player = {
            level: 1,
            xp: 0,
            title: "Novice Aventurier",
            glory: 0,
            totalXP: 0
        };
        
        this.quests = [];
        this.questIdCounter = 1;
        
        this.saveProgress();
        this.updateUI();
        this.updateQuestsList();
        
        // Reset particles if needed
        if (this.particles) {
            this.particles.reset();
        }
        
        this.showNotification('Progression réinitialisée !', 'info');
    }
    
    escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Add notification animations CSS
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(notificationStyles);

// Update XP bar CSS with custom property
const xpBarStyles = document.createElement('style');
xpBarStyles.textContent = `
    .xp-bar::before {
        width: var(--xp-progress, 0%);
    }
`;
document.head.appendChild(xpBarStyles);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.rpgApp = new RPGStudyApp();
});