// Text with the part between ** and ** highlighted, like a marker on a draft.
export default function Marked({ children }) {
  return children.split('**').map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}
