import { emphasis } from '@/lib/format';

/** Renders a heading string, turning any *starred phrase* into italics. */
export default function Emphasis({ text }: { text: string }) {
  return (
    <>
      {emphasis(text).map((part, i) => (part.em ? <em key={i}>{part.text}</em> : <span key={i}>{part.text}</span>))}
    </>
  );
}
