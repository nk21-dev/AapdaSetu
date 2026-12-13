import { ShieldAlert } from 'lucide-react';
import { getUiCopy } from './data/i18n';

export default function App() {
  const copy = getUiCopy('en');

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-white">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{copy.brandName}</h1>
      <p className="mt-2 text-slate-600">{copy.brandTagline}</p>
    </main>
  );
}
