import { Link } from 'react-router-dom';

export default function NotAuthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-espresso px-8">
      <div className="text-center max-w-md">
        <p className="label text-brass-bright mb-4">Error 403</p>
        <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] text-parchment leading-[1.05] mb-5">
          Not your room to see.
        </h1>
        <p className="text-parchment/70 mb-10">
          You're signed in, but this page belongs to a different role — a
          client, designer, or admin view you don't currently have access to.
        </p>
        <div className="flex items-center justify-center gap-6 flex-wrap">
          <Link
            to="/"
            className="inline-block bg-brass text-espresso font-semibold px-8 py-4 rounded text-[0.95rem] transition-colors hover:bg-brass-bright"
          >
            Back to Home
          </Link>
          <Link
            to="/login"
            className="text-parchment text-[0.95rem] border-b border-line-dark pb-0.5 transition-colors hover:border-parchment"
          >
            Switch account
          </Link>
        </div>
      </div>
    </div>
  );
}
