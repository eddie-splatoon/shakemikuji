import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// 公開のときに scripts/fetch-shifts.ts が作る。無ければシフトなし（ラッキーブキは全ブキから選ぶ）
const shifts = existsSync('shifts.json') ? JSON.parse(readFileSync('shifts.json', 'utf8')) : [];

export default defineConfig({
  base: '/shakemikuji/',
  // 小さなフォントを CSS に埋め込まない（使う文字の範囲だけを、必要なときに読み込ませる）
  build: {
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
    // 使っているライブラリのライセンスの一覧
    license: { fileName: 'licenses.md' },
  },
  define: { __SHIFTS__: JSON.stringify(shifts) },
  test: { environment: 'jsdom' },
});
