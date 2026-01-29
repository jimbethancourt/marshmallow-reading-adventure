/**
 * Marshmallow Character
 * Main playable character with walking, flying, and suction abilities
 */

/**
 * Character states for animation
 */
const CharacterState = {
    IDLE: 'idle',
    WALKING: 'walking',
    FLYING: 'flying',
    SUCKING: 'sucking',
    CONSUMING: 'consuming'
};

/**
 * Marshmallow character class
 */
class Character {
    constructor(options = {}) {
        // Position
        this.x = options.x || 0;
        this.y = options.y || 0;

        // Velocity
        this.vx = 0;
        this.vy = 0;

        // Dimensions
        this.width = options.width || 64;
        this.height = options.height || 64;

        // Physics properties
        this.speed = options.speed || 300;
        this.flyForce = options.flyForce || 600;
        this.gravity = options.gravity || 980;
        this.maxFallSpeed = options.maxFallSpeed || 600;
        this.friction = options.friction || 0.85;

        // Suction properties
        this.suctionActive = false;
        this.suctionRange = options.suctionRange || 150;
        this.suctionStrength = options.suctionStrength || 400;

        // State
        this.state = CharacterState.IDLE;
        this.grounded = false;
        this.facingRight = true;

        // Animation
        this.animationFrame = 0;
        this.animationTimer = 0;

        // Input state
        this.input = {};
    }

    /**
     * Handle input from keyboard/controller
     * @param {Object} input - Input state { left, right, fly, suction }
     */
    handleInput(input) {
        this.input = input;

        // Update suction state directly from input
        this.suctionActive = !!input.suction;
    }

    /**
     * Update character state
     * @param {number} deltaTime - Time since last frame in seconds
     */
    update(deltaTime) {
        // Handle horizontal movement
        if (this.input.left) {
            this.vx = -this.speed;
            this.facingRight = false;
        } else if (this.input.right) {
            this.vx = this.speed;
            this.facingRight = true;
        } else {
            // Apply friction when no input
            this.vx *= this.friction;
            if (Math.abs(this.vx) < 1) {
                this.vx = 0;
            }
        }

        // Handle flying
        if (this.input.fly) {
            this.vy = -this.flyForce * deltaTime * 10;
            this.grounded = false;
        }

        // Apply gravity when not flying
        if (!this.input.fly && !this.grounded) {
            this.applyGravity(deltaTime);
        }

        // Update position
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;

        // Update state for animation
        this.updateState();
    }

    /**
     * Apply gravity to character
     * @param {number} deltaTime - Time since last frame
     */
    applyGravity(deltaTime) {
        this.vy += this.gravity * deltaTime;
        if (this.vy > this.maxFallSpeed) {
            this.vy = this.maxFallSpeed;
        }
    }

    /**
     * Update character state based on current conditions
     */
    updateState() {
        if (this.suctionActive) {
            this.state = CharacterState.SUCKING;
        } else if (!this.grounded && (this.input.fly || this.vy < 0)) {
            this.state = CharacterState.FLYING;
        } else if (Math.abs(this.vx) > 10) {
            this.state = CharacterState.WALKING;
        } else {
            this.state = CharacterState.IDLE;
        }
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
     * Get center position (for suction calculations)
     * @returns {Object} Center point { x, y }
     */
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }

    /**
     * Get mouth position (where entities are consumed)
     * @returns {Object} Mouth position { x, y }
     */
    getMouthPosition() {
        return {
            x: this.facingRight ? this.x + this.width : this.x,
            y: this.y + this.height / 2
        };
    }

    /**
     * Render character to canvas
     * @param {CanvasRenderingContext2D} ctx - Canvas context
     */
    render(ctx) {
        ctx.save();

        // Draw marshmallow body (placeholder - will be replaced with sprite)
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();

        // Rounded rectangle for marshmallow shape
        const radius = 15;
        ctx.roundRect(this.x, this.y, this.width, this.height, radius);
        ctx.fill();

        // Draw face
        ctx.fillStyle = '#333333';

        // Eyes
        const eyeY = this.y + this.height * 0.35;
        const eyeOffset = this.facingRight ? 0.35 : 0.65;
        ctx.beginPath();
        ctx.arc(this.x + this.width * eyeOffset, eyeY, 5, 0, Math.PI * 2);
        ctx.arc(this.x + this.width * (1 - eyeOffset + 0.3), eyeY, 5, 0, Math.PI * 2);
        ctx.fill();

        // Mouth (open when sucking)
        if (this.suctionActive) {
            ctx.beginPath();
            ctx.arc(
                this.facingRight ? this.x + this.width - 5 : this.x + 5,
                this.y + this.height * 0.55,
                12,
                0,
                Math.PI * 2
            );
            ctx.fill();
        } else {
            // Smile
            ctx.beginPath();
            ctx.arc(
                this.x + this.width / 2,
                this.y + this.height * 0.55,
                10,
                0,
                Math.PI
            );
            ctx.stroke();
        }

        ctx.restore();
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Character, CharacterState };
}
