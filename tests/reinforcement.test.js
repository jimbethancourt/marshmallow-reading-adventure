/**
 * @jest-environment jsdom
 */

// Mock global classes needed by Game
global.Character = jest.fn(() => ({
    width: 64, height: 64, update: jest.fn(), render: jest.fn(),
    handleInput: jest.fn(), getMouthPosition: jest.fn(), getBounds: jest.fn()
}));
global.Physics = jest.fn(() => ({
    applyGravity: jest.fn(), enforceGround: jest.fn(), isWithinRange: jest.fn()
}));
global.SpeechSystem = jest.fn(() => ({
    pronounce: jest.fn().mockResolvedValue(),
    pronounceSyllables: jest.fn().mockResolvedValue(),
    getPhoneticSound: jest.fn().mockReturnValue('A')
}));
global.Narrator = jest.fn(() => ({
    welcome: jest.fn().mockResolvedValue(),
    introduceLevel: jest.fn().mockResolvedValue(),
    explainControls: jest.fn().mockResolvedValue(),
    announcePhase: jest.fn().mockResolvedValue(),
    requestTarget: jest.fn().mockResolvedValue(),
    praise: jest.fn().mockResolvedValue(),
    encourage: jest.fn().mockResolvedValue()
}));
global.Camera = jest.fn(() => ({
    follow: jest.fn()
}));
global.Platform = jest.fn(() => ({
    render: jest.fn()
}));
global.UIManager = jest.fn(() => ({
    setupButtonHandlers: jest.fn(),
    updateLoading: jest.fn(),
    hideLoading: jest.fn(),
    showMenu: jest.fn(),
    hideMenu: jest.fn(),
    showDisplay: jest.fn(),
    hideDisplay: jest.fn(),
    highlightSyllable: jest.fn(),
    showCompletion: jest.fn(),
    hideCompletion: jest.fn()
}));

const { Game, GameState } = require('../js/game.js');
const { LevelManager, Level, LevelPhase } = require('../js/levels.js');
const { LetterEntity, WordEntity, BlendEntity } = require('../js/entities.js');

// Mock Entities
global.LetterEntity = class {
    constructor(props) {
        this.letter = props.letter;
        this.x = props.x;
        this.y = props.y;
        this.width = 30; this.height = 30;
        this.active = true;
    }
    isActive() { return this.active; }
    update() { }
    render() { }
    consume() { this.active = false; }
    getDisplayText() { return this.letter; }
    getSyllables() { return [this.letter]; }
    getBounds() { return { x: this.x, y: this.y, width: 30, height: 30 }; }
    getCenter() { return { x: this.x + 15, y: this.y + 15 }; }
    applySuction() { }
};

global.WordEntity = class {
    constructor(props) {
        this.word = props.word;
        this.active = true;
    }
    isActive() { return this.active; }
    consume() { this.active = false; }
    getDisplayText() { return this.word; }
    getSyllables() { return [this.word]; }
};

describe('Reinforcement Phase & Level Logic', () => {
    let game;

    beforeEach(() => {
        game = new Game();
        // Reset LevelManager manually since it's instantiated in Game constructor
        game.levelManager = new LevelManager();
        // Override speech/narrator with jest mocks for tracking
        game.speech = new global.SpeechSystem();
        game.narrator = new global.Narrator();
    });

    test('Learning Phase: Should spawn UNCOLLECTED items when respawning entities', async () => {
        // Setup a level with many items (Letter level has 26)
        game.levelManager.currentLevel = new Level(1); // Letters A-Z
        const level = game.levelManager.getCurrentLevel();

        // Simulate that we have already collected the first 20 items (A-T)
        // LETTERS are A-Z. slice(0, 20) is A-T.
        const firstBatch = level.items.slice(0, 20);
        firstBatch.forEach(item => game.levelManager.collectItem(item));

        // Ensure we are still in Learning Phase
        expect(level.phase).toBe(LevelPhase.LEARNING);
        expect(game.levelManager.isLearningPhaseComplete()).toBe(false);

        // Act: Spawn entities
        game.spawnLevelEntities();

        // Assert: The spawned entities should include the REMAINING items (U-Z)
        // and NOT the items we already collected.
        const spawnedLetters = game.entities.map(e => e.letter);

        // We expect at least the remaining items to be present
        const remainingItems = level.items.slice(20);
        remainingItems.forEach(item => {
            expect(spawnedLetters).toContain(item);
        });

        // We expect NONE of the already collected items
        firstBatch.forEach(item => {
            expect(spawnedLetters).not.toContain(item);
        });
    });

    test('Transition to Reinforcement Phase after collecting ALL items', async () => {
        game.levelManager.currentLevel = new Level(1);
        const level = game.levelManager.getCurrentLevel();

        // Mock that we collect ALL items
        level.items.forEach(item => game.levelManager.collectItem(item));

        // Force entities to empty to trigger progress check
        game.entities = [];

        // Act
        await game.handleLevelProgress();

        // Assert
        expect(level.phase).toBe(LevelPhase.REINFORCEMENT);
        expect(game.narrator.announcePhase).toHaveBeenCalledWith('reinforcement');
        expect(game.narrator.requestTarget).toHaveBeenCalled();
    });

    test('Reinforcement Phase: Should transition to NEXT target after correct collection', async () => {
        game.levelManager.currentLevel = new Level(1);
        const level = game.levelManager.getCurrentLevel();
        level.phase = LevelPhase.REINFORCEMENT;
        level.items = ['A', 'B', 'C']; // Simplified item list for test
        level.targetIndex = 0;
        game.currentTarget = 'A';

        // Fake entity for 'A'
        const entityA = new global.LetterEntity({ letter: 'A', x: 0, y: 0 });

        // Act: Consume 'A'
        await game.consumeEntity(entityA);

        // Assert
        expect(game.narrator.praise).toHaveBeenCalled();
        expect(game.score).toBeGreaterThan(0);

        // Check internal state directly
        // Note: consumeEntity calls handleLevelProgress implicitly via game loop usually, 
        // but here we just called consumeEntity. 
        // Wait, consumeEntity does NOT call handleLevelProgress. 
        // handleLevelProgress is called in update() when entities are empty.

        // We need to simulate that the entity was removed and now we check progress
        game.entities = []; // clear entities
        await game.handleLevelProgress();

        // Now we expect next target
        expect(level.targetIndex).toBe(1);
        expect(level.getCurrentTarget()).toBe('B');
        expect(game.currentTarget).toBe('B');
        expect(game.narrator.requestTarget).toHaveBeenCalledWith('letter', 'B');
    });

    test('Reinforcement Phase: Incorrect collection should NOT advance target', async () => {
        game.levelManager.currentLevel = new Level(1);
        const level = game.levelManager.getCurrentLevel();
        level.phase = LevelPhase.REINFORCEMENT;
        level.items = ['A', 'B'];
        level.targetIndex = 0;
        game.currentTarget = 'A';

        const entityB = new global.LetterEntity({ letter: 'B', x: 0, y: 0 }); // Distractor
        const initialScore = 0;
        game.score = initialScore;

        // Act
        await game.consumeEntity(entityB);

        // Assert
        expect(game.narrator.encourage).toHaveBeenCalled();
        expect(game.score).toBe(initialScore); // No points for wrong answer

        // Target should still be A
        expect(level.targetIndex).toBe(0);

        // Even if we check progress (though normally we wouldn't until empty)
        // If we did, it should not advance. But strictly speak consumeEntity logic handles the feedback.
    });
});
