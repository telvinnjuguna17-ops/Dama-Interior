import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-espresso px-8">
      <div className="text-center max-w-md">
        <p className="label text-brass-bright mb-4">Error 404</p>
        <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] text-parchment leading-[1.05] mb-5">
          This room doesn't exist.
        </h1>
        <p className="text-parchment/70 mb-10">
          The page you're looking for may have moved, or the link might be
          out of date. Let's get you back somewhere familiar.
        </p>
        <Link
          to="/"
          className="inline-block bg-brass text-espresso font-semibold px-8 py-4 rounded text-[0.95rem] transition-colors hover:bg-brass-bright"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
