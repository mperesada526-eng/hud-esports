/**
 * Преобразует строку в безопасный URL slug
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Пробелы в дефисы
    .replace(/[^\w\-]+/g, '') // Удаляем спецсимволы
    .replace(/\-\-+/g, '-') // Убираем двойные дефисы
    .replace(/^-+/, '') // Убираем дефис в начале
    .replace(/-+$/, ''); // Убираем дефис в конце
}

/**
 * Генерирует SEO-friendly slug для матча (напр. "navi-vs-faze-123456")
 */
export function generateMatchSlug(
  team1Name: string,
  team2Name: string,
  pandascoreId: number
): string {
  const t1 = slugify(team1Name || 'tbd');
  const t2 = slugify(team2Name || 'tbd');
  return `${t1}-vs-${t2}-${pandascoreId}`;
}

/**
 * Генерирует SEO-friendly slug для команды (напр. "natus-vincere-1234")
 */
export function generateTeamSlug(
  teamName: string,
  pandascoreId: number
): string {
  const base = slugify(teamName || 'team');
  return `${base}-${pandascoreId}`;
}