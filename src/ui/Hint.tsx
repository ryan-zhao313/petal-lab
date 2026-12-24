import { useId, useState } from 'react';
import { Icon } from './Icon';

/** A short answer that shows on hover, on keyboard focus or with a tap. */
export function Hint({ label, text }: { label: string; text: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  return (
    <div
      className="hint"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setIsOpen(true)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && setIsOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}
    >
      <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setIsOpen(true)} onBlur={() => setIsOpen(false)}>
        <Icon name="bloom" />
        {label}
      </button>
      <p id={id} role="status" className={isOpen ? 'open' : undefined}>
        {isOpen && text}
      </p>
    </div>
  );
}
