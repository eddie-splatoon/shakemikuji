// サーモンランのシフトを Spla3 API（https://spla3.yuu26.com/）から取得し、shifts.json に書き出す。
// 公開のとき（1 日 1 回）に GitHub Actions で実行し、ページに埋め込む。閲覧者のブラウザからは API に接続しない。
// API の注意事項に従い、連絡先入りの User-Agent を付け、短時間に何度も実行しない
import { writeFile } from 'node:fs/promises';
import { parseShifts } from '../src/infrastructure/spla3-shifts.ts';

const API = 'https://spla3.yuu26.com/api';
const USER_AGENT = 'shakemikuji (+https://github.com/eddie-splatoon/shakemikuji)';

async function fetchShifts(path: string) {
  const res = await fetch(`${API}/${path}`, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return parseShifts(await res.json());
}

const shifts = await fetchShifts('coop-grouping/schedule');
// 応答の形が変わったときに、空のまま公開しない
if (shifts.length === 0) throw new Error('No shifts were found in the response');

// バイトチームコンテストは開催されていないことが多いので、取れなくても続ける。
// 開催中はこちらの編成を使うので、先に並べる（luckyWeapons は先のものを選ぶ）
const contests = await fetchShifts('coop-grouping-team-contest/schedule').catch((error) => {
  console.warn('Failed to fetch the team contest schedule:', error);
  return [];
});

await writeFile('shifts.json', JSON.stringify([...contests, ...shifts]));
for (const { start, end, weapons } of [...contests, ...shifts]) {
  const [from, to] = [start, end].map((time) => new Date(time).toISOString());
  console.log(`${from} - ${to} ${weapons.join(' / ') || '(random)'}`);
}
