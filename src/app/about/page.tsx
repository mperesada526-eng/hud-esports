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
