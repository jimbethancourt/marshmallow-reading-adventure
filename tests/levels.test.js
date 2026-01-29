/**
 * Level System Tests
 * BDD tests for level progression and phase management
 */

const { LevelManager, Level, LevelPhase } = require('../js/levels.js');

describe('Level System', () => {

    describe('US-008: Level 1 - Letters', () => {

        test('Given Level 1, then it should contain all 26 letters', () => {
            // Arrange
            const level = new Level(1);

            // Assert
            expect(level.items.length).toBe(26);
        });

        test('Given Level 1, then type should be "letter"', () => {
            // Arrange
            const level = new Level(1);

            // Assert
            expect(level.type).toBe('letter');
        });
    });

    describe('US-009: Level 2 - Consonant Blends', () => {

        test('Given Level 2, then it should contain common consonant blends', () => {
            // Arrange
            const level = new Level(2);

            // Assert
            expect(level.items.length).toBeGreaterThan(10);
            expect(level.items).toContain('bl');
            expect(level.items).toContain('ch');
            expect(level.items).toContain('sh');
        });

        test('Given Level 2, then type should be "blend"', () => {
            // Arrange
            const level = new Level(2);

            // Assert
            expect(level.type).toBe('blend');
        });
    });

    describe('US-010: Level 3 - Syllables', () => {

        test('Given Level 3, then it should contain common syllables', () => {
            // Arrange
            const level = new Level(3);

            // Assert
            expect(level.items.length).toBeGreaterThan(10);
        });

        test('Given Level 3, then type should be "syllable"', () => {
            // Arrange
            const level = new Level(3);

            // Assert
            expect(level.type).toBe('syllable');
        });
    });

    describe('US-011: Level 4 - Word Division', () => {

        test('Given Level 4, then it should contain words with syllable data', () => {
            // Arrange
            const level = new Level(4);

            // Assert
            expect(level.items.length).toBeGreaterThan(10);
        });

        test('Given Level 4, then type should be "word"', () => {
            // Arrange
            const level = new Level(4);

            // Assert
            expect(level.type).toBe('word');
        });

        test('Given Level 4 words, then each word should have syllables defined', () => {
            // Arrange
            const level = new Level(4);
            const wordWithSyllables = level.getWordData(level.items[0]);

            // Assert
            expect(wordWithSyllables.syllables).toBeDefined();
            expect(Array.isArray(wordWithSyllables.syllables)).toBe(true);
        });
    });

    describe('US-013: Learning vs Reinforcement Phases', () => {

        test('Given a new level, then it should start in learning phase', () => {
            // Arrange
            const level = new Level(1);

            // Assert
            expect(level.phase).toBe(LevelPhase.LEARNING);
        });

        test('Given learning phase complete, when transition is called, then phase becomes reinforcement', () => {
            // Arrange
            const level = new Level(1);

            // Act
            level.transitionToReinforcement();

            // Assert
            expect(level.phase).toBe(LevelPhase.REINFORCEMENT);
        });

        test('Given reinforcement phase, then current target should be defined', () => {
            // Arrange
            const level = new Level(1);
            level.transitionToReinforcement();

            // Act
            const target = level.getCurrentTarget();

            // Assert
            expect(target).toBeDefined();
        });
    });

    describe('Level Manager', () => {

        test('Given a new game, then level manager should start at level 1', () => {
            // Arrange & Act
            const manager = new LevelManager();

            // Assert
            expect(manager.currentLevelNumber).toBe(1);
        });

        test('Given level complete, when advanceLevel is called, then next level starts', () => {
            // Arrange
            const manager = new LevelManager();

            // Act
            manager.advanceLevel();

            // Assert
            expect(manager.currentLevelNumber).toBe(2);
        });

        test('Given level manager, then it should track items collected', () => {
            // Arrange
            const manager = new LevelManager();

            // Act
            manager.collectItem('A');
            manager.collectItem('B');

            // Assert
            expect(manager.collectedItems).toContain('A');
            expect(manager.collectedItems).toContain('B');
        });

        test('Given all items collected, then learning phase should be complete', () => {
            // Arrange
            const manager = new LevelManager();
            const level = manager.getCurrentLevel();

            // Act - collect all items
            level.items.forEach(item => manager.collectItem(item));

            // Assert
            expect(manager.isLearningPhaseComplete()).toBe(true);
        });
    });
});
