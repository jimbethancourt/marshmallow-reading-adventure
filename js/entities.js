/**
 * Entity System
 * Letters, blends, and words that can be consumed by the marshmallow
 */

/**
 * Base Entity class for floating collectibles
 */
class Entity {
    constructor(options = {}) {
        // Position
        this.x = options.x || 0;
        this.y = options.y || 0;
        this.baseY = this.y; // For floating animation

        // Velocity
        this.vx = 0;
        this.vy = 0;

        // Dimensions
        this.width = options.width || 60;
        this.height = options.height || 60;

        // State
        this.consumed = false;
        this.floatTime = Math.random() * Math.PI * 2; // Random phase for floating
        this.floatAmplitude = options.floatAmplitude || 10;
        this.floatSpeed = options.floatSpeed || 2;

        // Type identifier
        this.type = 'entity';
    }

    /**
     * Update entity position and animation
     * @param {number} deltaTime - Time since last frame in seconds
     */
    update(deltaTime) {
        // Floating animation
        this.floatTime += deltaTime * this.floatSpeed;
        this.y = this.baseY + Math.sin(this.floatTime) * this.floatAmplitude;

        // Apply velocity (from suction or other forces)
        this.x += this.vx * deltaTime;
        this.baseY += this.vy * deltaTime;

        // Apply friction to velocity
        this.vx *= 0.98;
        this.vy *= 0.98;
    }

    /**
     * Apply suction force toward a source
     * @param {Object} source - Source point { x, y }
     * @param {number} strength - Suction strength
     * @param {number} deltaTime - Time since last frame
     */
    applySuction(source, strength, deltaTime) {
        const dx = source.x - this.x;
        const dy = source.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            // Normalize and apply force
            const force = strength * deltaTime;
            this.vx += (dx / distance) * force;
            this.vy += (dy / distance) * force;
        }
    }

    /**
     * Mark entity as consumed
     */
    consume() {
        this.consumed = true;
    }

    /**
     * Check if entity is still active
     * @returns {boolean} True if active
     */
    isActive() {
        return !this.consumed;
    }

    /**
     * Get bounding box for collision detection
     * @returns {Object} Bounding box { x, y, width, height }
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    /**
     * Get center position
     * @returns {Object} Center { x, y }
     */
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    /**
     * Get display text for this entity
     * @returns {string} Display text
     */
    getDisplayText() {
        return '';
    }

    /**
     * Get syllables for pronunciation
     * @returns {string[]} Array of syllables
     */
    getSyllables() {
        return [this.getDisplayText()];
    }
}

/**
 * Letter Entity - Single letter
 */
class LetterEntity extends Entity {
    constructor(options = {}) {
        super(options);
        this.letter = options.letter || 'A';
        this.phoneme = options.phoneme || '';
        this.type = 'letter';
    }

    getDisplayText() {
        return this.letter;
    }

    /**
     * Render letter entity
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        if (this.consumed) return;

        ctx.save();

        // Background bubble
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(
            this.x + this.width / 2,
            this.y + this.height / 2,
            this.width / 2,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Letter
        ctx.fillStyle = '#e94560';
        ctx.font = 'bold 36px OpenDyslexic, Comic Sans MS, Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.letter, this.x + this.width / 2, this.y + this.height / 2);

        ctx.restore();
    }
}

/**
 * Blend Entity - Consonant blend
 */
class BlendEntity extends Entity {
    constructor(options = {}) {
        super(options);
        this.blend = options.blend || '';
        this.type = 'blend';
        this.width = options.width || 80; // Wider for two letters
    }

    getDisplayText() {
        return this.blend;
    }

    /**
     * Render blend entity
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        if (this.consumed) return;

        ctx.save();

        // Background bubble (oval for two letters)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.ellipse(
            this.x + this.width / 2,
            this.y + this.height / 2,
            this.width / 2,
            this.height / 2,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Blend text
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 32px OpenDyslexic, Comic Sans MS, Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.blend, this.x + this.width / 2, this.y + this.height / 2);

        ctx.restore();
    }
}

/**
 * Word Entity - Complete word with syllable data
 */
class WordEntity extends Entity {
    constructor(options = {}) {
        super(options);
        this.word = options.word || '';
        this.syllables = options.syllables || [this.word];
        this.isSightWord = options.isSightWord || false;
        this.type = 'word';

        // Adjust width based on word length
        this.width = options.width || Math.max(100, this.word.length * 25);
    }

    getDisplayText() {
        return this.word;
    }

    getSyllables() {
        return this.syllables;
    }

    /**
     * Render word entity
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        if (this.consumed) return;

        ctx.save();

        // Background bubble (rounded rectangle)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.roundRect(this.x, this.y, this.width, this.height, 15);
        ctx.fill();

        // Word text
        ctx.fillStyle = this.isSightWord ? '#fbbf24' : '#60a5fa';
        ctx.font = 'bold 28px OpenDyslexic, Comic Sans MS, Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.word, this.x + this.width / 2, this.y + this.height / 2);

        ctx.restore();
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Entity, LetterEntity, BlendEntity, WordEntity };
}
