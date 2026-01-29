/**
 * Speech System
 * Web Speech API wrapper for pronunciation and narration
 */

/**
 * Letter to phonetic sound mapping
 */
const LETTER_SOUNDS = {
    'A': 'ay',
    'B': 'buh',
    'C': 'kuh',
    'D': 'duh',
    'E': 'ee',
    'F': 'fff',
    'G': 'guh',
    'H': 'huh',
    'I': 'eye',
    'J': 'juh',
    'K': 'kuh',
    'L': 'lll',
    'M': 'mmm',
    'N': 'nnn',
    'O': 'oh',
    'P': 'puh',
    'Q': 'kwuh',
    'R': 'rrr',
    'S': 'sss',
    'T': 'tuh',
    'U': 'you',
    'V': 'vvv',
    'W': 'wuh',
    'X': 'ks',
    'Y': 'yuh',
    'Z': 'zzz'
};

/**
 * Blend to phonetic sound mapping
 */
const BLEND_SOUNDS = {
    'BL': 'buhl',
    'BR': 'bruh',
    'CH': 'chuh',
    'CL': 'kuhl',
    'CR': 'kruh',
    'DR': 'druh',
    'FL': 'fluh',
    'FR': 'fruh',
    'GL': 'gluh',
    'GR': 'gruh',
    'PL': 'pluh',
    'PR': 'pruh',
    'SC': 'skuh',
    'SK': 'skuh',
    'SL': 'sluh',
    'SM': 'smuh',
    'SN': 'snuh',
    'SP': 'spuh',
    'ST': 'stuh',
    'SW': 'swuh',
    'TR': 'truh',
    'TW': 'twuh',
    'TH': 'thuh',
    'SH': 'shhh',
    'WH': 'wuh',
    'CK': 'kuh',
    'NG': 'ing',
    'NK': 'ink'
};

/**
 * Speech synthesis wrapper
 */
class SpeechSystem {
    constructor(options = {}) {
        this.rate = options.rate || 0.8;
        this.pitch = options.pitch || 1.0;
        this.volume = options.volume || 1.0;
        this.voice = null;

        // Initialize voice when available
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
            // Prefer English voices
            this.voice = voices.find(v => v.lang.startsWith('en-')) || voices[0];
        };

        if (speechSynthesis.getVoices().length > 0) {
            loadVoices();
        } else {
            speechSynthesis.onvoiceschanged = loadVoices;
        }
    }

    /**
     * Pronounce a letter or word
     * @param {string} text - Text to pronounce
     * @returns {Promise} Resolves when speech ends
     */
    pronounce(text) {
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
     * Pronounce syllables sequentially with callbacks
     * @param {string[]} syllables - Array of syllables
     * @param {Function} onSyllableStart - Called when each syllable starts (index, syllable)
     * @returns {Promise} Resolves when all syllables spoken
     */
    async pronounceSyllables(syllables, onSyllableStart = () => { }) {
        for (let i = 0; i < syllables.length; i++) {
            onSyllableStart(i, syllables[i]);
            await this.pronounce(syllables[i]);
            // Small pause between syllables
            await this.wait(200);
        }
    }

    /**
     * Speak narration text (slower, clearer)
     * @param {string} text - Narration text
     * @returns {Promise} Resolves when speech ends
     */
    narrate(text) {
        return new Promise((resolve, reject) => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 0.85; // Slower for narration
            utterance.pitch = 1.0;
            utterance.volume = this.volume;
            if (this.voice) utterance.voice = this.voice;

            utterance.onend = () => resolve();
            utterance.onerror = (e) => reject(e);

            speechSynthesis.speak(utterance);
        });
    }

    /**
     * Get phonetic sound for a letter or blend
     * @param {string} text - Letter or blend
     * @returns {string} Phonetic sound
     */
    getPhoneticSound(text) {
        const upper = text.toUpperCase();
        return BLEND_SOUNDS[upper] || LETTER_SOUNDS[upper] || text;
    }

    /**
     * Cancel current speech
     */
    cancel() {
        speechSynthesis.cancel();
    }

    /**
     * Check if currently speaking
     * @returns {boolean} True if speaking
     */
    isSpeaking() {
        return speechSynthesis.speaking;
    }

    /**
     * Wait for specified duration
     * @param {number} ms - Milliseconds to wait
     * @returns {Promise} Resolves after duration
     */
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SpeechSystem, LETTER_SOUNDS };
}
