/**
 * Narrator System
 * Voice guidance for game instructions and feedback
 */

/**
 * Level descriptions for narration
 */
const LEVEL_DESCRIPTIONS = {
    1: "Welcome to Level 1! Let's learn the letters of the alphabet. Fly around and eat each letter to learn its name and sound!",
    2: "Great job! Welcome to Level 2! Now we'll learn consonant blends - two letters that make a special sound together!",
    3: "Amazing progress! Level 3 is about syllables - the building blocks of words. Let's learn how to break words into parts!",
    4: "You're doing fantastic! Level 4 teaches word division. We'll learn how longer words are made of smaller parts!"
};

/**
 * Praise messages
 */
const PRAISE_MESSAGES = [
    "Great job!",
    "Excellent!",
    "You're amazing!",
    "Wonderful!",
    "Perfect!",
    "Super!",
    "Fantastic!",
    "Way to go!"
];

/**
 * Encouragement messages
 */
const ENCOURAGE_MESSAGES = [
    "Try again! You can do it!",
    "Keep trying! You're doing great!",
    "Almost! Give it another try!",
    "Don't give up! You've got this!"
];

/**
 * Narrator class for voice guidance
 */
class Narrator {
    constructor(options = {}) {
        this.rate = options.rate || 0.85;
        this.pitch = options.pitch || 1.0;
        this.volume = options.volume || 1.0;
        this.voice = null;

        // Initialize voice
        if (typeof speechSynthesis !== 'undefined') {
            this.initVoice();
        }
    }

    /**
     * Initialize preferred voice
     */
    initVoice() {
        const loadVoices = () => {
            const voices = speechSynthesis.getVoices();
            // Prefer friendly English voices
            this.voice = voices.find(v =>
                v.lang.startsWith('en-') && v.name.includes('Female')
            ) || voices.find(v => v.lang.startsWith('en-')) || voices[0];
        };

        if (speechSynthesis.getVoices().length > 0) {
            loadVoices();
        } else {
            speechSynthesis.onvoiceschanged = loadVoices;
        }
    }

    /**
     * Speak a message
     * @param {string} text - Text to speak
     * @returns {Promise} Resolves when speech ends
     */
    say(text) {
        return new Promise((resolve, reject) => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = this.rate;
            utterance.pitch = this.pitch;
            utterance.volume = this.volume;
            if (this.voice) utterance.voice = this.voice;

            utterance.onend = () => resolve();
            utterance.onerror = (e) => reject(e);

            speechSynthesis.speak(utterance);
        });
    }

    /**
     * Welcome message at game start
     */
    welcome() {
        return this.say("Welcome to Marshmallow Reading Adventure! I'm here to help you learn to read. Let's have fun!");
    }

    /**
     * Introduce a level
     * @param {number} levelNumber - Level number (1-4)
     */
    introduceLevel(levelNumber) {
        const description = LEVEL_DESCRIPTIONS[levelNumber] || `Welcome to Level ${levelNumber}!`;
        return this.say(description);
    }

    /**
     * Explain game controls
     */
    explainControls() {
        return this.say(
            "Use the arrow keys to move left and right. " +
            "Press the spacebar to fly up into the air. " +
            "Press S to suck letters and words into your mouth. " +
            "Now let's start learning!"
        );
    }

    /**
     * Praise for correct answer
     */
    praise() {
        const message = PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
        return this.say(message);
    }

    /**
     * Encourage after incorrect answer
     */
    encourage() {
        const message = ENCOURAGE_MESSAGES[Math.floor(Math.random() * ENCOURAGE_MESSAGES.length)];
        return this.say(message);
    }

    /**
     * Request a specific target in reinforcement phase
     * @param {string} type - Type of target (letter, blend, word)
     * @param {string} target - The target to find
     */
    requestTarget(type, target) {
        let message;
        switch (type) {
            case 'letter':
                message = `Can you find the letter ${target}?`;
                break;
            case 'blend':
                message = `Find the blend ${target}!`;
                break;
            case 'word':
                message = `Can you find the word ${target}?`;
                break;
            default:
                message = `Find ${target}!`;
        }
        return this.say(message);
    }

    /**
     * Announce phase transition
     * @param {string} phase - 'learning' or 'reinforcement'
     */
    announcePhase(phase) {
        if (phase === 'learning') {
            return this.say("Time to learn! Eat all the letters to learn their sounds!");
        } else {
            return this.say("Now let's practice! Listen carefully and find the right one!");
        }
    }

    /**
     * Cancel current speech
     */
    cancel() {
        speechSynthesis.cancel();
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Narrator, LEVEL_DESCRIPTIONS, PRAISE_MESSAGES, ENCOURAGE_MESSAGES };
}
