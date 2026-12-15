import type { Metadata } from 'next';
import { ShieldCheck, Radio, Trophy, Users, CheckCircle2, FileText, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Про редакцію HUD.UA та редакційні стандарти',
  description: 'Інформація про український кіберспортивний портал HUD.UA, команду редакції та стандарти висвітлення турнірів CS2, Dota 2 і Fortnite.',
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-6 sm:p-8 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Про портал та редакцію</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          HUD.UA — український кіберспортивний портал та матч-центр
        </h1>

        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
          <strong className="text-white">HUD.UA</strong> — незалежне українське кіберспортивне медіа, створене для зручного відстеження розкладу матчів, лайв-результатів, актуальних складів команд та головних новин у дисциплінах <strong className="text-zinc-100">Counter-Strike 2</strong>, <strong className="text-zinc-100">Dota 2</strong> та <strong className="text-zinc-100">Fortnite</strong>.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Radio className="w-4 h-4" />
              <span>Оперативність та точність даних</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Усі розклади автоматично синхронізуються з офіційними турнірними сітками та конвертуються у київський час (EET/EEST).
            </p>
          </div>
          <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <Trophy className="w-4 h-4" />
              <span>Підтримка українських трансляцій</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              На сторінках матчів ми пріоритетно підключаємо офіційні українськомовні ефіри (Maincast та партнерські канали).
            </p>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-5 space-y-4">
          <div className="flex items-center gap-2 text-white font-extrabold text-lg">
            <FileText className="w-5 h-5 text-emerald-400" />
            <h2>Редакційні стандарти та перевірка інформації</h2>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Перевірені джерела:</strong> уся інформація про час матчів, рахунки серій та зміни у складах базується виключно на офіційних даних турнірних операторів (ESL, BLAST, PGL, Valve, Epic Games).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Прозорість реклами:</strong> усі партнерські та рекламні інтеграції на сторінках HUD.UA мають відповідне маркування «Реклама» і не впливають на редакційні матеріали.</span>
            </li>
          </ul>
        </div>

        <div className="border-t border-zinc-800 pt-5 space-y-3">
          <div className="flex items-center gap-2 text-white font-extrabold text-lg">
            <Users className="w-5 h-5 text-emerald-400" />
            <h2>Редакція порталу</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 p-3.5">
              <div className="font-bold text-white">Випускова редакція HUD.UA</div>
              <div className="text-zinc-400 mt-1">Моніторинг лайв-матчів, оновлення турнірних сіток, перевірка складів команд та публікація новин.</div>
            </div>
            <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 p-3.5">
              <div className="font-bold text-white">Аналітичний відділ</div>
              <div className="text-zinc-400 mt-1">Підготовка прев’ю ключових матчів плей-офф, оглядів патчів CS2, Dota 2 та сезонів Fortnite.</div>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-5 space-y-3">
          <div className="flex items-center gap-2 text-white font-extrabold text-lg">
            <Mail className="w-5 h-5 text-emerald-400" />
            <h2>Контакти редакції та співпраця</h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            З питань редакційної політики, уточнення складів команд, турнірних даних, а також щодо реклами та медіапартнерства звертайтеся на офіційну електронну пошту:
          </p>
          <div className="rounded-xl bg-zinc-950 border border-zinc-800/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Електронна пошта редакції</div>
              <a href="mailto:hud.ua.admin@gmail.com" className="text-base sm:text-lg font-extrabold text-emerald-400 hover:text-emerald-300 transition-colors">hud.ua.admin@gmail.com</a>
            </div>
            <a href="mailto:hud.ua.admin@gmail.com" className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-colors shrink-0">
              <Mail className="w-4 h-4" />
              <span>Написати листа</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
