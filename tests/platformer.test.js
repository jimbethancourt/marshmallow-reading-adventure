/**
 * Platformer System Tests
 * Tests for Camera and Platform mechanics
 */

const { Camera, Platform } = require('../js/platformer.js');

describe('Platformer System', () => {

    describe('Camera', () => {
        test('Given target moves right, when follow is called, then camera x should increase', () => {
            // Arrange
            const camera = new Camera(800, 600, 2000, 600);
            const target = { x: 0, y: 0, width: 50, height: 50 };

            // Act
            target.x = 1000; // Move far right
            // Simulate multiple frames for lerp catchup
            for (let i = 0; i < 60; i++) camera.follow(target, 0.1);

            // Assert
            expect(camera.x).toBeGreaterThan(0);
        });

        test('Given camera at left edge, it should not go below 0', () => {
            // Arrange
            const camera = new Camera(800, 600, 2000, 600);
            const target = { x: 0, y: 0, width: 50, height: 50 };

            // Act
            camera.follow(target);

            // Assert
            expect(camera.x).toBe(0);
        });

        test('Given camera at right edge, it should clamp to world width', () => {
            // Arrange
            const camera = new Camera(800, 600, 2000, 600);
            const target = { x: 1950, y: 0, width: 50, height: 50 };

            // Act
            for (let i = 0; i < 60; i++) camera.follow(target, 1.0);

            // Assert
            expect(camera.x).toBe(2000 - 800); // 1200
        });
    });

    describe('Platform', () => {
        test('Given platform created, then it should report correct bounds', () => {
            // Arrange
            const platform = new Platform({ x: 100, y: 200, width: 300, height: 40 });

            // Act
            const bounds = platform.getBounds();

            // Assert
            expect(bounds.x).toBe(100);
            expect(bounds.y).toBe(200);
            expect(bounds.width).toBe(300);
            expect(bounds.height).toBe(40);
        });
    });
});
