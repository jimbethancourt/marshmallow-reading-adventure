/**
 * Character System Tests
 * BDD tests for marshmallow character movement, flying, and suction
 */

const { Character, CharacterState } = require('../js/character.js');

describe('Marshmallow Character', () => {

    describe('US-002: Movement - Walking', () => {

        test('Given the game started, when left arrow pressed, then marshmallow moves left', () => {
            // Arrange
            const character = new Character({ x: 100, y: 0 });

            // Act
            character.handleInput({ left: true });
            character.update(1 / 60);

            // Assert
            expect(character.x).toBeLessThan(100);
        });

        test('Given the game started, when right arrow pressed, then marshmallow moves right', () => {
            // Arrange
            const character = new Character({ x: 100, y: 0 });

            // Act
            character.handleInput({ right: true });
            character.update(1 / 60);

            // Assert
            expect(character.x).toBeGreaterThan(100);
        });

        test('Given marshmallow is walking, when arrow keys released, then marshmallow stops moving', () => {
            // Arrange
            const character = new Character({ x: 100, y: 0 });
            character.vx = 200; // Moving right

            // Act
            character.handleInput({}); // No keys pressed
            character.update(1 / 60);

            // Assert - velocity should decrease due to friction
            expect(Math.abs(character.vx)).toBeLessThan(200);
        });

        test('Given walking input, then walking animation state should be active', () => {
            // Arrange
            const character = new Character({ x: 100, y: 0 });

            // Act
            character.handleInput({ right: true });
            character.update(1 / 60);

            // Assert
            expect(character.state).toBe(CharacterState.WALKING);
        });

        test('Given no input, then idle animation state should be active', () => {
            // Arrange
            const character = new Character({ x: 100, y: 0 });
            character.grounded = true;

            // Act
            character.handleInput({});
            character.update(1 / 60);

            // Assert
            expect(character.state).toBe(CharacterState.IDLE);
        });
    });

    describe('US-003: Flying Mechanic', () => {

        test('Given marshmallow on ground, when spacebar pressed, then it rises', () => {
            // Arrange
            const character = new Character({ x: 100, y: 500 });
            character.grounded = true;

            // Act
            character.handleInput({ fly: true });
            character.update(1 / 60);

            // Assert
            expect(character.vy).toBeLessThan(0); // Negative y is upward
        });

        test('Given marshmallow in air, when spacebar released, then it descends', () => {
            // Arrange
            const character = new Character({ x: 100, y: 300 });
            character.grounded = false;
            character.vy = -100; // Moving up

            // Act
            character.handleInput({}); // Release spacebar
            character.applyGravity(1 / 60);

            // Assert - gravity should slow the upward motion
            expect(character.vy).toBeGreaterThan(-100);
        });

        test('Given spacebar held, then character should maintain or gain altitude', () => {
            // Arrange
            const character = new Character({ x: 100, y: 300 });
            character.grounded = false;

            // Act
            character.handleInput({ fly: true });
            character.update(1 / 60);

            // Assert
            expect(character.vy).toBeLessThan(0);
            expect(character.state).toBe(CharacterState.FLYING);
        });

        test('Given flying, then flying animation state should be active', () => {
            // Arrange
            const character = new Character({ x: 100, y: 300 });
            character.grounded = false;

            // Act
            character.handleInput({ fly: true });
            character.update(1 / 60);

            // Assert
            expect(character.state).toBe(CharacterState.FLYING);
        });
    });

    describe('US-004: Suction Ability', () => {

        test('Given suction key pressed, then suction should be active', () => {
            // Arrange
            const character = new Character({ x: 100, y: 300 });

            // Act
            character.handleInput({ suction: true });

            // Assert
            expect(character.suctionActive).toBe(true);
        });

        test('Given suction key released, then suction should be inactive', () => {
            // Arrange
            const character = new Character({ x: 100, y: 300 });
            character.suctionActive = true;

            // Act
            character.handleInput({ suction: false });

            // Assert
            expect(character.suctionActive).toBe(false);
        });

        test('Given suction active, then sucking state should be set', () => {
            // Arrange
            const character = new Character({ x: 100, y: 300 });
            character.grounded = true;

            // Act
            character.handleInput({ suction: true });
            character.update(1 / 60);

            // Assert
            expect(character.state).toBe(CharacterState.SUCKING);
        });

        test('Given character, then suction range should be defined', () => {
            // Arrange & Act
            const character = new Character({ x: 100, y: 300 });

            // Assert
            expect(character.suctionRange).toBeGreaterThan(0);
        });

        test('Given character, then suction strength should be defined', () => {
            // Arrange & Act
            const character = new Character({ x: 100, y: 300 });

            // Assert
            expect(character.suctionStrength).toBeGreaterThan(0);
        });
    });

    describe('Character Properties', () => {

        test('Given a new character, then it should have default position', () => {
            // Arrange & Act
            const character = new Character({ x: 100, y: 200 });

            // Assert
            expect(character.x).toBe(100);
            expect(character.y).toBe(200);
        });

        test('Given a new character, then it should have zero velocity', () => {
            // Arrange & Act
            const character = new Character({ x: 100, y: 200 });

            // Assert
            expect(character.vx).toBe(0);
            expect(character.vy).toBe(0);
        });

        test('Given a new character, then it should have dimensions', () => {
            // Arrange & Act
            const character = new Character({ x: 100, y: 200 });

            // Assert
            expect(character.width).toBeGreaterThan(0);
            expect(character.height).toBeGreaterThan(0);
        });

        test('Given a character, then it should provide bounding box for collision', () => {
            // Arrange
            const character = new Character({ x: 100, y: 200 });

            // Act
            const bounds = character.getBounds();

            // Assert
            expect(bounds.x).toBeDefined();
            expect(bounds.y).toBeDefined();
            expect(bounds.width).toBeDefined();
            expect(bounds.height).toBeDefined();
        });
    });

    describe('Facing Direction', () => {

        test('Given right movement, then character should face right', () => {
            // Arrange
            const character = new Character({ x: 100, y: 200 });

            // Act
            character.handleInput({ right: true });
            character.update(1 / 60);

            // Assert
            expect(character.facingRight).toBe(true);
        });

        test('Given left movement, then character should face left', () => {
            // Arrange
            const character = new Character({ x: 100, y: 200 });

            // Act
            character.handleInput({ left: true });
            character.update(1 / 60);

            // Assert
            expect(character.facingRight).toBe(false);
        });
    });
});
