# シャケみくじ

サーモンランのバイト運を占う、1 ページのおみくじです。何度でも引けます。

**https://eddie-splatoon.github.io/shakemikuji/**

個人が作った非公式のファンサイトで、任天堂とは関係ありません。ゲームの画像・音声は使っていません。

## 仕組み

- サーバーの無い静的サイトです（Vite + TypeScript）。抽選はブラウザの中だけで行い、入力した名前は送信も保存もしません
- 運勢は 7 種類、文章は 20 本ずつ（`src/domain/messages.ts`）。同じ運勢の文章は、使い切るまでくり返しません
- ラッキーブキは、いまのサーモンランのシフトの編成から選びます。シフトは公開のとき（毎日 1 回と、`main` への push）に [Spla3 API](https://spla3.yuu26.com/) から取得してページに埋め込みます。わからないとき・すべてランダムの編成のときは、クマサン印を除いた全ブキから選びます
- 効果音は Web Audio API で合成しています（`src/infrastructure/web-audio-player.ts`）
- X・Bluesky・LINE は、文とリンクを入れた投稿画面を開きます。TikTok には同じ仕組みが無いので、結果の画像を共有メニュー（スマホ）に渡すか、保存して投稿します
- 投げ銭は [OFUSE](https://ofuse.me/) のページを開くリンクだけで、このサイトでは決済を扱いません。リンクは `index.html` の 2 か所（結果の下とフッター）にあります

## コードの構成

オニオンアーキテクチャで、依存は内側（domain）にだけ向けます。違反は `pnpm lint` で見つかります（`biome.json` の `overrides`）。

| 場所                 | 役割                                                                           | 依存してよい層      |
| -------------------- | ------------------------------------------------------------------------------ | ------------------- |
| `src/domain`         | 運勢・文章・ブキ・シフトのルール                                               | なし                |
| `src/application`    | おみくじを引く・効果音のオンとオフ。外側に任せることの interface（`ports.ts`） | domain              |
| `src/infrastructure` | 効果音・設定の保存・共有メニューの実装、Spla3 API の応答の変換                 | domain, application |
| `src/presentation`   | 画面と結果の画像                                                               | domain, application |
| `src/composition.ts` | 各層をつなぐ                                                                   | すべて              |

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

## 依存パッケージの更新

Dependabot が PR を作ります（`.github/dependabot.yml`）。

| 対象           | PR が出るとき            | マージ                                         |
| -------------- | ------------------------ | ---------------------------------------------- |
| npm パッケージ | 脆弱性が見つかったとき   | patch / minor は CI が通れば自動、major は手動 |
| GitHub Actions | 月 1 回（まとめて 1 本） | 手動                                           |

- GitHub の設定では、Dependabot の alerts と security updates、リポジトリの auto-merge を有効にし、`main` の ruleset で `ci` を必須にしておきます。`ci` を必須から外すと、CI を待たずに自動でマージされます
- 開発用の依存（`devDependencies`）の脆弱性のうち、影響が小さい種類のものは、GitHub の既定のルールがアラートを自動で閉じます。公開するページに入るパッケージは、閉じられないように `dependencies` に置きます
- 自動でマージした分は、`main` への push では公開されず、次の毎日の実行で公開されます。急ぐときは、Actions の画面で pages のワークフローを手動で実行してください
- GitHub Actions の更新は、公開に使うものが CI では動かないので、マージした後に pages のワークフローが成功したかを確かめてください
- budoux が依存する linkedom は、このサイトでは使わず、脆弱性のあるパッケージを含むので、入れないようにしています（`pnpm-workspace.yaml` の `overrides`）
