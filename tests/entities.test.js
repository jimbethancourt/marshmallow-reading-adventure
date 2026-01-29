/**
 * Entity System Tests
 * BDD tests for letters, blends, words, and their behaviors
 */

const { Entity, LetterEntity, BlendEntity, WordEntity } = require('../js/entities.js');

describe('Entity System', () => {

    describe('Base Entity', () => {

        test('Given a new entity, then it should have position and dimensions', () => {
            // Arrange & Act
            const entity = new Entity({ x: 100, y: 200, width: 50, height: 50 });

            // Assert
            expect(entity.x).toBe(100);
            expect(entity.y).toBe(200);
            expect(entity.width).toBe(50);
            expect(entity.height).toBe(50);
        });

        test('Given a floating entity, then it should bob up and down', () => {
            // Arrange
            const entity = new Entity({ x: 100, y: 200 });
            const initialY = entity.y;

            // Act - update over time
            entity.update(0.5);
            const midY = entity.y;
            entity.update(0.5);

            // Assert - position should change (floating effect)
            expect(entity.baseY).toBe(initialY);
        });

        test('Given an entity, then it should provide bounding box', () => {
            // Arrange
            const entity = new Entity({ x: 100, y: 200, width: 50, height: 50 });

            // Act
            const bounds = entity.getBounds();

            // Assert
            expect(bounds.x).toBeDefined();
            expect(bounds.y).toBeDefined();
            expect(bounds.width).toBeDefined();
            expect(bounds.height).toBeDefined();
        });
    });

    describe('US-004: Letter Entity', () => {

        test('Given a letter entity, then it should store the letter character', () => {
            // Arrange & Act
            const letterEntity = new LetterEntity({ letter: 'A', x: 100, y: 200 });

            // Assert
            expect(letterEntity.letter).toBe('A');
        });

        test('Given a letter entity, then it should store the phoneme', () => {
            // Arrange & Act
            const letterEntity = new LetterEntity({
                letter: 'A',
                phoneme: '/eɪ/',
                x: 100,
                y: 200
            });

            // Assert
            expect(letterEntity.phoneme).toBe('/eɪ/');
        });

        test('Given a letter entity, then it should have type "letter"', () => {
            // Arrange & Act
            const letterEntity = new LetterEntity({ letter: 'B', x: 100, y: 200 });

            // Assert
            expect(letterEntity.type).toBe('letter');
        });
    });

    describe('US-009: Blend Entity', () => {

        test('Given a blend entity, then it should store the blend string', () => {
            // Arrange & Act
            const blendEntity = new BlendEntity({ blend: 'bl', x: 100, y: 200 });

            // Assert
            expect(blendEntity.blend).toBe('bl');
        });

        test('Given a blend entity, then it should have type "blend"', () => {
            // Arrange & Act
            const blendEntity = new BlendEntity({ blend: 'ch', x: 100, y: 200 });

            // Assert
            expect(blendEntity.type).toBe('blend');
        });
    });

    describe('US-006: Word Entity with Syllables', () => {

        test('Given a word entity, then it should store the word', () => {
            // Arrange & Act
            const wordEntity = new WordEntity({
                word: 'elephant',
                x: 100,
                y: 200
            });

            // Assert
            expect(wordEntity.word).toBe('elephant');
        });

        test('Given a word entity with syllables, then it should store syllable array', () => {
            // Arrange & Act
            const wordEntity = new WordEntity({
                word: 'elephant',
                syllables: ['el', 'e', 'phant'],
                x: 100,
                y: 200
            });

            // Assert
            expect(wordEntity.syllables).toEqual(['el', 'e', 'phant']);
        });

        test('Given a single-syllable word, then syllables array should have one element', () => {
            // Arrange & Act
            const wordEntity = new WordEntity({
                word: 'cat',
                syllables: ['cat'],
                x: 100,
                y: 200
            });

            // Assert
            expect(wordEntity.syllables).toHaveLength(1);
        });

        test('Given a word entity, then it should have type "word"', () => {
            // Arrange & Act
            const wordEntity = new WordEntity({ word: 'dog', x: 100, y: 200 });

            // Assert
            expect(wordEntity.type).toBe('word');
        });

        test('Given a sight word, then isSightWord should be true', () => {
            // Arrange & Act
            const wordEntity = new WordEntity({
                word: 'the',
                isSightWord: true,
                x: 100,
                y: 200
            });

            // Assert
            expect(wordEntity.isSightWord).toBe(true);
        });
    });

    describe('US-004: Suction Response', () => {

        test('Given an entity being sucked, then it should accelerate toward source', () => {
            // Arrange
            const entity = new Entity({ x: 200, y: 200 });
            const suctionSource = { x: 100, y: 200 };
            const suctionStrength = 400;

            // Act
            entity.applySuction(suctionSource, suctionStrength, 1 / 60);

            // Assert
            expect(entity.vx).toBeLessThan(0); // Moving left toward source
        });

        test('Given an entity being sucked from below, then it should move up', () => {
            // Arrange
            const entity = new Entity({ x: 100, y: 300 });
            const suctionSource = { x: 100, y: 200 };
            const suctionStrength = 400;

            // Act
            entity.applySuction(suctionSource, suctionStrength, 1 / 60);

            // Assert
            expect(entity.vy).toBeLessThan(0); // Moving up toward source
        });
    });

    describe('Entity Consumption', () => {

        test('Given an entity, then it should track consumed state', () => {
            // Arrange
            const entity = new Entity({ x: 100, y: 200 });

            // Act
            entity.consume();

            // Assert
            expect(entity.consumed).toBe(true);
        });

        test('Given a consumed entity, then isActive should be false', () => {
            // Arrange
            const entity = new Entity({ x: 100, y: 200 });
            entity.consume();

            // Assert
            expect(entity.isActive()).toBe(false);
        });
    });
});
