/**
 * Physics System
 * Handles gravity, collision detection, and spatial calculations
 */

/**
 * Axis-Aligned Bounding Box for collision detection
 */
class AABB {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }

    /**
     * Check if this box intersects with another box
     * @param {AABB} other - The other bounding box
     * @returns {boolean} True if boxes overlap
     */
    intersects(other) {
        return (
            this.x <= other.x + other.width &&
            this.x + this.width >= other.x &&
            this.y <= other.y + other.height &&
            this.y + this.height >= other.y
        );
    }

    /**
     * Check if a point is inside this box
     * @param {number} px - Point x coordinate
     * @param {number} py - Point y coordinate
     * @returns {boolean} True if point is inside
     */
    containsPoint(px, py) {
        return (
            px >= this.x &&
            px <= this.x + this.width &&
            py >= this.y &&
            py <= this.y + this.height
        );
    }
}

/**
 * Physics engine for the game
 */
class Physics {
    constructor(options = {}) {
        this.gravity = options.gravity || 980; // pixels per second squared
        this.maxFallSpeed = options.maxFallSpeed || 600;
    }

    /**
     * Apply gravity to an object
     * @param {Object} object - Object with vy property
     * @param {number} deltaTime - Time since last frame in seconds
     */
    applyGravity(object, deltaTime, platforms = []) {
        if (!object.grounded) {
            object.vy += this.gravity * deltaTime;

            // Cap fall speed
            if (object.vy > this.maxFallSpeed) {
                object.vy = this.maxFallSpeed;
            }
        }

        // Check platform collisions if falling
        if (object.vy > 0 && platforms.length > 0) {
            const feetX = object.x + object.width / 2;
            const feetY = object.y + object.height;
            const nextFeetY = feetY + object.vy * deltaTime;

            for (const platform of platforms) {
                // Must be within horizontal bounds
                if (feetX >= platform.x && feetX <= platform.x + platform.width) {
                    // Check if passing through top edge
                    if (feetY <= platform.y && nextFeetY >= platform.y) {
                        object.y = platform.y - object.height;
                        object.vy = 0;
                        object.grounded = true;
                        return;
                    }
                }
            }
        }
    }

    /**
     * Enforce ground boundary
     * @param {Object} object - Object with y, vy, grounded properties
     * @param {number} groundY - Y position of ground
     */
    enforceGround(object, groundY, platforms = []) {
        // Check main ground
        if (object.y >= groundY) {
            object.y = groundY;
            object.vy = 0;
            object.grounded = true;
            return;
        }

        // Check if on a platform
        let onPlatform = false;
        if (object.grounded) {
            // Check if still supported by any platform or ground
            if (object.y === groundY) {
                onPlatform = true;
            } else {
                const feetX = object.x + object.width / 2;
                const feetY = object.y + object.height;

                for (const platform of platforms) {
                    if (Math.abs(platform.y - feetY) < 1 && // On correct Y level
                        feetX >= platform.x &&
                        feetX <= platform.x + platform.width) {
                        onPlatform = true;
                        break;
                    }
                }
            }

            if (!onPlatform) {
                object.grounded = false; // Walked off edge
            }
        }
    }

    /**
     * Calculate distance between two points
     * @param {Object} p1 - First point {x, y}
     * @param {Object} p2 - Second point {x, y}
     * @returns {number} Distance between points
     */
    getDistance(p1, p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * Check if target is within range of source
     * @param {Object} source - Source point {x, y}
     * @param {Object} target - Target point {x, y}
     * @param {number} range - Maximum distance
     * @returns {boolean} True if within range
     */
    isWithinRange(source, target, range) {
        return this.getDistance(source, target) <= range;
    }

    /**
     * Calculate direction from source to target (normalized)
     * @param {Object} source - Source point {x, y}
     * @param {Object} target - Target point {x, y}
     * @returns {Object} Normalized direction {x, y}
     */
    getDirection(source, target) {
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const distance = this.getDistance(source, target);

        if (distance === 0) {
            return { x: 0, y: 0 };
        }

        return {
            x: dx / distance,
            y: dy / distance
        };
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Physics, AABB };
}
