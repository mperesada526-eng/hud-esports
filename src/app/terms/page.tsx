import type { Metadata } from 'next';
import { FileText, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Умови використання — HUD.UA',
  description:
    'Правила та умови використання інформаційно-аналітичного кіберспортивного порталу HUD.UA.',
};

export default function TermsOfServicePage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-6 sm:p-8 space-y-6 text-zinc-300 leading-relaxed">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <FileText className="w-4 h-4" />
          <span>Правила сервісу</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Умови використання HUD.UA
        </h1>

        <p className="text-xs text-zinc-500">
          Останнє оновлення: 17 грудня 2026 року
        </p>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white">1. Прийняття умов</h2>
          <p>
            Користуючись порталом <strong className="text-white">HUD.UA</strong>, ви погоджуєтеся з
            цими Умовами використання. Якщо ви не згодні з будь-яким пунктом, будь ласка,
            припиніть використання Сайту.
          </p>
        </section>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white">2. Інформаційний характер даних</h2>
          <p>
            Весь контент на HUD.UA (розклади матчів, результати, склади команд, новини та аналітика)
            має виключно інформаційний характер. Адміністрація докладає зусиль для своєчасного
            оновлення даних, проте не несе відповідальності за затримки чи зміни в розкладі з боку
            турнірних операторів.
          </p>
        </section>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white">3. Інтелектуальна власність</h2>
          <p>
            Усі назви ігор, логотипи команд та турнірів (Counter-Strike 2, Dota 2, Fortnite, Valve,
            Epic Games, ESL, BLAST, PGL тощо) належать їхнім законним правовласникам і
            використовуються виключно з інформаційною метою. Відеотрансляції вбудовуються через
            офіційні плеєри Twitch та YouTube.
          </p>
        </section>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white">4. Заборонені дії</h2>
          <p>
            Забороняється використовувати автоматизовані засоби для надмірного навантаження на
            сервер, намагатися отримати несанкціонований доступ до систем Сайту або порушувати
            чинне законодавство.
          </p>
        </section>

        <section className="border-t border-zinc-800 pt-5 space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-emerald-400" />
            <span>5. Зв’язок з адміністрацією</span>
          </h2>
          <p>
            З усіх питань, включаючи звернення правовласників (DMCA), звертайтеся на електронну
            пошту:{' '}
            <a
              href="mailto:hud.ua.admin@gmail.com"
              className="text-emerald-400 hover:underline font-semibold"
            >
              hud.ua.admin@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
