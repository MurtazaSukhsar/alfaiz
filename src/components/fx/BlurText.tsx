import type { ElementType } from 'react';

/**
 * Section heading. It used to sharpen in word by word on scroll; that effect was removed
 * (client asked for no text animation on scroll), so it now renders the plain text.
 */
export function BlurText({ text, as: Tag = 'span', className = '', id }: { text: string; as?: ElementType; className?: string; id?: string }) {
  return (
    <Tag id={id} className={className}>
      {text}
    </Tag>
  );
}
