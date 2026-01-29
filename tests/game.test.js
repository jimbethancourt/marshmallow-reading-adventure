/**
 * @jest-environment jsdom
 */
/**
 * Game Logic Tests
 * Tests for scoring and level mechanics
 */

// Mock global classes needed by Game
global.Character = jest.fn(() => ({
    width: 64, height: 64, update: jest.fn(), render: jest.fn()
}));
global.Physics = jest.fn(() => ({
    applyGravity: jest.fn(), enforceGround: jest.fn()
}));
global.LevelManager = jest.fn(() => ({
    getCurrentLevel: jest.fn(), collectedItems: [], collectItem: jest.fn()
}));
global.SpeechSystem = jest.fn();
global.Narrator = jest.fn(() => ({
    welcome: jest.fn().mockResolvedValue(),
    intro: jest.fn().mockResolvedValue()
}));
global.Level = jest.fn();

const { Game, GameState } = require('../js/game.js');
const { LevelPhase } = require('../js/levels.js');
const { WordEntity, BlendEntity, LetterEntity } = require('../js/entities.js');

// Expose globals for Game class
global.LevelPhase = LevelPhase;
global.WordEntity = WordEntity;
global.BlendEntity = BlendEntity;
global.LetterEntity = jest.fn(); // Mock LetterEntity as it's not exported/used in test logic but needed for Game

// Mock dependencies
global.Camera = jest.fn(() => ({
    follow: jest.fn()
}));
global.Platform = jest.fn(() => ({
    render: jest.fn()
}));

// Mock UIManager to avoid DOM calls in constructor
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

describe('Game Logic', () => {



    test('Given entity collected, when consumeEntity called, then score should increase', async () => {
        // Arrange
        const game = new Game();
        // UI is already mocked by class mock above

        game.speech = { pronounce: jest.fn().mockResolvedValue(), getPhoneticSound: jest.fn().mockReturnValue('A') };
        game.narrator = {
            praise: jest.fn().mockResolvedValue(),
            encourage: jest.fn().mockResolvedValue(),
            requestTarget: jest.fn().mockResolvedValue() // Added missing mock
        };

        game.levelManager = {
            collectItem: jest.fn(),
            getCurrentLevel: () => ({
                phase: LevelPhase.LEARNING,
                type: 'letter' // Added missing property
            })
        };

        const entity = {
            consume: jest.fn(),
            getDisplayText: () => 'A',
            getSyllables: () => ['A']
        };
        game.score = 0;

        // Act
        await game.consumeEntity(entity);

        // Assert
        expect(game.score).toBe(10);
    });

    test('Given level complete, when score shown, then completion modal should appear', async () => {
        // Arrange
        const game = new Game();
        // UI is already mocked

        game.speech = { pronounce: jest.fn().mockResolvedValue(), getPhoneticSound: jest.fn().mockReturnValue('A') };
        game.narrator = { praise: jest.fn().mockResolvedValue(), requestTarget: jest.fn().mockResolvedValue() };
        game.levelManager.getCurrentLevel = () => ({
            phase: LevelPhase.REINFORCEMENT,
            isComplete: () => true,
            items: [],
            getWordData: () => ({})
        });
        game.score = 100;

        // Act
        // Simulate completing the level
        await game.handleLevelProgress();

        // Assert
        expect(game.ui.showCompletion).toHaveBeenCalledWith(100);
        expect(game.state).toBe(GameState.COMPLETE);
    });
});
