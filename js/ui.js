/**
 * UI System
 * Manages overlays, displays, and user interface elements
 */

/**
 * UI Manager class
 */
class UIManager {
    constructor() {
        // Get DOM elements
        this.loadingScreen = document.getElementById('loading-screen');
        this.loadingProgress = document.getElementById('loading-progress');
        this.loadingText = document.getElementById('loading-text');
        this.displayOverlay = document.getElementById('display-overlay');
        this.displayText = document.getElementById('display-text');
        this.mainMenu = document.getElementById('main-menu');
        this.startButton = document.getElementById('start-button');
        this.levelSelectButton = document.getElementById('level-select-button');

        // Level select elements
        this.levelSelectScreen = document.getElementById('level-select');
        this.level1Button = document.getElementById('level-1-button');
        this.level2Button = document.getElementById('level-2-button');
        this.level3Button = document.getElementById('level-3-button');
        this.level4Button = document.getElementById('level-4-button');
        this.backButton = document.getElementById('back-button');

        // Completion Modal & Score
        this.completionModal = document.getElementById('completion-modal');
        this.scoreDisplay = document.getElementById('final-score');
        this.replayButton = document.getElementById('replay-button');
        this.homeButton = document.getElementById('home-button');
    }

    /**
     * Update loading progress
     * @param {number} percent - Progress 0-100
     * @param {string} text - Loading status text
     */
    updateLoading(percent, text) {
        if (this.loadingProgress) {
            this.loadingProgress.style.width = `${percent}%`;
        }
        if (this.loadingText) {
            this.loadingText.textContent = text;
        }
    }

    /**
     * Hide loading screen
     */
    hideLoading() {
        if (this.loadingScreen) {
            this.loadingScreen.classList.add('hidden');
        }
    }

    /**
     * Show main menu
     */
    showMenu() {
        if (this.mainMenu) {
            this.mainMenu.classList.remove('hidden');
        }
    }

    /**
     * Hide main menu
     */
    hideMenu() {
        if (this.mainMenu) {
            this.mainMenu.classList.add('hidden');
        }
    }

    /**
     * Show level select screen
     */
    showLevelSelect() {
        if (this.levelSelectScreen) {
            this.levelSelectScreen.classList.remove('hidden');
        }
    }

    /**
     * Hide level select screen
     */
    hideLevelSelect() {
        if (this.levelSelectScreen) {
            this.levelSelectScreen.classList.add('hidden');
        }
    }

    /**
     * Display letter/word with optional syllable highlighting
     * @param {string} text - Text to display
     * @param {string[]} syllables - Syllables for highlighting
     * @param {Function} onComplete - Callback when display is done
     */
    showDisplay(text, syllables = null) {
        if (!this.displayOverlay || !this.displayText) return;

        this.displayOverlay.classList.remove('hidden');

        if (syllables && syllables.length > 1) {
            // Create syllable elements
            this.displayText.innerHTML = syllables.map((s, i) =>
                `<span class="syllable" data-index="${i}">${s}</span>`
            ).join('');
        } else {
            this.displayText.innerHTML = `<span class="syllable highlight">${text}</span>`;
        }
    }

    /**
     * Highlight a specific syllable
     * @param {number} index - Syllable index to highlight
     */
    highlightSyllable(index) {
        if (!this.displayText) return;

        // Remove highlight from all
        const syllables = this.displayText.querySelectorAll('.syllable');
        syllables.forEach(s => s.classList.remove('highlight'));

        // Highlight current
        const current = this.displayText.querySelector(`[data-index="${index}"]`);
        if (current) {
            current.classList.add('highlight');
        }
    }

    /**
     * Hide the display overlay
     */
    hideDisplay() {
        if (this.displayOverlay) {
            this.displayOverlay.classList.add('hidden');
        }
    }

    /**
     * Show completion modal
     * @param {number} score - Final score
     */
    showCompletion(score) {
        if (this.scoreDisplay) this.scoreDisplay.textContent = score;
        if (this.completionModal) this.completionModal.classList.remove('hidden');
    }

    /**
     * Hide completion modal
     */
    hideCompletion() {
        if (this.completionModal) this.completionModal.classList.add('hidden');
    }

    /**
     * Set up button event listeners
     * @param {Object} handlers - Handler functions { onStart, onLevelSelect, onSelectLevel, onBack, onReplay, onHome }
     */
    setupButtonHandlers(handlers) {
        if (this.startButton && handlers.onStart) {
            this.startButton.addEventListener('click', handlers.onStart);
        }
        if (this.levelSelectButton && handlers.onLevelSelect) {
            this.levelSelectButton.addEventListener('click', handlers.onLevelSelect);
        }
        if (this.backButton && handlers.onBack) {
            this.backButton.addEventListener('click', handlers.onBack);
        }

        // Level buttons
        if (handlers.onSelectLevel) {
            if (this.level1Button) {
                this.level1Button.addEventListener('click', () => handlers.onSelectLevel(1));
            }
            if (this.level2Button) {
                this.level2Button.addEventListener('click', () => handlers.onSelectLevel(2));
            }
            if (this.level3Button) {
                this.level3Button.addEventListener('click', () => handlers.onSelectLevel(3));
            }
            if (this.level4Button) {
                this.level4Button.addEventListener('click', () => handlers.onSelectLevel(4));
            }
        }

        if (this.replayButton && handlers.onReplay) {
            this.replayButton.addEventListener('click', handlers.onReplay);
        }

        if (this.homeButton && handlers.onHome) {
            this.homeButton.addEventListener('click', handlers.onHome);
        }
    }
}

// Export for Node.js testing (with mock DOM elements)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { UIManager };
}
