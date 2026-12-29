# シャケみくじ

サーモンランのバイト運を占う、1 ページのおみくじです。何度でも引けます。

**https://eddie-splatoon.github.io/shakemikuji/**

個人が作った非公式のファンサイトで、任天堂とは関係ありません。ゲームの画像・音声は使っていません。

## 仕組み

- サーバーの無い静的サイトです（Vite + TypeScript）。抽選はブラウザの中だけで行い、入力した名前は送信も保存もしません
- 運勢は 7 種類、文章は 20 本ずつ（`src/fortune/messages.ts`）。同じ運勢の文章は、使い切るまでくり返しません
- ラッキーブキは、いまのサーモンランのシフトの編成から選びます。シフトは公開のとき（毎日 1 回と、`main` への push）に [Spla3 API](https://spla3.yuu26.com/) から取得してページに埋め込みます。わからないとき・すべてランダムの編成のときは、クマサン印を除いた全ブキから選びます
- 効果音は Web Audio API で合成しています（`src/sound.ts`）
- X・Bluesky・LINE は、文とリンクを入れた投稿画面を開きます。TikTok には同じ仕組みが無いので、結果の画像を共有メニュー（スマホ）に渡すか、保存して投稿します

## 開発

Node.js 24 と pnpm を使います。

```bash
pnpm install
pnpm dev        # http://localhost:5173/shakemikuji/
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm shifts` でシフトを取得すると、手元でもいまの編成のブキになります（`shifts.json`）。API に負担をかけないよう、必要なときだけ実行してください。

## 公開

`main` への push で GitHub Pages に公開します（`.github/workflows/pages.yml`）。

リポジトリに 60 日間動きが無いと、GitHub が毎日の実行を止めます。止まってもページは動きますが、ラッキーブキが全ブキから選ばれるようになります。Actions の画面で pages のワークフローを有効にし直すと戻ります。
