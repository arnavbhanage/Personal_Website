import './rolling-text.css'

export function RollingText({ text }) {
  return (
    <h1 aria-label={text}>
      {text.split(' ').map((word, row) => (
        <span className="roll-line" key={row} aria-hidden="true">{word}</span>
      ))}
    </h1>
  )
}
