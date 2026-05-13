# Local Mock Exam

A lightweight browser-based mock exam interface for certification-style practice questions.

The app runs locally as a static site and supports:

- Single-choice and multi-choice questions
- Immediate answer feedback in practice mode
- Exam mode with final scoring
- Question navigation, flags, wrong-question review, and timer
- Chinese explanations with expandable original explanations
- Local progress storage in the browser

## What Is Included

This public repository includes the simulator UI and a tiny sample question bank.

It intentionally does **not** include proprietary PDFs, commercial question banks, extracted exam dumps, or generated private question data.

## Run Locally

```bash
python3 -m http.server 8765
```

Then open:

```text
http://127.0.0.1:8765/
```

## Use Your Own Questions

Create a local `questions.js` file next to `index.html`. The page loads `questions.sample.js` first, then loads `questions.js` if present, so your local bank overrides the sample data.

`questions.js` should define `window.QUESTION_BANK`:

```js
window.QUESTION_BANK = {
  source: "My question bank",
  questionCount: 1,
  questions: [
    {
      number: 1,
      category: "Example",
      stem: "Question text",
      options: [
        { key: "A", text: "First option" },
        { key: "B", text: "Second option" }
      ],
      answer: ["A"],
      explanation: "Original explanation.",
      zhExplanation: "中文解析。"
    }
  ]
};
```

For multi-select questions, include multiple answer keys, for example:

```js
answer: ["A", "C"]
```

## Files

- `index.html` - app shell
- `app.js` - quiz behavior and local progress
- `styles.css` - responsive styling
- `questions.sample.js` - public sample data

## Privacy

Question progress is stored only in the browser's `localStorage`.

Private question banks should remain in local `questions.js`, which is ignored by Git.

