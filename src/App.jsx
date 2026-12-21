import { useState } from 'react'

// Keyboard mapping: QWERTY (English) -> Hebrew layout
const EN_TO_HE = {
  'q': '/', 'w': '׳', 'e': 'ק', 'r': 'ר', 't': 'א', 'y': 'ט', 'u': 'ו', 'i': 'ן', 'o': 'ם', 'p': 'פ',
  'a': 'ש', 's': 'ד', 'd': 'ג', 'f': 'כ', 'g': 'ע', 'h': 'י', 'j': 'ח', 'k': 'ל', 'l': 'ך', ';': 'ף',
  'z': 'ז', 'x': 'ס', 'c': 'ב', 'v': 'ה', 'b': 'נ', 'n': 'מ', 'm': 'צ', ',': 'ת', '.': 'ץ', '/': '.',
  "'": ',',
}

// Create reverse mapping (Hebrew -> English)
// Also map ASCII apostrophe "'" -> "w" since some Hebrew keyboards emit "'" instead of "׳"
const HE_TO_EN = {
  ...Object.fromEntries(Object.entries(EN_TO_HE).map(([en, he]) => [he, en])),
  "'": 'w',
}

// Detect conversion direction from text characters.
// Counts Hebrew letters (including geresh "׳") vs English letters.
// Defaults to English -> Hebrew when counts are tied or zero (e.g. "," -> "ת", "." -> "ץ").
function detectDirection(text) {
  const hebrewCount = (text.match(/[\u05D0-\u05EA\u05F3]/g) || []).length
  const englishCount = (text.match(/[a-zA-Z]/g) || []).length
  return hebrewCount > englishCount ? 'he-to-en' : 'en-to-he'
}

// Convert text using a character map
function convertText(text, charMap) {
  return text
    .split('')
    .map(char => {
      const lower = char.toLowerCase()
      const mapped = charMap[lower]
      if (mapped) {
        // Preserve case for English letters
        return char === char.toUpperCase() && /[a-z]/.test(lower)
          ? mapped.toUpperCase()
          : mapped
      }
      return char
    })
    .join('')
}

function App() {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)

  const hasInput = input.trim().length > 0
  const direction = hasInput ? detectDirection(input) : null
  const output = hasInput
    ? convertText(input, direction === 'en-to-he' ? EN_TO_HE : HE_TO_EN)
    : ''

  const handleCopy = async () => {
    if (output) {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  return (
    <div className="container">
      <h1>TypeFix</h1>
      <p className="subtitle">Typed in the wrong language? We’ve got you ^_~</p>
      <p className="subtitle">^_^ הקלדת בשפה הלא נכונה? אנחנו על זה</p>

      <textarea
        className="text-area"
        placeholder="Paste or type your text here..."
        dir="auto"
        value={input}
        onChange={(e) => {
          setInput(e.target.value)
          if (copied) setCopied(false)
        }}
      />

      <div className="direction-indicator" aria-live="polite">
        {direction === 'en-to-he' && 'English → עברית'}
        {direction === 'he-to-en' && 'עברית → English'}
        {!direction && 'Auto-detect: English ↔ עברית'}
      </div>

      <textarea
        className="text-area output"
        placeholder="Converted text will appear here..."
        dir="auto"
        value={output}
        readOnly
      />

      <button
        className="copy-btn"
        onClick={handleCopy}
        disabled={!output}
      >
        {copied ? 'Copied!' : 'Copy to Clipboard'}
      </button>
    </div>
  )
}

export default App
