/**
 * The page's signature device: a strip of material swatch chips, mono-labeled
 * with a name and hex code — exactly like the Swatch objects a client and
 * designer pin to a real mood board in the product itself. Recurs as a
 * structural divider between sections, standing in for a generic hairline rule.
 */
const DEFAULT_SWATCHES = [
  { label: 'Walnut', hex: '#8A7D6B' },
  { label: 'Brass', hex: '#A8875A' },
  { label: 'Linen', hex: '#F0ECE4' },
  { label: 'Sage', hex: '#8B968A' },
  { label: 'Espresso', hex: '#2C2A26' },
];

export default function SwatchRail({ swatches = DEFAULT_SWATCHES, tone = 'light' }) {
  return (
    <div className="flex flex-wrap gap-y-6 gap-x-8 items-center" role="list" aria-label="Material palette">
      {swatches.map((s) => (
        <div className="flex items-center gap-2.5" role="listitem" key={s.hex}>
          <span
            className="w-[18px] h-[18px] rounded shrink-0 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.15)]"
            style={{ background: s.hex }}
            aria-hidden="true"
          />
          <span className={`label whitespace-nowrap ${tone === 'dark' ? 'text-parchment/80' : 'text-ink/75'}`}>
            {s.label} · {s.hex}
          </span>
        </div>
      ))}
    </div>
  );
}
