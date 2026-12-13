import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Radio, Mail, Trophy, Rss, Users, CheckCircle2, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Про редакцію HUD.UA, стандарти та контакти',
  description:
    'Детальна інформація про український кіберспортивний портал HUD.UA, команду редакції, редакційні стандарти висвітлення CS2, Dota 2 та Fortnite і контакти для співпраці.',
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-6 sm:p-8 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>{'\u041f\u0440\u043e \u043f\u043e\u0440\u0442\u0430\u043b \u0442\u0430 \u0440\u0435\u0434\u0430\u043a\u0446\u0456\u044e'}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          {'HUD.UA \u2014 \u0443\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0438\u0439 \u043a\u0456\u0431\u0435\u0440\u0441\u043f\u043e\u0440\u0442\u0438\u0432\u043d\u0438\u0439 \u043f\u043e\u0440\u0442\u0430\u043b \u0442\u0430 \u043c\u0430\u0442\u0447-\u0446\u0435\u043d\u0442\u0440'}
        </h1>

        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
          <strong className="text-white">HUD.UA</strong> {'\u2014 \u043d\u0435\u0437\u0430\u043b\u0435\u0436\u043d\u0435 \u0443\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0435 \u043a\u0456\u0431\u0435\u0440\u0441\u043f\u043e\u0440\u0442\u0438\u0432\u043d\u0435 \u043c\u0435\u0434\u0456\u0430 \u0437 \u0430\u043a\u0442\u0443\u0430\u043b\u044c\u043d\u0438\u043c \u0440\u043e\u0437\u043a\u043b\u0430\u0434\u043e\u043c \u043c\u0430\u0442\u0447\u0456\u0432, \u043b\u0430\u0439\u0432-\u0440\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442\u0430\u043c\u0438, \u0441\u043a\u043b\u0430\u0434\u0430\u043c\u0438 \u043a\u043e\u043c\u0430\u043d\u0434 \u0442\u0430 \u043d\u043e\u0432\u0438\u043d\u0430\u043c\u0438 \u0443 \u0434\u0438\u0441\u0446\u0438\u043f\u043b\u0456\u043d\u0430\u0445'}{' '}
          <strong className="text-zinc-100">Counter-Strike 2</strong>,{' '}
          <strong className="text-zinc-100">Dota 2</strong> {'\u0442\u0430'}{' '}
          <strong className="text-zinc-100">Fortnite</strong>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Radio className="w-4 h-4" />
              <span>{'\u041e\u043f\u0435\u0440\u0430\u0442\u0438\u0432\u043d\u0456\u0441\u0442\u044c \u0442\u0430 \u0442\u043e\u0447\u043d\u0456\u0441\u0442\u044c \u0434\u0430\u043d\u0438\u0445'}</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {'\u0423\u0441\u0456 \u0440\u043e\u0437\u043a\u043b\u0430\u0434\u0438 \u0430\u0432\u0442\u043e\u043c\u0430\u0442\u0438\u0447\u043d\u043e \u0441\u0438\u043d\u0445\u0440\u043e\u043d\u0456\u0437\u0443\u044e\u0442\u044c\u0441\u044f \u0437 \u043e\u0444\u0456\u0446\u0456\u0439\u043d\u0438\u043c\u0438 \u0442\u0443\u0440\u043d\u0456\u0440\u043d\u0438\u043c\u0438 \u0441\u0456\u0442\u043a\u0430\u043c\u0438 \u0442\u0430 \u043a\u043e\u043d\u0432\u0435\u0440\u0442\u0443\u044e\u0442\u044c\u0441\u044f \u0443 \u043a\u0438\u0457\u0432\u0441\u044c\u043a\u0438\u0439 \u0447\u0430\u0441 (EET/EEST).'}
            </p>
          </div>

          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Trophy className="w-4 h-4" />
              <span>{'\u041f\u0456\u0434\u0442\u0440\u0438\u043c\u043a\u0430 \u0443\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0438\u0445 \u0442\u0440\u0430\u043d\u0441\u043b\u044f\u0446\u0456\u0439'}</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {'\u041d\u0430 \u0441\u0442\u043e\u0440\u0456\u043d\u043a\u0430\u0445 \u043c\u0430\u0442\u0447\u0456\u0432 \u043c\u0438 \u043f\u0440\u0456\u043e\u0440\u0438\u0442\u0435\u0442\u043d\u043e \u043f\u0456\u0434\u043a\u043b\u044e\u0447\u0430\u0454\u043c\u043e \u043e\u0444\u0456\u0446\u0456\u0439\u043d\u0456 \u0443\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u043e\u043c\u043e\u0432\u043d\u0456 \u0435\u0444\u0456\u0440\u0438 (Maincast \u0442\u0430 \u043f\u0430\u0440\u0442\u043d\u0435\u0440\u0441\u044c\u043a\u0456 \u043a\u0430\u043d\u0430\u043b\u0438).'}
            </p>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-5 space-y-4">
          <div className="flex items-center gap-2 text-white font-extrabold text-lg">
            <FileText className="w-5 h-5 text-emerald-400" />
            <h2>{'\u0420\u0435\u0434\u0430\u043a\u0446\u0456\u0439\u043d\u0456 \u0441\u0442\u0430\u043d\u0434\u0430\u0440\u0442\u0438 \u0442\u0430 \u043f\u0435\u0440\u0435\u0432\u0456\u0440\u043a\u0430 \u0456\u043d\u0444\u043e\u0440\u043c\u0430\u0446\u0456\u0457'}</h2>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{'\u041f\u0435\u0440\u0435\u0432\u0456\u0440\u0435\u043d\u0456 \u0434\u0436\u0435\u0440\u0435\u043b\u0430: \u0443\u0441\u044f \u0456\u043d\u0444\u043e\u0440\u043c\u0430\u0446\u0456\u044f \u043f\u0440\u043e \u0447\u0430\u0441 \u043c\u0430\u0442\u0447\u0456\u0432, \u0440\u0430\u0445\u0443\u043d\u043a\u0438 \u0441\u0435\u0440\u0456\u0439 \u0442\u0430 \u0437\u043c\u0456\u043d\u0438 \u0443 \u0441\u043a\u043b\u0430\u0434\u0430\u0445 \u0431\u0430\u0437\u0443\u0454\u0442\u044c\u0441\u044f \u043d\u0430 \u043e\u0444\u0456\u0446\u0456\u0439\u043d\u0438\u0445 \u0434\u0430\u043d\u0438\u0445 \u0442\u0443\u0440\u043d\u0456\u0440\u043d\u0438\u0445 \u043e\u043f\u0435\u0440\u0430\u0442\u043e\u0440\u0456\u0432 (ESL, BLAST, PGL, Valve, Epic Games).'}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{'\u0424\u043e\u043a\u0443\u0441 \u043d\u0430 \u0443\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u043e\u043c\u0443 \u043a\u0456\u0431\u0435\u0440\u0441\u043f\u043e\u0440\u0442\u0456: \u043c\u0438 \u043e\u043a\u0440\u0435\u043c\u043e \u0432\u0456\u0434\u0441\u0442\u0435\u0436\u0443\u0454\u043c\u043e \u0432\u0438\u0441\u0442\u0443\u043f\u0438 \u0443\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0438\u0445 \u043a\u043b\u0443\u0431\u0456\u0432 \u0442\u0430 \u0433\u0440\u0430\u0432\u0446\u0456\u0432 \u043d\u0430 \u0441\u0432\u0456\u0442\u043e\u0432\u0456\u0439 \u0441\u0446\u0435\u043d\u0456 CS2, Dota 2 \u0456 Fortnite FNCS.'}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{'\u041f\u0440\u043e\u0437\u043e\u0440\u0456\u0441\u0442\u044c \u0440\u0435\u043a\u043b\u0430\u043c\u0438: \u0443\u0441\u0456 \u043f\u0430\u0440\u0442\u043d\u0435\u0440\u0441\u044c\u043a\u0456 \u0442\u0430 \u0440\u0435\u043a\u043b\u0430\u043c\u043d\u0456 \u0456\u043d\u0442\u0435\u0433\u0440\u0430\u0446\u0456\u0457 \u043c\u0430\u044e\u0442\u044c \u043c\u0430\u0440\u043a\u0443\u0432\u0430\u043d\u043d\u044f \u00ab\u0420\u0435\u043a\u043b\u0430\u043c\u0430\u00bb \u0456 \u043d\u0435 \u0432\u043f\u043b\u0438\u0432\u0430\u044e\u0442\u044c \u043d\u0430 \u0440\u0435\u0434\u0430\u043a\u0446\u0456\u0439\u043d\u0456 \u043c\u0430\u0442\u0435\u0440\u0456\u0430\u043b\u0438.'}</span>
            </li>
          </ul>
        </div>

        <div className="border-t border-zinc-800 pt-5 space-y-3">
          <div className="flex items-center gap-2 text-white font-extrabold text-lg">
            <Users className="w-5 h-5 text-emerald-400" />
            <h2>{'\u0420\u0435\u0434\u0430\u043a\u0446\u0456\u044f \u043f\u043e\u0440\u0442\u0430\u043b\u0443'}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 p-3.5">
              <div className="font-bold text-white">{'\u0412\u0438\u043f\u0443\u0441\u043a\u043e\u0432\u0430 \u0440\u0435\u0434\u0430\u043a\u0446\u0456\u044f HUD.UA'}</div>
              <div className="text-zinc-400 mt-1">{'\u041c\u043e\u043d\u0456\u0442\u043e\u0440\u0438\u043d\u0433 \u043b\u0430\u0439\u0432-\u043c\u0430\u0442\u0447\u0456\u0432, \u043e\u043d\u043e\u0432\u043b\u0435\u043d\u043d\u044f \u0442\u0443\u0440\u043d\u0456\u0440\u043d\u0438\u0445 \u0441\u0456\u0442\u043e\u043a, \u043f\u0435\u0440\u0435\u0432\u0456\u0440\u043a\u0430 \u0441\u043a\u043b\u0430\u0434\u0456\u0432 \u043a\u043e\u043c\u0430\u043d\u0434 \u0442\u0430 \u043f\u0443\u0431\u043b\u0456\u043a\u0430\u0446\u0456\u044f \u043d\u043e\u0432\u0438\u043d.'}</div>
            </div>
            <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 p-3.5">
              <div className="font-bold text-white">{'\u0410\u043d\u0430\u043b\u0456\u0442\u0438\u0447\u043d\u0438\u0439 \u0432\u0456\u0434\u0434\u0456\u043b'}</div>
              <div className="text-zinc-400 mt-1">{'\u041f\u0456\u0434\u0433\u043e\u0442\u043e\u0432\u043a\u0430 \u043f\u0440\u0435\u0432\u2019\u044e \u043a\u043b\u044e\u0447\u043e\u0432\u0438\u0445 \u043c\u0430\u0442\u0447\u0456\u0432 \u043f\u043b\u0435\u0439-\u043e\u0444, \u043e\u0433\u043b\u044f\u0434\u0456\u0432 \u043f\u0430\u0442\u0447\u0456\u0432 CS2, Dota 2 \u0442\u0430 \u0441\u0435\u0437\u043e\u043d\u0456\u0432 Fortnite.'}</div>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-5 space-y-3">
          <h2 className="text-lg font-extrabold text-white">
            {'\u041a\u043e\u043d\u0442\u0430\u043a\u0442\u0438 \u0440\u0435\u0434\u0430\u043a\u0446\u0456\u0457 \u0442\u0430 RSS-\u0441\u0442\u0440\u0456\u0447\u043a\u0430'}
          </h2>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="mailto:admin@hud.com.ua"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-sm font-semibold text-zinc-200 transition-colors"
            >
              <Mail className="w-4 h-4 text-emerald-400" />
              <span>admin@hud.com.ua</span>
            </a>

            <Link
              href="/feed.xml"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-sm font-semibold text-emerald-400 transition-colors"
            >
              <Rss className="w-4 h-4" />
              <span>RSS-стрічка новин (XML)</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}