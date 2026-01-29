# User Stories and BDD Acceptance Criteria

## Epic: Marshmallow Reading Adventure Game

---

## US-001: Game Initialization
**As a** child player  
**I want** the game to load quickly with friendly visuals  
**So that** I can start playing immediately and feel welcomed

### Acceptance Criteria (BDD)

```gherkin
Feature: Game Initialization

  Scenario: Game loads successfully
    Given I navigate to the game URL
    When the page finishes loading
    Then I should see the game canvas
    And I should see the marshmallow character
    And I should hear a friendly welcome narration

  Scenario: Game displays loading progress
    Given I navigate to the game URL
    When assets are loading
    Then I should see a loading indicator
    And the loading indicator should show progress
```

---

## US-002: Marshmallow Character Movement
**As a** child player  
**I want** to control a cute marshmallow character that can walk  
**So that** I can explore the game world

### Acceptance Criteria (BDD)

```gherkin
Feature: Marshmallow Walking

  Scenario: Move marshmallow left
    Given the game has started
    And the marshmallow is standing still
    When I press the left arrow key
    Then the marshmallow should move left
    And the walking animation should play

  Scenario: Move marshmallow right
    Given the game has started
    And the marshmallow is standing still
    When I press the right arrow key
    Then the marshmallow should move right
    And the walking animation should play

  Scenario: Stop marshmallow movement
    Given the marshmallow is walking
    When I release the arrow keys
    Then the marshmallow should stop moving
    And the idle animation should play
```

---

## US-003: Marshmallow Flying Mechanic
**As a** child player  
**I want** my marshmallow to fly into the air  
**So that** I can reach letters and words floating above

### Acceptance Criteria (BDD)

```gherkin
Feature: Marshmallow Flying

  Scenario: Marshmallow jumps/flies
    Given the game has started
    And the marshmallow is on the ground
    When I press the spacebar
    Then the marshmallow should rise into the air
    And the flying animation should play

  Scenario: Marshmallow descends after flying
    Given the marshmallow is in the air
    When I release the spacebar
    Then the marshmallow should gradually descend
    And gravity should pull the marshmallow down

  Scenario: Marshmallow maintains altitude while holding spacebar
    Given the marshmallow is in the air
    When I continue holding the spacebar
    Then the marshmallow should maintain or gain altitude
```

---

## US-004: Letter/Word Consumption Mechanic
**As a** child player  
**I want** my marshmallow to suck letters and words into its mouth  
**So that** I can collect and learn them

### Acceptance Criteria (BDD)

```gherkin
Feature: Suction Mechanic

  Scenario: Activate suction ability
    Given the marshmallow is near a letter
    When I press the S key
    Then the suction animation should play
    And nearby letters should be pulled toward the marshmallow

  Scenario: Consume a letter
    Given suction is active
    And a letter is within range
    When the letter reaches the marshmallow's mouth
    Then the letter should disappear
    And the freeze-display-pronounce sequence should start

  Scenario: Consume a word
    Given suction is active
    And a word is within range
    When the word reaches the marshmallow's mouth
    Then the word should disappear
    And the freeze-display-pronounce sequence should start
```

---

## US-005: Freeze-Display-Pronounce System
**As a** child learning to read  
**I want** the game to pause and show me the letter/word I consumed  
**So that** I can learn its appearance and sound

### Acceptance Criteria (BDD)

```gherkin
Feature: Freeze-Display-Pronounce

  Scenario: Game freezes on letter consumption
    Given I consume a letter
    When the consumption animation completes
    Then the game should pause
    And a large display of the letter should appear
    And the letter should use a dyslexic-friendly font

  Scenario: Letter is pronounced
    Given the game is frozen showing a letter
    When the display animation completes
    Then the letter sound should be pronounced audibly
    And the letter should be visually highlighted

  Scenario: Game resumes after pronunciation
    Given the letter has been pronounced
    When the pronunciation completes
    Then the game should resume automatically
    And the letter display should fade out
```

---

## US-006: Syllable Highlighting for Multi-Syllable Words
**As a** child learning to read  
**I want** words with multiple syllables to highlight each syllable  
**So that** I can understand how words are broken into sounds

### Acceptance Criteria (BDD)

```gherkin
Feature: Syllable Highlighting

  Scenario: Multi-syllable word display
    Given I consume the word "elephant"
    When the word is displayed
    Then the word should appear in large dyslexic-friendly font
    And the word should be divided into syllables: "el-e-phant"

  Scenario: Sequential syllable pronunciation
    Given a multi-syllable word is displayed
    When pronunciation begins
    Then the first syllable "el" should highlight
    And "el" should be pronounced
    Then the second syllable "e" should highlight
    And "e" should be pronounced
    Then the third syllable "phant" should highlight
    And "phant" should be pronounced

  Scenario: Single syllable word
    Given I consume the word "cat"
    When the word is displayed
    Then the whole word should highlight together
    And the word should be pronounced as one unit
```

---

## US-007: Voice Narration Guidance
**As a** child with different learning needs  
**I want** voice narration to guide me step-by-step  
**So that** I can understand how to play without reading instructions

### Acceptance Criteria (BDD)

```gherkin
Feature: Voice Narration

  Scenario: Welcome narration
    Given the game starts
    When the main menu appears
    Then a friendly voice should say "Welcome to Marshmallow Reading Adventure!"
    And the voice should explain how to start

  Scenario: Level introduction narration
    Given I start Level 1
    When the level begins
    Then the voice should explain the goal of the level
    And the voice should explain the controls

  Scenario: Learning phase instructions
    Given I am in a learning phase
    When a letter appears
    Then the voice should encourage me to eat the letter
    And the voice should praise me when I consume it
```

---

## US-008: Level 1 - Individual Letters
**As a** beginning reader  
**I want** to learn individual letters  
**So that** I can recognize letter shapes and sounds

### Acceptance Criteria (BDD)

```gherkin
Feature: Level 1 - Letters

  Scenario: Learning phase letters
    Given I start Level 1 Learning Phase
    When the level begins
    Then individual letters should float in the game
    And the letters should be A-Z in sequence
    And consuming each letter teaches its name and sound

  Scenario: Reinforcement phase letters
    Given I complete Level 1 Learning Phase
    When the Reinforcement Phase begins
    Then a voice should pronounce a target letter
    And multiple letters should float in the game
    And I should consume the correct letter

  Scenario: Correct letter consumed in reinforcement
    Given the voice said "Find the letter B"
    And the letters A, B, C are floating
    When I consume the letter B
    Then I should receive positive feedback
    And the next target letter should be announced
```

---

## US-009: Level 2 - Consonant Blends
**As a** developing reader  
**I want** to learn consonant blends  
**So that** I can recognize common letter combinations

### Acceptance Criteria (BDD)

```gherkin
Feature: Level 2 - Consonant Blends

  Scenario: Learning phase blends
    Given I start Level 2 Learning Phase
    When the level begins
    Then consonant blends should float: bl, br, ch, cl, cr, dr, fl, fr, gl, gr, pl, pr, sc, sk, sl, sm, sn, sp, st, sw, tr, tw, th, sh, wh
    And consuming each blend teaches its sound

  Scenario: Reinforcement phase blends
    Given I am in Level 2 Reinforcement Phase
    When a target blend is announced
    Then I should find and consume the matching blend
    And incorrect blends should give gentle feedback
```

---

## US-010: Level 3 - Syllables
**As a** progressing reader  
**I want** to learn syllables  
**So that** I can break words into smaller sound units

### Acceptance Criteria (BDD)

```gherkin
Feature: Level 3 - Syllables

  Scenario: Learning phase syllables
    Given I start Level 3 Learning Phase
    When the level begins
    Then common syllables should float in the game
    And consuming each syllable teaches its pronunciation

  Scenario: Building words from syllables
    Given I am in Level 3
    When the learning phase progresses
    Then I should learn how syllables combine to form words
```

---

## US-011: Level 4 - Word Division
**As an** advancing reader  
**I want** to learn how words divide into parts  
**So that** I can decode longer words independently

### Acceptance Criteria (BDD)

```gherkin
Feature: Level 4 - Word Division

  Scenario: Learning phase word division
    Given I start Level 4 Learning Phase
    When complete words appear
    Then each word should display with syllable divisions
    And pronunciation should highlight each syllable

  Scenario: Words appropriate for young children
    Given I am in Level 4
    When words appear in the game
    Then words should be common words for children up to 8 years old
    And words should include both sight words and decodable words
```

---

## US-012: Dyslexic-Friendly Font Display
**As a** child with dyslexia  
**I want** letters and words displayed in a dyslexic-friendly font  
**So that** I can read them more easily

### Acceptance Criteria (BDD)

```gherkin
Feature: Dyslexic-Friendly Display

  Scenario: Font selection
    Given a letter or word is displayed
    When rendered on screen
    Then the font should be OpenDyslexic or similar
    And letter spacing should be increased
    And line height should be generous

  Scenario: High contrast text
    Given text is displayed
    When the display appears
    Then text should have high contrast with background
    And text should be large enough to read easily
```

---

## US-013: Learning vs Reinforcement Phases
**As a** child learner  
**I want** each level to have a learning phase followed by a reinforcement phase  
**So that** I can first learn, then practice what I learned

### Acceptance Criteria (BDD)

```gherkin
Feature: Learning and Reinforcement Phases

  Scenario: Learning phase teaches new content
    Given I start a new level
    When I am in the Learning Phase
    Then new letters/blends/words should be introduced
    And each item should be pronounced when consumed
    And there is no wrong answer - all consumption is learning

  Scenario: Reinforcement phase tests knowledge
    Given I complete the Learning Phase
    When the Reinforcement Phase begins
    Then the voice should request specific items
    And I must find and consume the correct item
    And feedback should be given for correct/incorrect choices

  Scenario: Progress tracking
    Given I am in the Reinforcement Phase
    When I correctly identify items
    Then my progress should be tracked
    And I should be congratulated on completion
```

---

## US-014: Static Asset Architecture
**As a** developer  
**I want** the game to use only static assets  
**So that** it can be deployed on GitHub Pages

### Acceptance Criteria (BDD)

```gherkin
Feature: Static Deployment

  Scenario: No server-side dependencies
    Given the game codebase
    When deployed to GitHub Pages
    Then all functionality should work correctly
    And no server-side processing should be required

  Scenario: Web Speech API for audio
    Given audio pronunciation is needed
    When a letter or word should be spoken
    Then the browser's Web Speech API should be used
    And no pre-recorded audio files should be required
```

---

## Non-Functional Requirements

### NFR-001: Accessibility
- All controls should be usable with keyboard only
- Voice narration should guide all interactions
- Visual elements should have sufficient contrast
- Font size should be adjustable

### NFR-002: Performance
- Game should load within 5 seconds on average connection
- Frame rate should maintain 60fps on modern devices
- Animations should be smooth and not jarring

### NFR-003: Browser Compatibility
- Game should work on Chrome, Firefox, Safari, Edge
- Game should function on tablets and touchscreen devices
