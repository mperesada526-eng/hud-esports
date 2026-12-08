import { PandaScorePlayer, PandaScoreTeam } from '@/lib/pandascore/types';

/**
 * Известные украинские киберспортивные организации и теги (в нижнем регистре)
 */
const KNOWN_UKRAINIAN_ORG_KEYWORDS = [
  'natus vincere',
  'navi',
  'navi junior',
  'monte',
  'monte gen',
  'b8',
  'passion ua',
  'favbet',
  'kono',
  'kono.ecf',
  'lazer cats',
  'ikla',
  'leo team',
  'das',
  'naviation',
];

/**
 * Определяет, является ли команда украинской:
 * 1. Страна организации === 'UA'
 * 2. Название или акроним совпадает с известными украинскими тегами
 * 3. В составе команды есть хотя бы 1 игрок с гражданством 'UA'
 */
export function checkIsUkrainianTeam(
  team: PandaScoreTeam | null | undefined,
  players: PandaScorePlayer[] = []
): boolean {
  if (!team) return false;

  // 1. Проверка локации организации
  if (team.location && team.location.toUpperCase() === 'UA') {
    return true;
  }

  // 2. Проверка по названию и тегу
  const nameLower = team.name.toLowerCase().trim();
  const acronymLower = team.acronym ? team.acronym.toLowerCase().trim() : '';

  const isKnownOrg = KNOWN_UKRAINIAN_ORG_KEYWORDS.some(
    (keyword) =>
      nameLower === keyword ||
      acronymLower === keyword ||
      nameLower.includes(` ${keyword}`) ||
      nameLower.startsWith(`${keyword} `)
  );

  if (isKnownOrg) {
    return true;
  }

  // 3. Проверка наличия украинских игроков в составе
  const allPlayers = players.length > 0 ? players : team.players || [];
  const hasUkrainianPlayer = allPlayers.some(
    (player) => player.nationality && player.nationality.toUpperCase() === 'UA'
  );

  return hasUkrainianPlayer;
}