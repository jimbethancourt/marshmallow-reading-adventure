/**
 * Camera System
 * Handles viewport scrolling and target tracking
 */

class Camera {
    constructor(width, height, worldWidth, worldHeight) {
        this.x = 0;
        this.y = 0;
        this.width = width;
        this.height = height;
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
    }

    /**
     * Follow a target entity
     * @param {Object} target - Entity to follow (must have x, y, width, height)
     * @param {number} lerp - Smoothing factor (0.1 is smooth, 1.0 is instant)
     */
    follow(target, lerp = 0.1) {
        // Calculate target center position
        const targetX = target.x + target.width / 2;

        // Calculate desired camera position (centered on target)
        let desiredX = targetX - this.width / 2;

        // Clamp to world bounds
        if (desiredX < 0) desiredX = 0;
        if (desiredX > this.worldWidth - this.width) {
            desiredX = this.worldWidth - this.width;
        }

        // Smoothly move camera
        this.x += (desiredX - this.x) * lerp;

        // Y follows ground/platforms logic later if needed, 
        // for now Y is fixed or simple follow
        // this.y = 0; 
    }
}

/**
 * Platform Entity
 * Solid ground or floating platform
 */
class Platform {
    constructor({ x, y, width, height, type = 'grass' }) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type; // 'grass', 'stone', 'cloud'
    }

    /**
     * Render the platform
     * @param {CanvasRenderingContext2D} ctx 
     * @param {number} cameraX - Camera offset
     */
    render(ctx, cameraX) {
        // Check if visible
        if (this.x - cameraX > ctx.canvas.width || this.x + this.width - cameraX < 0) {
            return;
        }

        const drawX = this.x - cameraX;

        if (this.type === 'grass') {
            // Main block
            ctx.fillStyle = '#4ade80';
            ctx.fillRect(drawX, this.y, this.width, this.height);

            // Grass top detail
            ctx.fillStyle = '#22c55e';
            ctx.fillRect(drawX, this.y, this.width, 10);

        } else if (this.type === 'stone') {
            ctx.fillStyle = '#64748b';
            ctx.fillRect(drawX, this.y, this.width, this.height);
            // Detail
            ctx.fillStyle = '#475569';
            ctx.fillRect(drawX, this.y + this.height - 10, this.width, 10);

        } else if (this.type === 'cloud') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(drawX, this.y, this.width, this.height);
        }
    }

    /**
     * Get bounding box
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Camera, Platform };
}
