/**
 * Physics System Tests
 * BDD tests for gravity, collision detection, and ground detection
 */

const { Physics, AABB } = require('../js/physics.js');

describe('Physics System', () => {

    describe('US-003: Gravity', () => {

        test('Given an object in the air, when update is called, then the object should fall', () => {
            // Arrange
            const physics = new Physics();
            const object = { x: 100, y: 100, vy: 0, grounded: false };

            // Act
            physics.applyGravity(object, 1 / 60);

            // Assert
            expect(object.vy).toBeGreaterThan(0); // Positive y is downward
        });

        test('Given gravity is applied over time, then velocity should increase', () => {
            // Arrange
            const physics = new Physics();
            const object = { x: 100, y: 100, vy: 0, grounded: false };

            // Act - apply gravity for multiple frames
            for (let i = 0; i < 10; i++) {
                physics.applyGravity(object, 1 / 60);
            }

            // Assert
            expect(object.vy).toBeGreaterThan(physics.gravity * (1 / 60));
        });

        test('Given an object on the ground, when gravity is applied, then it should not fall through', () => {
            // Arrange
            const physics = new Physics();
            const object = { x: 100, y: 500, vy: 0, grounded: true };
            const groundY = 500;

            // Act
            physics.applyGravity(object, 1 / 60);
            physics.enforceGround(object, groundY);

            // Assert
            expect(object.y).toBeLessThanOrEqual(groundY);
            expect(object.grounded).toBe(true);
        });
    });

    describe('US-004: Collision Detection (AABB)', () => {

        test('Given two overlapping rectangles, when checked for collision, then should return true', () => {
            // Arrange
            const boxA = new AABB(0, 0, 50, 50);
            const boxB = new AABB(25, 25, 50, 50);

            // Act
            const result = boxA.intersects(boxB);

            // Assert
            expect(result).toBe(true);
        });

        test('Given two non-overlapping rectangles, when checked for collision, then should return false', () => {
            // Arrange
            const boxA = new AABB(0, 0, 50, 50);
            const boxB = new AABB(100, 100, 50, 50);

            // Act
            const result = boxA.intersects(boxB);

            // Assert
            expect(result).toBe(false);
        });

        test('Given a rectangle touching another edge-to-edge, when checked, then should return true', () => {
            // Arrange
            const boxA = new AABB(0, 0, 50, 50);
            const boxB = new AABB(50, 0, 50, 50);

            // Act
            const result = boxA.intersects(boxB);

            // Assert
            expect(result).toBe(true);
        });
    });

    describe('US-004: Suction Range Detection', () => {

        test('Given an entity within suction range, when checked, then should return true', () => {
            // Arrange
            const physics = new Physics();
            const source = { x: 100, y: 100 };
            const target = { x: 150, y: 120 };
            const suctionRange = 100;

            // Act
            const result = physics.isWithinRange(source, target, suctionRange);

            // Assert
            expect(result).toBe(true);
        });

        test('Given an entity outside suction range, when checked, then should return false', () => {
            // Arrange
            const physics = new Physics();
            const source = { x: 100, y: 100 };
            const target = { x: 300, y: 300 };
            const suctionRange = 100;

            // Act
            const result = physics.isWithinRange(source, target, suctionRange);

            // Assert
            expect(result).toBe(false);
        });
    });

    describe('Ground Detection', () => {

        test('Given an object falling, when it reaches ground level, then grounded should be true', () => {
            // Arrange
            const physics = new Physics();
            // Object is already at ground level (y >= groundY triggers grounding)
            const object = { x: 100, y: 505, vy: 50, grounded: false };
            const groundY = 500;

            // Act
            physics.enforceGround(object, groundY);

            // Assert
            expect(object.grounded).toBe(true);
            expect(object.y).toBe(groundY);
            expect(object.vy).toBe(0);
        });
    });

    describe('Distance Calculation', () => {

        test('Given two points, when distance is calculated, then should return correct value', () => {
            // Arrange
            const physics = new Physics();
            const p1 = { x: 0, y: 0 };
            const p2 = { x: 3, y: 4 };

            // Act
            const distance = physics.getDistance(p1, p2);

            // Assert
            expect(distance).toBe(5); // 3-4-5 triangle
        });
    });
});
