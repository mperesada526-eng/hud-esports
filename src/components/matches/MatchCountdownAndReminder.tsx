'use client';

import { useState, useEffect, useCallback } from 'react';
import { Bell, BellRing, Timer } from 'lucide-react';

interface MatchCountdownAndReminderProps {
  matchId: string;
  team1Name: string;
  team2Name: string;
  scheduledAt: string;
  status: string;
}

export function MatchCountdownAndReminder({
  matchId,
  team1Name,
  team2Name,
  scheduledAt,
  status,
}: MatchCountdownAndReminderProps) {
  const storageKey = `hud_remind_${matchId}`;
  const [reminded, setReminded] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [notified, setNotified] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === '1') {
        setReminded(true);
      }
    } catch {}
  }, [storageKey]);

  const triggerBrowserAlert = useCallback(() => {
    if (notified) return;
    setNotified(true);

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch {}

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`LIVE: ${team1Name} vs ${team2Name}`, {
        body: 'HUD.UA',
      });
    }
  }, [notified, team1Name, team2Name]);

  useEffect(() => {
    if (status !== 'not_started') {
      setSecondsLeft(null);
      return;
    }

    const targetMs = new Date(scheduledAt).getTime();

    const updateTick = () => {
      const diffSec = Math.floor((targetMs - Date.now()) / 1000);
      setSecondsLeft(diffSec);

      if (reminded && diffSec <= 60 && diffSec >= -120 && !notified) {
        triggerBrowserAlert();
      }
    };

    updateTick();
    const timer = window.setInterval(updateTick, 1000);
    return () => window.clearInterval(timer);
  }, [scheduledAt, status, reminded, notified, triggerBrowserAlert]);

  const toggleReminder = async () => {
    const nextState = !reminded;
    setReminded(nextState);
    try {
      if (nextState) {
        window.localStorage.setItem(storageKey, '1');
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
          await Notification.requestPermission();
        }
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch {}
  };

  if (status !== 'not_started' || secondsLeft === null) {
    return null;
  }

  const formatCountdown = (totalSec: number) => {
    if (totalSec <= 0) return '00:00:00';
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n: number) => String(n).padStart(2, '0');
    return days > 0 ? `${days}\u0434 ${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
  };

  return (
    <div className="mt-4 pt-4 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-center gap-3">
      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs sm:text-sm">
        <Timer className="w-4 h-4 text-emerald-400 shrink-0" />
        <span className="text-zinc-400">{'\u0414\u043e \u0441\u0442\u0430\u0440\u0442\u0443:'}</span>
        <span className="font-mono font-black text-white tracking-wider">
          {formatCountdown(secondsLeft)}
        </span>
      </div>

      <button
        type="button"
        onClick={toggleReminder}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
          reminded
            ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.18)]'
            : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-700 text-zinc-200'
        }`}
      >
        {reminded ? (
          <>
            <BellRing className="w-4 h-4 text-emerald-400 animate-bounce" />
            <span>{'\u041d\u0430\u0433\u0430\u0434\u0443\u0432\u0430\u043d\u043d\u044f \u0443\u0432\u0456\u043c\u043a\u043d\u0435\u043d\u043e'}</span>
          </>
        ) : (
          <>
            <Bell className="w-4 h-4 text-zinc-400" />
            <span>{'\u041d\u0430\u0433\u0430\u0434\u0430\u0442\u0438 \u043f\u0440\u043e \u0441\u0442\u0430\u0440\u0442'}</span>
          </>
        )}
      </button>
    </div>
  );
}
