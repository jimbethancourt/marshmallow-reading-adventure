/**
 * Speech System Tests
 * BDD tests for Web Speech API wrapper and pronunciation
 */

const { SpeechSystem } = require('../js/speech.js');

describe('Speech System', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('US-005: Letter Pronunciation', () => {

        test('Given a letter, when pronounce is called, then speech synthesis should speak', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            speech.pronounce('A');

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });

        test('Given a letter, when pronounce is called, then utterance should contain the letter', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            speech.pronounce('B');

            // Assert
            expect(global.SpeechSynthesisUtterance).toHaveBeenCalledWith(
                expect.stringContaining('B')
            );
        });
    });

    describe('US-005: Word Pronunciation', () => {

        test('Given a word, when pronounce is called, then the word should be spoken', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            speech.pronounce('elephant');

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });
    });

    describe('US-006: Syllable Pronunciation', () => {

        test('Given syllables array, when pronounceSyllables is called, then it should return a promise', () => {
            // Arrange
            const speech = new SpeechSystem();
            const syllables = ['el', 'e', 'phant'];

            // Act
            const result = speech.pronounceSyllables(syllables);

            // Assert
            expect(result).toBeInstanceOf(Promise);
        });

        test('Given syllables, when pronounceSyllables is called, then onSyllableStart callback should be invoked', () => {
            // Arrange
            const speech = new SpeechSystem();
            const syllables = ['cat'];
            const onSyllableStart = jest.fn();

            // Act - start the pronunciation (don't await since mock won't complete)
            speech.pronounceSyllables(syllables, onSyllableStart);

            // Assert - callback should have been called synchronously
            expect(onSyllableStart).toHaveBeenCalledWith(0, 'cat');
        });
    });

    describe('US-007: Voice Narration', () => {

        test('Given narration text, when narrate is called, then it should speak', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            speech.narrate('Welcome to the game!');

            // Assert
            expect(global.speechSynthesis.speak).toHaveBeenCalled();
        });

        test('Given narration, when narrate is called, then it should use slower rate', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            speech.narrate('Welcome to the game!');

            // Assert
            const utterance = global.SpeechSynthesisUtterance.mock.results[0].value;
            expect(utterance.rate).toBeLessThanOrEqual(0.9);
        });
    });

    describe('Speech Control', () => {

        test('Given speech in progress, when cancel is called, then synthesis should stop', () => {
            // Arrange
            const speech = new SpeechSystem();
            speech.pronounce('test');

            // Act
            speech.cancel();

            // Assert
            expect(global.speechSynthesis.cancel).toHaveBeenCalled();
        });

        test('Given speech system, then it should report if currently speaking', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Assert
            expect(typeof speech.isSpeaking()).toBe('boolean');
        });
    });

    describe('Phonetic Sound Mapping', () => {

        test('Given a letter, then getPhoneticSound should return phonetic sound', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            const sound = speech.getPhoneticSound('B');

            // Assert
            expect(sound).toBe('buh');
        });

        test('Given a blend, then getPhoneticSound should return phonetic blend sound', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            const sound = speech.getPhoneticSound('bl');

            // Assert
            expect(sound).toBe('buhl');
        });

        test('Given unknown text, then getPhoneticSound should return original text', () => {
            // Arrange
            const speech = new SpeechSystem();

            // Act
            const sound = speech.getPhoneticSound('xyz');

            // Assert
            expect(sound).toBe('xyz');
        });
    });
});
