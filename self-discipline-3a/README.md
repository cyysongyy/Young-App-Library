# 三甲自律小宣言

三年甲班的自律卡片掛袋，做成 App。A digital version of the Year 3 class pocket chart. Open `index.html`; no login, nothing is sent anywhere.

| 卡片 | 行為 |
|---|---|
| 綠色 | 準時交功課 |
| 黃色 | 友善待人 |
| 橘色 | 座位整潔 |
| 紅色 | 有禮貌、守秩序 |

- 點口袋放卡片，再點一次收回。每人每天每種顏色一張。
- 火車的每節車廂是一種卡片，每扇窗是一位同學。點車廂可以一次給全班。
- 點名牌看自己累積的卡片。沒有排名。

**Student names must never be committed here.** The app shows seat numbers until a teacher types names in 設定; names and cards stay in that browser (`localStorage`).

Font: a subset of [Huninn 粉圓](https://github.com/justfont/Huninn) (`FONT-LICENSE.txt`). After changing any text:
`pyftsubset Huninn-Regular.ttf --text-file=index.html --flavor=woff2 --output-file=huninn-subset.woff2`
