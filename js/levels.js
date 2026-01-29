/**
 * Level System
 * Level definitions, progression, and phase management
 */

/**
 * Level phases
 */
const LevelPhase = {
    LEARNING: 'learning',
    REINFORCEMENT: 'reinforcement'
};

/**
 * All 26 letters
 */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Common consonant blends
 */
const BLENDS = [
    'bl', 'br', 'ch', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr',
    'pl', 'pr', 'sc', 'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sw',
    'tr', 'tw', 'th', 'sh', 'wh', 'ck', 'ng', 'nk'
];

/**
 * Common syllables
 */
const SYLLABLES = [
    'at', 'an', 'ap', 'am', 'ag',
    'et', 'en', 'ed', 'ell',
    'it', 'in', 'ip', 'ig', 'ill',
    'ot', 'op', 'og', 'ock',
    'ut', 'un', 'up', 'ug', 'uck',
    'ing', 'ang', 'ong', 'ung',
    'tion', 'sion'
];

/**
 * Words with syllable divisions for Level 4
 * Includes sight words and decodable words common for ages 4-8
 */
const WORDS = {
    sightWords: [
        { word: 'the', syllables: ['the'] },
        { word: 'and', syllables: ['and'] },
        { word: 'you', syllables: ['you'] },
        { word: 'said', syllables: ['said'] },
        { word: 'was', syllables: ['was'] },
        { word: 'are', syllables: ['are'] },
        { word: 'have', syllables: ['have'] },
        { word: 'they', syllables: ['they'] },
        { word: 'come', syllables: ['come'] },
        { word: 'some', syllables: ['some'] },
        { word: 'from', syllables: ['from'] },
        { word: 'were', syllables: ['were'] },
        { word: 'what', syllables: ['what'] },
        { word: 'would', syllables: ['would'] },
        { word: 'there', syllables: ['there'] }
    ],
    decodableWords: [
        { word: 'cat', syllables: ['cat'] },
        { word: 'dog', syllables: ['dog'] },
        { word: 'run', syllables: ['run'] },
        { word: 'jump', syllables: ['jump'] },
        { word: 'play', syllables: ['play'] },
        { word: 'happy', syllables: ['hap', 'py'] },
        { word: 'sunny', syllables: ['sun', 'ny'] },
        { word: 'rabbit', syllables: ['rab', 'bit'] },
        { word: 'kitten', syllables: ['kit', 'ten'] },
        { word: 'basket', syllables: ['bas', 'ket'] },
        { word: 'elephant', syllables: ['el', 'e', 'phant'] },
        { word: 'butterfly', syllables: ['but', 'ter', 'fly'] },
        { word: 'beautiful', syllables: ['beau', 'ti', 'ful'] },
        { word: 'family', syllables: ['fam', 'i', 'ly'] },
        { word: 'together', syllables: ['to', 'geth', 'er'] }
    ]
};

/**
 * Level class
 */
class Level {
    constructor(levelNumber) {
        this.levelNumber = levelNumber;
        this.phase = LevelPhase.LEARNING;
        this.items = [];
        this.type = '';
        this.wordData = {};
        this.targetIndex = 0;
        this.targetsCompleted = 0;

        this.initLevel();
    }

    /**
     * Initialize level content based on level number
     */
    initLevel() {
        switch (this.levelNumber) {
            case 1:
                this.type = 'letter';
                this.items = [...LETTERS];
                break;
            case 2:
                this.type = 'blend';
                this.items = [...BLENDS];
                break;
            case 3:
                this.type = 'syllable';
                this.items = [...SYLLABLES];
                break;
            case 4:
                this.type = 'word';
                this.items = [];
                // Combine sight words and decodable words
                [...WORDS.sightWords, ...WORDS.decodableWords].forEach(w => {
                    this.items.push(w.word);
                    this.wordData[w.word] = {
                        syllables: w.syllables,
                        isSightWord: WORDS.sightWords.some(sw => sw.word === w.word)
                    };
                });
                break;
            default:
                this.type = 'letter';
                this.items = [...LETTERS];
        }

        // Shuffle items for variety
        this.shuffleArray(this.items);
    }

    /**
     * Fisher-Yates shuffle
     * @param {Array} array - Array to shuffle
     */
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    /**
     * Get word data for Level 4
     * @param {string} word - Word to get data for
     * @returns {Object} Word data with syllables
     */
    getWordData(word) {
        return this.wordData[word] || { syllables: [word], isSightWord: false };
    }

    /**
     * Transition to reinforcement phase
     */
    transitionToReinforcement() {
        this.phase = LevelPhase.REINFORCEMENT;
        this.targetIndex = 0;
        this.shuffleArray(this.items); // Re-shuffle for reinforcement
    }

    /**
     * Get current target for reinforcement phase
     * @returns {string} Current target item
     */
    getCurrentTarget() {
        return this.items[this.targetIndex];
    }

    /**
     * Move to next target in reinforcement
     * @returns {boolean} True if more targets, false if complete
     */
    nextTarget() {
        this.targetIndex++;
        this.targetsCompleted++;
        return this.targetIndex < this.items.length;
    }

    /**
     * Check if level is complete
     * @returns {boolean} True if all targets completed
     */
    isComplete() {
        return this.phase === LevelPhase.REINFORCEMENT &&
            this.targetIndex >= this.items.length;
    }
}

/**
 * Level Manager - handles progression through levels
 */
class LevelManager {
    constructor() {
        this.currentLevelNumber = 1;
        this.currentLevel = new Level(1);
        this.collectedItems = [];
        this.totalItems = 0;
    }

    /**
     * Get current level
     * @returns {Level} Current level
     */
    getCurrentLevel() {
        return this.currentLevel;
    }

    /**
     * Collect an item (letter, blend, syllable, word)
     * @param {string} item - Item collected
     */
    collectItem(item) {
        if (!this.collectedItems.includes(item)) {
            this.collectedItems.push(item);
        }
    }

    /**
     * Check if learning phase is complete (all items collected)
     * @returns {boolean} True if all items collected
     */
    isLearningPhaseComplete() {
        const level = this.getCurrentLevel();
        return level.items.every(item => this.collectedItems.includes(item));
    }

    /**
     * Advance to next level
     */
    advanceLevel() {
        if (this.currentLevelNumber < 4) {
            this.currentLevelNumber++;
            this.currentLevel = new Level(this.currentLevelNumber);
            this.collectedItems = [];
        }
    }

    /**
     * Reset to level 1
     */
    reset() {
        this.currentLevelNumber = 1;
        this.currentLevel = new Level(1);
        this.collectedItems = [];
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LevelManager, Level, LevelPhase, LETTERS, BLENDS, SYLLABLES, WORDS };
}
