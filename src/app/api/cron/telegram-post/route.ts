import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { formatKyivTime } from '@/lib/utils/date';

export const dynamic = 'force-dynamic';

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  htmlText: string, disablePreview = false): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: disablePreview,
      }),
      signal: AbortSignal.timeout(8000),
    });

    const data = await res.json();
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.description || `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Telegram request failed',
    };
  }
}

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hud.com.ua';

  if (!cronSecret) {
    return NextResponse.json({ error: 'CRON_SECRET не налаштовано' }, { status: 500 });
  }

  const authHeader = request.headers.get('authorization');
  const querySecret = request.nextUrl.searchParams.get('secret');
  if (authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
    return NextResponse.json({ error: 'Доступ заборонено' }, { status: 401 });
  }

  if (!botToken || !chatId) {
    return NextResponse.json(
      { error: 'TELEGRAM_BOT_TOKEN або TELEGRAM_CHAT_ID не налаштовано' },
      { status: 500 }
    );
  }

  try {
    const supabase = createSupabaseAdminClient();
    const mode = request.nextUrl.searchParams.get('mode') || 'digest';

    if (mode === 'news') {
      const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: article, error } = await supabase
        .from('articles')
        .select('slug, title, excerpt, videogame, league_name')
        .gte('published_at', sinceIso)
        .order('published_at', { ascending: false })
        .limit(1)
        .single();

      if (error || !article) {
        return NextResponse.json({
          success: true,
          sent: false,
          reason: 'Немає свіжих статей за останні 24 години',
        });
      }

      const gameTag =
        article.videogame === 'fortnite'
          ? 'Fortnite'
          : article.videogame === 'dota2'
          ? 'Dota 2'
          : 'CS2';

      const text = [
        `📰 <b>${escapeHtml(article.title)}</b>`,
        '',
        `${escapeHtml(article.excerpt || '')}`,
        '',
        `🏆 ${escapeHtml(article.league_name || gameTag)} • #${gameTag.replace(/\s+/g, '')}`,
        `👉 <a href="${siteUrl}/news/${article.slug}">Читати повністю на HUD.UA</a>`,
      ].join('\n');

      const tg = await sendTelegramMessage(botToken, chatId, text);
      return NextResponse.json({ success: tg.ok, sent: tg.ok, error: tg.error });
    }

    const nowIso = new Date().toISOString();
    const endIso = new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString();

    const { data: matches, error } = await supabase
      .from('matches')
      .select('slug, videogame, league_name, team1_name, team2_name, scheduled_at, number_of_games')
      .eq('status', 'not_started')
      .eq('has_ukrainian_team', true)
      .neq('videogame', 'fortnite')
      .gte('scheduled_at', nowIso)
      .lte('scheduled_at', endIso)
      .order('scheduled_at', { ascending: true })
      .limit(8);

    if (error || !matches || matches.length === 0) {
      return NextResponse.json({
        success: true,
        sent: false,
        reason: 'Немає найближчих матчів українських команд',
      });
    }

    const lines = matches.map((m) => {
      const time = formatKyivTime(m.scheduled_at);
      const game = m.videogame === 'dota2' ? 'Dota 2' : 'CS2';
      const url = `${siteUrl}/match/${m.slug}`;
      return `• <b>${time}</b> [${game}] <a href="${url}">${escapeHtml(m.team1_name)} vs ${escapeHtml(m.team2_name)}</a> <i>(${escapeHtml(m.league_name)}, BO${m.number_of_games})</i>`;
    });

    const text = [
      '🇺🇦 <b>Найближчі матчі українських команд (за Києвом)</b>',
      '',
      ...lines,
      '',
      `📺 Усі трансляції та лайв-результати: <a href="${siteUrl}">HUD.UA</a>`,
    ].join('\n');

    const tg = await sendTelegramMessage(botToken, chatId, text, true);
    return NextResponse.json({ success: tg.ok, sent: tg.ok, count: matches.length, error: tg.error });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}