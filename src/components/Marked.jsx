// Text with the part between ** and ** highlighted. effects/highlighter.js draws the marker behind it.
export default function Marked({ children }) {
  return children.split('**').map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}
