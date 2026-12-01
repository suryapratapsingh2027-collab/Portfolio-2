import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/** Types and deletes each string in turn. Falls back to static text when reduced motion is on. */
export default function Typewriter({ words = [], typeSpeed = 70, deleteSpeed = 40, pause = 1400, className = '' }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const list = words.filter(Boolean);

  useEffect(() => {
    if (reduce || !list.length) return undefined;
    const word = list[i % list.length];
    let t;
    if (!deleting && text === word) t = setTimeout(() => setDeleting(true), pause);
    else if (deleting && text === '') {
      setDeleting(false);
      setI((n) => (n + 1) % list.length);
    } else {
      t = setTimeout(
        () => setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)),
        deleting ? deleteSpeed : typeSpeed
      );
    }
    return () => clearTimeout(t);
  }, [text, deleting, i, list, reduce, typeSpeed, deleteSpeed, pause]);

  if (!list.length) return null;
  if (reduce) return <span className={className}>{list[0]}</span>;
  return (
    <span className={className} aria-live="off">
      <span className="sr-only">{list.join(', ')}</span>
      <span aria-hidden="true">{text}</span>
      <span aria-hidden="true" className="ml-0.5 inline-block w-[2px] animate-pulse bg-current align-middle" style={{ height: '1.1em' }} />
    </span>
  );
}
