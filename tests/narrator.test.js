/**
 * Narrator System Tests
 * BDD tests for voice narration guidance
 */

const { Narrator } = require('../js/narrator.js');

describe('Narrator System', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('US-007: Welcome Narration', () => {

        test('Given the game starts, when welcome is called, then greeting should be spoken', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.welcome();

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });

        test('Given welcome narration, then message should include game title', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.welcome();

            // Assert
            expect(global.SpeechSynthesisUtterance).toHaveBeenCalledWith(
                expect.stringContaining('Marshmallow')
            );
        });
    });

    describe('US-007: Level Introduction', () => {

        test('Given starting level 1, when introduceLevel is called, then level description is spoken', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.introduceLevel(1);

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });

        test('Given level 1, then narration should mention letters', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.introduceLevel(1);

            // Assert
            expect(global.SpeechSynthesisUtterance).toHaveBeenCalledWith(
                expect.stringContaining('letter')
            );
        });
    });

    describe('US-007: Control Instructions', () => {

        test('Given control explanation needed, when explainControls is called, then controls are explained', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.explainControls();

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });
    });

    describe('US-007: Encouragement', () => {

        test('Given correct answer, when praise is called, then encouragement is spoken', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.praise();

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });

        test('Given incorrect answer, when encourage is called, then supportive message is spoken', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.encourage();

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });
    });

    describe('US-008+: Reinforcement Phase', () => {

        test('Given reinforcement phase, when requestTarget is called, then target is announced', () => {
            // Arrange
            const narrator = new Narrator();

            // Act
            narrator.requestTarget('letter', 'B');

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
            expect(global.SpeechSynthesisUtterance).toHaveBeenCalledWith(
                expect.stringContaining('B')
            );
        });
    });

    describe('Narration Queue', () => {

        test('Given narrator, then it should have method to queue narrations', () => {
            // Arrange
            const narrator = new Narrator();

            // Assert
            expect(typeof narrator.say).toBe('function');
        });
    });
});
