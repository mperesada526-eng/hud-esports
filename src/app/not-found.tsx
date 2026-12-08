import Link from 'next/link';
import { Ghost, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-5">
        <Ghost className="w-8 h-8 text-emerald-400" />
      </div>

      <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
        404 — Сторінку не знайдено
      </h1>
      <p className="text-sm sm:text-base text-zinc-400 mt-2 max-w-md">
        Схоже, цей матч або профіль команди було перенесено, або посилання
        містить помилку.
      </p>

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Повернутися до матч-центру
      </Link>
    </div>
  );
}