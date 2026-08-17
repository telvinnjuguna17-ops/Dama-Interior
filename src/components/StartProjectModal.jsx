import { useNavigate } from 'react-router-dom';

/**
 * Shown when a visitor clicks "Start Your Project" / "Let's Get Started" —
 * rather than assuming they want to log in, gives them the actual three
 * real options: log in, register (if they're new), or just reach the
 * studio directly. "Contact Us" scrolls to Footer.jsx's #contact section
 * (real email + phone), it doesn't invent a separate contact flow.
 */
export default function StartProjectModal({
  open,
  onClose,
  eyebrow = 'Start your project',
  heading = 'How would you like to begin?',
}) {
  const navigate = useNavigate();

  if (!open) return null;

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  const scrollToContact = () => {
    onClose();
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-6"
      onClick={onClose}
    >
      <div
        className="bg-parchment rounded-xl max-w-[380px] w-full p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-ink/40 hover:text-ink text-xl leading-none"
        >
          ×
        </button>

        <p className="label text-walnut mb-2">{eyebrow}</p>
        <h2 className="font-display text-2xl text-ink mb-6">{heading}</h2>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => goTo('/login')}
            className="bg-brass text-espresso font-semibold rounded py-3 text-sm hover:bg-brass-bright transition-colors"
          >
            Log In
          </button>
          <button
            onClick={() => goTo('/register')}
            className="border border-line rounded py-3 text-sm text-ink font-medium hover:border-walnut transition-colors"
          >
            Create an Account
          </button>
          <button
            onClick={scrollToContact}
            className="text-ink/60 text-sm py-2 hover:text-ink transition-colors"
          >
            Just want more information? Contact us →
          </button>
        </div>
      </div>
    </div>
  );
}