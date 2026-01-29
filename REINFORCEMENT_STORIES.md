# Reinforcement Phase User Stories & BDD

## US-013: Reinforcement Phase Implementation
**As a** child learner
**I want** to practice what I just learned by finding specific items
**So that** I can reinforce my recognition of letters, blends, syllables, and words

### Acceptance Criteria (BDD)

```gherkin
Feature: Reinforcement Phase Transition

  Scenario: Transition from Learning to Reinforcement
    Given I am in the Learning Phase
    And I have collected all items for the current level
    When the Learning Phase completes
    Then the game should transition to the Reinforcement Phase
    And the Narrator should announce the change
    And the first Target item should be selected

  Scenario: Learning Phase with many items (Pagination/Respawn)
    Given the level has more items than fit in one screen (e.g. 26 letters)
    And I have collected the initial batch of items
    When the screen is cleared
    Then the game should spawn the remaining uncollected items
    And should NOT complete the Learning Phase until ALL items are collected
```

```gherkin
Feature: Reinforcement Gameplay

  Scenario: Target Announcement
    Given I am in the Reinforcement Phase
    When a new target is selected
    Then the Narrator should say "Find the [item]"
    And the target item should be spawned in the world
    And distractors (incorrect items) should be spawned in the world

  Scenario: Correct Selection
    Given the target is "B"
    When I consume the item "B"
    Then the Narrator should praise me
    And my score should increase
    And the next target should be selected

  Scenario: Incorrect Selection
    Given the target is "B"
    When I consume the item "C" (distractor)
    Then the Narrator should give encouraging feedback (e.g., "Not quite, try again")
    And the score should NOT increase
    And the target should remain "B"
    And the distractor "C" should disappear (but target remains)

  Scenario: Level Completion
    Given I am in the Reinforcement Phase
    And I have successfully found all targets
    When I consume the last target
    Then the Level Completion screen should appear
    And my final score should be displayed
```
