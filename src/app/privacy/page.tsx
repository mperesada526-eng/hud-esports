import type { Metadata } from 'next';
import { ShieldCheck, Cookie, Mail } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Політика конфіденційності — HUD.UA',
  description:
    'Політика конфіденційності українського кіберспортивного порталу HUD.UA: обробка даних, файли cookie та умови показу реклами Google AdSense.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#18181b] border border-zinc-800/90 p-6 sm:p-8 space-y-6 text-zinc-300 leading-relaxed">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Конфіденційність</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          Політика конфіденційності HUD.UA
        </h1>

        <p className="text-xs text-zinc-500">
          Останнє оновлення: 17 грудня 2026 року
        </p>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white">1. Загальні положення</h2>
          <p>
            Адміністрація кіберспортивного порталу <strong className="text-white">HUD.UA</strong>{' '}
            (далі — «Сайт») поважає право користувачів на конфіденційність. Ця Політика пояснює,
            яку інформацію може збирати Сайт під час вашого візиту та як вона використовується.
          </p>
        </section>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white">2. Які дані ми збираємо</h2>
          <p>
            Сайт не вимагає обов’язкової реєстрації. Деякі налаштування (наприклад, список обраних
            команд або нагадування про початок матчів) зберігаються локально у вашому браузері
            (<em>localStorage</em>) і не передаються на наші сервери.
          </p>
          <p>
            Для аналізу відвідуваності та стабільності роботи можуть автоматично збиратися
            знеособлені технічні дані: тип браузера, операційна система, роздільна здатність екрана,
            IP-адреса та відвідані сторінки.
          </p>
        </section>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Cookie className="w-5 h-5 text-emerald-400" />
            <span>3. Файли cookie та реклама Google AdSense</span>
          </h2>
          <p>
            На Сайті може використовуватися стороння рекламна мережа{' '}
            <strong className="text-white">Google AdSense</strong>. Компанія Google як сторонній
            постачальник використовує файли cookie (зокрема, файл cookie DoubleClick) для показу
            оголошень користувачам на основі їхніх попередніх відвідувань нашого Сайту або інших
            веб-ресурсів в Інтернеті.
          </p>
          <p>
            Користувачі можуть відмовитися від використання персоналізованої реклами, відвідавши{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:underline font-semibold"
            >
              Налаштування реклами Google
            </a>
            , або заблокувати файли cookie в налаштуваннях свого браузера.
          </p>
        </section>

        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white">4. Зовнішні сервіси</h2>
          <p>
            Сторінки матчів містять вбудовані плеєри офіційних трансляцій <strong>Twitch</strong>{' '}
            та <strong>YouTube</strong>. Взаємодія з цими віджетами регулюється політиками
            конфіденційності відповідних платформ.
          </p>
        </section>

        <section className="border-t border-zinc-800 pt-5 space-y-2 text-sm">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-emerald-400" />
            <span>5. Контакти</span>
          </h2>
          <p>
            Якщо у вас виникли запитання щодо цієї Політики конфіденційності, напишіть нам:{' '}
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
