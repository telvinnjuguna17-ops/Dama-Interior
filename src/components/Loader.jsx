/**
 * Honeycomb loader (Uiverse.io by boryanakrasteva), recolored to the
 * DamaInteriors brass-on-espresso palette. Used anywhere the app is waiting
 * on a real network call — login, portfolio fetch, etc.
 */
export default function Loader({ label }) {
  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="honeycomb">
        <div /><div /><div /><div /><div /><div /><div />
      </div>
      {label && <p className="label text-current opacity-60">{label}</p>}
    </div>
  );
}
