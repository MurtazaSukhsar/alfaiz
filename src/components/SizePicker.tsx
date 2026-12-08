import Link from 'next/link';
import { groupOf } from '@/data/size-groups';

/** Size / model buttons for products that come in several sizes (see src/data/size-groups.ts). Each button is the page of that size. */
export function SizePicker({ handle }: { handle: string }) {
  const g = groupOf(handle);
  if (!g) return null;
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">Choose size</span>
      <ul className="flex flex-wrap gap-2">
        {g.items.map((i) => {
          const on = i.handle === handle;
          return (
            <li key={i.handle}>
              <Link
                href={`/products/${i.handle}/`}
                aria-current={on ? 'page' : undefined}
                className={`block rounded-lg border px-3 py-1.5 text-sm transition ${on ? 'border-ink bg-ink font-semibold text-white' : 'border-line bg-white text-ink hover:border-ink'}`}
              >
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
