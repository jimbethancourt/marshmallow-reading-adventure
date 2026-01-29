# Marshmallow Reading Adventure 🍡

An educational platformer game that teaches reading to children (ages 4-8), including those with dyslexia. Features an adorable marshmallow character that learns letters, blends, syllables, and words through fun gameplay!

## 🎮 How to Play

### Controls
- **← → Arrow Keys**: Move left and right
- **Spacebar**: Fly up into the air
- **S Key**: Activate suction to pull letters/words toward you

### Gameplay
1. **Fly around** the screen to catch floating letters and words
2. **Press S** near items to suck them into your mouth
3. **Watch and listen** as each letter/word is displayed and pronounced
4. **Multi-syllable words** highlight each syllable as it's spoken

## 📚 Levels

| Level | Content | Description |
|-------|---------|-------------|
| 1 | Letters A-Z | Learn individual letter names and sounds |
| 2 | Consonant Blends | Learn two-letter combinations (bl, ch, sh, th...) |
| 3 | Syllables | Learn common syllable patterns (at, ing, tion...) |
| 4 | Words | Learn sight words and decodable words with syllable division |

Each level has:
- **Learning Phase**: Consume all items to learn them (no wrong answers!)
- **Reinforcement Phase**: Listen for the target and find the correct one

## 🚀 Running Locally

### Option 1: Direct Browser
Simply open `index.html` in your web browser!

### Option 2: Local Server
```bash
# Using Python
python -m http.server 8080

# Using Node.js
npx serve
```

Then visit `http://localhost:8080`

## 🧪 Running Tests

```bash
# Install dependencies
npm install

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

## 📁 Project Structure

```
├── index.html          # Main game page
├── css/
│   └── styles.css      # Dyslexic-friendly styling
├── js/
│   ├── game.js         # Main game loop
│   ├── character.js    # Marshmallow character
│   ├── physics.js      # Gravity & collision
│   ├── entities.js     # Letters, blends, words
│   ├── speech.js       # Pronunciation (Web Speech API)
│   ├── narrator.js     # Voice guidance
│   ├── levels.js       # Level definitions
│   └── ui.js           # UI overlays
├── data/
│   ├── letters.json    # Letter phonemes
│   ├── blends.json     # Consonant blends
│   ├── syllables.json  # Common syllables
│   └── words.json      # Sight words & decodable words
└── tests/              # Jest test files
```

## 🌐 Deploying to GitHub Pages

1. Push your code to GitHub
2. Go to **Settings → Pages**
3. Select **Source: main branch**
4. Your game will be live at `https://username.github.io/repo-name`

## 📖 Research Foundation

This game is built on evidence-based reading instruction research:
- **National Reading Panel (2000)**: Phonemic awareness, phonics, fluency, vocabulary, comprehension
- **Structured Literacy**: Systematic, explicit instruction for all learners
- **Multisensory Learning**: Visual, auditory, and interactive elements combined
- **Gamification Research**: Enhanced motivation and retention through game mechanics

See [CITATIONS.md](./CITATIONS.md) for full research references.

## 🎨 Accessibility Features

- **OpenDyslexic font** for improved readability
- **High contrast** colors
- **Generous letter spacing** and line height
- **Voice narration** for all instructions
- **Keyboard-only** controls

## 📝 License

MIT License - Free to use, modify, and distribute!

---

Made with ❤️ for children learning to read
