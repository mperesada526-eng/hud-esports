import { MatchStatus, PlayerRosterItem, VideogameType } from '@/types/database';
import { formatKyivDateTime } from './date';

interface SeoGeneratorParams {
  team1Name: string;
  team2Name: string;
  videogame: VideogameType;
  leagueName: string;
  serieName?: string | null;
  scheduledAt: string;
  numberOfGames: number;
  status: MatchStatus;
  team1Score: number;
  team2Score: number;
  team1Roster: PlayerRosterItem[];
  team2Roster: PlayerRosterItem[];
}

/**
 * Генерирует уникальный SEO-текст на украинском языке для страницы матча
 */
export function generateMatchSeoText(params: SeoGeneratorParams): string {
  const {
    team1Name,
    team2Name,
    videogame,
    leagueName,
    serieName,
    scheduledAt,
    numberOfGames,
    status,
    team1Score,
    team2Score,
    team1Roster,
    team2Roster,
  } = params;

  const gameFullName =
    videogame === 'cs2' ? 'Counter-Strike 2 (CS2)' : 'Dota 2';
  const tournamentFull = serieName
    ? `${leagueName} (${serieName})`
    : leagueName;
  const formattedDate = formatKyivDateTime(scheduledAt);
  const formatBo = `BO${numberOfGames || 1}`;

  const t1Players =
    team1Roster.length > 0
      ? team1Roster.map((p) => p.name).join(', ')
      : 'уточнюється';
  const t2Players =
    team2Roster.length > 0
      ? team2Roster.map((p) => p.name).join(', ')
      : 'уточнюється';

  let statusParagraph = '';

  if (status === 'finished') {
    const winnerText =
      team1Score > team2Score
        ? `Перемогу у протистоянні здобула команда ${team1Name} з рахунком ${team1Score}:${team2Score}.`
        : team2Score > team1Score
        ? `Перемогу у протистоянні здобула команда ${team2Name} з рахунком ${team2Score}:${team1Score}.`
        : `Матч завершився з рахунком ${team1Score}:${team2Score}.`;

    statusParagraph = `Поєдинок відбувся ${formattedDate} за київським часом у форматі ${formatBo}. ${winnerText} Нижче ви можете переглянути детальну статистику зустрічі, склади колективів на момент гри та запис трансляції.`;
  } else if (status === 'running') {
    statusParagraph = `Матч розпочався ${formattedDate} за київським часом у форматі ${formatBo} і прямо зараз триває у лайві! Поточний рахунок зустрічі: ${team1Name} ${team1Score} — ${team2Score} ${team2Name}. Дивіться пряму онлайн-трансляцію поєдинку на нашому порталі.`;
  } else {
    statusParagraph = `Початок зустрічі заплановано на ${formattedDate} за київським часом. Команди зіграють у форматі ${formatBo}. На цій сторінці ви зможете дивитися пряму онлайн-трансляцію матчу ${team1Name} проти ${team2Name} українською або англійською мовою, а також стежити за зміною рахунку в реальному часі.`;
  }

  return (
    `Кіберспортивний матч з дисципліни ${gameFullName} між командами ${team1Name} та ${team2Name} в рамках престижного турніру ${tournamentFull}. ` +
    `${statusParagraph} ` +
    `Орієнтовний склад ${team1Name}: ${t1Players}. Склад ${team2Name}: ${t2Players}.`
  );
}