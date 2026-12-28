import { useId } from 'react';
import type { FaqEntry } from '../types';

interface Props {
  heading?: string;
  items: FaqEntry[];
}

export function FaqAccordion({ heading = 'Frequently Asked Questions', items }: Props) {
  const headingId = useId();
  if (!items.length) return null;

  return (
    <section className="accordion" aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      {items.map((item) => (
        <details key={item.q} className="faq-item">
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </section>
  );
}
