/** Turns ==text== into highlighter marks. */
export default function Rich({ children }: { children: string }) {
  return <>{children.split('==').map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>
}
