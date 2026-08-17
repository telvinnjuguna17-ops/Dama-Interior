import { useEffect, useState } from 'react';

export default function Nav({ onStudioClick }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#process', label: 'Process' },
    { href: '#portfolio', label: 'Portfolio' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-[400ms] ${
        scrolled ? 'bg-espresso/72 backdrop-blur-md py-4' : 'py-6'
      }`}
    >
      <div className="container-site flex items-center justify-between gap-8">
        <a href="#top" className="flex items-baseline gap-2 text-parchment">
          <span className="font-display text-2xl font-medium">Dama</span>
          <span className="label text-brass-bright">Interiors</span>
        </a>

        <nav className="hidden min-[861px]:flex gap-9 text-parchment text-[0.95rem]" aria-label="Primary">
          {links.slice(0, 2).map((l) => (
            <a key={l.href} href={l.href} className="opacity-80 hover:opacity-100 transition-opacity">
              {l.label}
            </a>
          ))}
          <button
            onClick={onStudioClick}
            className="opacity-80 hover:opacity-100 transition-opacity bg-transparent border-none p-0 font-inherit cursor-pointer"
          >
            Studio
          </button>
          {links.slice(2).map((l) => (
            <a key={l.href} href={l.href} className="opacity-80 hover:opacity-100 transition-opacity">
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href="#contact"
          className="hidden min-[861px]:inline-block label !normal-case !tracking-normal text-espresso bg-parchment px-5 py-2.5 rounded whitespace-nowrap hover:bg-brass-bright transition-colors"
        >
          Start Your Project
        </a>

        <button
          className="flex min-[861px]:hidden flex-col gap-[5px] bg-transparent border-none p-2"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="w-[22px] h-0.5 bg-parchment" />
          <span className="w-[22px] h-0.5 bg-parchment" />
        </button>
      </div>

      {open && (
        <div className="flex min-[861px]:hidden flex-col gap-5 px-edge py-6 bg-espresso text-parchment">
          {links.slice(0, 2).map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <button
            onClick={() => {
              setOpen(false);
              onStudioClick?.();
            }}
            className="text-left bg-transparent border-none p-0 font-inherit cursor-pointer"
          >
            Studio
          </button>
          {links.slice(2).map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a
            href="#contact"
            className="label text-brass-bright"
            onClick={() => setOpen(false)}
          >
            Start Your Project
          </a>
        </div>
      )}
    </header>
  );
}