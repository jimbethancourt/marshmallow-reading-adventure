/**
 * Marshmallow Reading Adventure
 * Main game loop and initialization
 */

/**
 * Game states
 */
const GameState = {
    LOADING: 'loading',
    MENU: 'menu',
    PLAYING: 'playing',
    FROZEN: 'frozen',
    PAUSED: 'paused',
    COMPLETE: 'complete'
};

// Import if using modules, otherwise assume loaded globally
// const { Camera, Platform } = require('./platformer.js');

/**
 * Main Game class
 */
class Game {
    constructor(options = {}) {
        // Canvas setup
        this.canvas = options.canvas || document.getElementById('game-canvas');
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.width = this.canvas.width;
            this.height = this.canvas.height;
        } else {
            // Default for testing
            this.width = 800;
            this.height = 600;
            this.ctx = options.context || null;
        }

        this.groundY = this.height - 100;

        // Game state
        this.state = GameState.LOADING;
        this.lastTime = 0;
        this.deltaTime = 0;

        // Systems
        this.physics = new Physics();
        this.character = new Character({
            x: this.width / 2 - 32,
            y: this.groundY - 64,
            width: 64,
            height: 64
        });
        this.levelManager = new LevelManager();
        this.speech = new SpeechSystem();
        this.narrator = new Narrator();
        this.ui = new UIManager();

        // New Platformer Systems
        this.worldWidth = 3000;
        this.worldHeight = this.height;
        this.camera = new Camera(this.width, this.height, this.worldWidth, this.worldHeight);
        this.platforms = [];
        this.score = 0;

        // Entities
        this.entities = [];

        // Input state
        this.keys = {};

        // Current target for reinforcement phase
        this.currentTarget = null;

        // Bind methods
        this.gameLoop = this.gameLoop.bind(this);
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
    }

    /**
     * Initialize the game
     */
    async init() {
        // Set up input handlers
        document.addEventListener('keydown', this.handleKeyDown);
        document.addEventListener('keyup', this.handleKeyUp);

        // Set up UI button handlers
        this.ui.setupButtonHandlers({
            onStart: () => this.startGame(),
            onLevelSelect: () => this.showLevelSelect(),
            onSelectLevel: (num) => this.selectLevel(num),
            onBack: () => this.hideLevelSelect(),
            onReplay: () => this.replayLevel(),
            onHome: () => this.goToMenu()
        });

        // Simulate loading
        for (let i = 0; i <= 100; i += 10) {
            this.ui.updateLoading(i, `Loading... ${i}%`);
            await this.wait(50);
        }

        // Show menu
        this.ui.hideLoading();
        this.ui.showMenu();
        this.state = GameState.MENU;

        // Welcome narration
        try {
            await this.narrator.welcome();
        } catch (e) {
            console.log('Narration skipped:', e);
        }
    }

    /**
     * Start the game
     */
    async startGame() {
        this.ui.hideMenu();
        this.state = GameState.PLAYING;
        this.score = 0;

        // Reset world for platformer
        this.worldWidth = 3000;
        this.camera.worldWidth = this.worldWidth;
        this.character.x = 100; // Start at left
        this.character.y = this.groundY - 64;

        // Introduce level
        try {
            await this.narrator.introduceLevel(this.levelManager.currentLevelNumber);
            await this.narrator.explainControls();
            await this.narrator.announcePhase('learning');
        } catch (e) {
            console.log('Narration skipped:', e);
        }

        // Spawn initial entities
        this.spawnLevelEntities();

        // Start game loop
        requestAnimationFrame(this.gameLoop);
    }

    /**
     * Spawn entities for current level
     */
    /**
     * Spawn entities for current level
     */
    spawnLevelEntities() {
        this.entities = [];
        this.generatePlatforms();

        const level = this.levelManager.getCurrentLevel();
        let itemsToSpawn = [];

        if (level.phase === LevelPhase.LEARNING) {
            // Filter out items already collected
            const uncollected = level.items.filter(item => !this.levelManager.collectedItems.includes(item));
            // Spawn up to 20 uncollected items
            itemsToSpawn = uncollected.slice(0, 20);
        } else {
            // Reinforcement: Spawn current target
            itemsToSpawn = [level.getCurrentTarget()];
        }


        // Distribute across the world
        const startX = 400; // Skip start area
        const spacing = (this.worldWidth - 500) / (itemsToSpawn.length || 1); // Avoid div by zero

        itemsToSpawn.forEach((item, index) => {
            const x = startX + index * spacing + (Math.random() * 50 - 25);

            // Randomly place low (ground/low platform) or high (air/high platform)
            let y = this.groundY - 100 - Math.random() * 200;

            // Snap to nearest platform if close? Or just random
            // Simple approach: random height

            let entity;
            switch (level.type) {
                case 'letter':
                    entity = new LetterEntity({ letter: item, x, y });
                    break;
                case 'blend':
                    entity = new BlendEntity({ blend: item, x, y });
                    break;
                case 'syllable':
                    entity = new LetterEntity({ letter: item, x, y }); // Reuse letter entity
                    entity.type = 'syllable';
                    break;
                case 'word':
                    const wordData = level.getWordData(item);
                    entity = new WordEntity({
                        word: item,
                        syllables: wordData.syllables,
                        isSightWord: wordData.isSightWord,
                        x, y
                    });
                    break;
            }
            if (entity) {
                this.entities.push(entity);
            }
        });

        // Add distractors for reinforcement phase
        if (level.phase === LevelPhase.REINFORCEMENT) {
            // Add 10 random distractors
            for (let i = 0; i < 10; i++) {
                const x = Math.random() * (this.worldWidth - 200) + 200;
                const y = this.groundY - 100 - Math.random() * 300;
                const distractor = level.items[Math.floor(Math.random() * level.items.length)];
                if (distractor !== level.getCurrentTarget()) {
                    let entity;
                    switch (level.type) {
                        case 'letter': entity = new LetterEntity({ letter: distractor, x, y }); break;
                        case 'blend': entity = new BlendEntity({ blend: distractor, x, y }); break;
                        case 'syllable':
                            entity = new LetterEntity({ letter: distractor, x, y });
                            entity.type = 'syllable';
                            break;
                        case 'word':
                            const wd = level.getWordData(distractor);
                            entity = new WordEntity({ word: distractor, syllables: wd.syllables, isSightWord: wd.isSightWord, x, y });
                            break;
                    }
                    if (entity) this.entities.push(entity);
                }
            }
        }
    }

    /**
     * Generate random platforms
     */
    generatePlatforms() {
        this.platforms = [];

        // Add some fixed patterns or random generation
        let x = 300;
        while (x < this.worldWidth - 300) {
            const width = 100 + Math.random() * 200;
            const height = 40;
            const y = this.groundY - 80 - Math.random() * 150; // Variable height

            this.platforms.push(new Platform({ x, y, width, height, type: Math.random() > 0.5 ? 'grass' : 'stone' }));

            x += width + 150 + Math.random() * 200; // Gap
        }

        // Add some high cloud platforms
        for (let i = 0; i < 5; i++) {
            const x = Math.random() * (this.worldWidth - 400) + 200;
            const y = this.groundY - 300 - Math.random() * 100;
            this.platforms.push(new Platform({ x, y, width: 120, height: 30, type: 'cloud' }));
        }
    }

    /**
     * Main game loop
     */
    gameLoop(timestamp) {
        // Calculate delta time
        this.deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        // Cap delta time to prevent large jumps
        if (this.deltaTime > 0.1) this.deltaTime = 0.1;

        if (this.state === GameState.PLAYING) {
            this.update(this.deltaTime);
        }

        this.render();

        // Continue loop
        requestAnimationFrame(this.gameLoop);
    }

    /**
     * Update game state
     */
    update(deltaTime) {
        // Update character input
        this.character.handleInput({
            left: this.keys['ArrowLeft'],
            right: this.keys['ArrowRight'],
            fly: this.keys[' '] || this.keys['Space'],
            suction: this.keys['s'] || this.keys['S']
        });

        // Update character
        this.character.update(deltaTime);

        // Update camera to follow character
        this.camera.follow(this.character);

        // Apply gravity
        if (!this.character.grounded) {
            this.physics.applyGravity(this.character, deltaTime, this.platforms);
        }

        // Enforce boundaries (Ground & Platforms)
        this.physics.enforceGround(this.character, this.groundY - this.character.height, this.platforms);

        // Keep character in bounds horizontally (World bounds)
        if (this.character.x < 0) this.character.x = 0;
        if (this.character.x > this.worldWidth - this.character.width) {
            this.character.x = this.worldWidth - this.character.width;
        }
        if (this.character.y < 0) this.character.y = 0;

        // Update entities
        this.entities.forEach(entity => {
            if (!entity.isActive()) return;

            entity.update(deltaTime);

            // Apply suction if active
            if (this.character.suctionActive) {
                const mouthPos = this.character.getMouthPosition();
                if (this.physics.isWithinRange(mouthPos, entity.getCenter(), this.character.suctionRange)) {
                    entity.applySuction(mouthPos, this.character.suctionStrength, deltaTime);
                }
            }

            // Check for consumption
            const charBounds = this.character.getBounds();
            const entityBounds = entity.getBounds();

            if (this.checkCollision(charBounds, entityBounds)) {
                this.consumeEntity(entity);
            }
        });

        // Remove consumed entities
        this.entities = this.entities.filter(e => e.isActive());

        // Check if need to spawn more entities
        if (this.entities.length === 0 && this.state === GameState.PLAYING) {
            this.handleLevelProgress();
        }
    }

    /**
     * Check collision between two bounds
     */
    checkCollision(a, b) {
        return a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y;
    }

    /**
     * Handle consuming an entity
     */
    async consumeEntity(entity) {
        entity.consume();

        // Freeze game
        this.state = GameState.FROZEN;

        const displayText = entity.getDisplayText();
        const syllables = entity.getSyllables();

        // Show display overlay
        this.ui.showDisplay(displayText, syllables);

        // Pronounce with syllable highlighting
        try {
            if (syllables.length > 1) {
                await this.speech.pronounceSyllables(syllables, (index, syllable) => {
                    this.ui.highlightSyllable(index);
                });
            } else {
                const sound = this.speech.getPhoneticSound(displayText);
                await this.speech.pronounce(sound);
            }
        } catch (e) {
            console.log('Pronunciation skipped:', e);
            await this.wait(1000);
        }

        // Resume game (pre-emptively, but might be paused by modal later if complete)
        this.ui.hideDisplay();
        this.state = GameState.PLAYING;

        // Score logic
        let isCorrectTarget = false;
        const level = this.levelManager.getCurrentLevel();

        if (level.phase === LevelPhase.REINFORCEMENT) {
            if (displayText === this.currentTarget) {
                isCorrectTarget = true;
                this.score += 20; // Bonus for correct target
                try {
                    await this.narrator.praise();
                } catch (e) { }
            } else {
                try {
                    await this.narrator.encourage();
                } catch (e) { }
                return; // Do not collect/process further if incorrect in Reinforcement
            }
        } else {
            // Learning phase - everything is correct
            this.score += 10;
            if (entity instanceof WordEntity) this.score += 50;
            if (entity instanceof BlendEntity) this.score += 20;
            try {
                await this.narrator.praise();
            } catch (e) { }

            // Mark as collected only in Learning phase (or should we track in Reinforcement too?)
            // Requirement US-013 implies tracked.
        }

        // Mark as collected (applies to both phases for tracking)
        this.levelManager.collectItem(displayText);

        // If in Reinforcement and Correct, clear entities to advance immediately
        if (level.phase === LevelPhase.REINFORCEMENT && isCorrectTarget) {
            this.entities = []; // Clear distractors
            // Trigger progress strictly
            this.handleLevelProgress();
        }
    }

    /**
     * Handle level progress after clearing entities
     */
    async handleLevelProgress() {
        const level = this.levelManager.getCurrentLevel();

        if (level.phase === LevelPhase.LEARNING) {
            if (this.levelManager.isLearningPhaseComplete()) {
                // Transition to reinforcement
                level.transitionToReinforcement();
                try {
                    await this.narrator.announcePhase('reinforcement');
                    this.currentTarget = level.getCurrentTarget();
                    await this.narrator.requestTarget(level.type, this.currentTarget);
                } catch (e) { }

                // Clear any remaining entities and respawn for Reinforcement
                this.entities = []; // Should be empty anyway but safe to ensure
                this.spawnLevelEntities();
            } else {
                // Spawn more uncollected items
                if (this.entities.length === 0) {
                    this.spawnLevelEntities();
                }
            }
        } else {
            // Reinforcement phase
            // If we are here, we presumably just finished a target or just started

            if (level.isComplete()) {
                // Level complete - Show Modal
                this.state = GameState.COMPLETE;
                this.ui.showCompletion(this.score);
                try {
                    await this.narrator.praise();
                } catch (e) { }
            } else {
                // Next target
                level.nextTarget();
                this.currentTarget = level.getCurrentTarget();

                // If we ran out of targets (checked by isComplete above), we wouldn't be here.
                // But check just in case nextTarget returned false?
                // level.isComplete() checks if targetIndex >= length.

                if (!level.isComplete()) {
                    try {
                        await this.narrator.requestTarget(level.type, this.currentTarget);
                    } catch (e) { }

                    // Spawn for next target
                    this.spawnLevelEntities();
                } else {
                    // Handled by isComplete check in next pass? 
                    // No, we need to handle it now if nextTarget moved us to end.
                    // Recursively call handle? or just duplicate logic.
                    // level.nextTarget() increments index.

                    if (level.isComplete()) {
                        this.state = GameState.COMPLETE;
                        this.ui.showCompletion(this.score);
                    } else {
                        // Should not happen if logic holds
                    }
                }
            }
        }
    }

    /**
     * Replay current level
     */
    async replayLevel() {
        this.ui.hideCompletion();
        this.levelManager.reset(); // Or just reset current level collection
        this.levelManager.currentLevel = new Level(this.levelManager.currentLevelNumber);

        await this.startGame();
    }

    /**
     * Go to main menu
     */
    goToMenu() {
        this.ui.hideCompletion();
        this.ui.showMenu();
        this.state = GameState.MENU;
    }

    /**
     * Render the game
     */
    render() {
        const ctx = this.ctx;

        // Clear canvas
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, this.width, this.height);

        // Draw background gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#16213e');
        gradient.addColorStop(1, '#0f3460');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.width, this.height);

        // Draw ground (scrolling)
        ctx.fillStyle = '#4ade80';
        // Only draw ground where visible
        const groundStart = Math.max(0, this.camera.x);
        const groundEnd = Math.min(this.worldWidth, this.camera.x + this.width);

        if (groundEnd > groundStart) {
            ctx.fillRect(0, this.groundY, this.width, this.height - this.groundY);
        }

        // Draw grass detail (scrolling)
        ctx.fillStyle = '#22c55e';
        const startX = Math.floor(this.camera.x / 20) * 20;
        for (let x = startX; x < this.camera.x + this.width; x += 20) {
            const drawX = x - this.camera.x;
            ctx.beginPath();
            ctx.moveTo(drawX, this.groundY);
            ctx.lineTo(drawX + 10, this.groundY - 15);
            ctx.lineTo(drawX + 20, this.groundY);
            ctx.fill();
        }

        // Draw entities (offset by camera)
        this.entities.forEach(entity => {
            // Temp save x, render, restore x
            const originalX = entity.x;
            entity.x -= this.camera.x;
            if (entity.x + entity.width > 0 && entity.x < this.width) {
                entity.render(ctx);
            }
            entity.x = originalX;
        });

        // Draw platforms
        this.platforms.forEach(p => p.render(ctx, this.camera.x));

        // Draw character (offset by camera)
        const charOriginalX = this.character.x;
        this.character.x -= this.camera.x;
        this.character.render(ctx);
        this.character.x = charOriginalX;

        // Draw HUD
        this.renderHUD();
    }

    /**
     * Render heads-up display
     */
    renderHUD() {
        const ctx = this.ctx;
        const level = this.levelManager.getCurrentLevel();

        // Level indicator
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px OpenDyslexic, Comic Sans MS, Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Level ${level.levelNumber}`, 20, 40);

        // Phase indicator
        ctx.font = '18px OpenDyslexic, Comic Sans MS, Arial';
        ctx.fillText(level.phase === LevelPhase.LEARNING ? 'Learning' : 'Practice', 20, 65);

        // Score
        ctx.textAlign = 'right';
        ctx.font = 'bold 24px OpenDyslexic, Comic Sans MS, Arial';
        ctx.fillText(`Score: ${this.score}`, this.width - 20, 40);

        // Progress
        ctx.textAlign = 'left';
        const collected = this.levelManager.collectedItems.length;
        const total = level.items.length;
        ctx.fillText(`${collected}/${total}`, 20, 90);

        // Current target in reinforcement
        if (level.phase === LevelPhase.REINFORCEMENT && this.currentTarget) {
            ctx.textAlign = 'center';
            ctx.font = 'bold 28px OpenDyslexic, Comic Sans MS, Arial';
            ctx.fillStyle = '#fbbf24';
            ctx.fillText(`Find: ${this.currentTarget}`, this.width / 2, 50);
        }
    }

    /**
     * Handle key down
     */
    handleKeyDown(e) {
        this.keys[e.key] = true;

        // Prevent scrolling with arrow keys and space
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
            e.preventDefault();
        }
    }

    /**
     * Handle key up
     */
    handleKeyUp(e) {
        this.keys[e.key] = false;
    }

    /**
     * Show level select screen
     */
    showLevelSelect() {
        this.ui.hideMenu();
        this.ui.showLevelSelect();
    }

    /**
     * Hide level select and return to menu
     */
    hideLevelSelect() {
        this.ui.hideLevelSelect();
        this.ui.showMenu();
    }

    /**
     * Select a specific level and start
     * @param {number} levelNumber - Level to start
     */
    async selectLevel(levelNumber) {
        this.ui.hideLevelSelect();

        // Update level in manager
        this.levelManager.currentLevelNumber = levelNumber;
        this.levelManager.currentLevel = new Level(levelNumber);
        this.levelManager.collectedItems = [];

        await this.startGame();
    }

    /**
     * Wait utility
     */
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    game.init();
});

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Game, GameState };
}
