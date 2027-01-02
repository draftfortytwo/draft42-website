// Text with the part between ** and ** highlighted. effects/highlighter.js draws the marker behind it.
// Each word is its own span, so its colour can change as the marker passes.
export default function Marked({ children }) {
  return children
    .split('**')
    .map((part, i) =>
      i % 2 ? (
        <mark key={i}>
          {part.split(' ').flatMap((word, w) => [w > 0 && ' ', <span key={w}>{word}</span>])}
        </mark>
      ) : (
        part
      ),
    );
}
