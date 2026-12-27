# 心情小島 Feelings Island

One SEL app for every elementary student, combining the SEL apps in the Young App Library.
給每一位國小學生的 SEL App，整合 Young App Library 裡的 SEL 系列。

Open `index.html`. No build, no login, no network calls.

## What came from where

| Place in the app | Came from |
|---|---|
| 你現在覺得怎麼樣 (feelings check) | 我的心情簽到 (faces, 4/8/12 feelings), 情緒強度測試 |
| 我想說 (picture cards) | 心情句 from 四色 Phase 3; the picture-card format is new |
| 平靜角 | 四色 Phase 3, Class Pulse strategies, some SEL 導航員 cards |
| 情緒故事 | 情緒顏色探索遊戲, 校園心靈導航者, 四色 Phase 2, 情緒顏色遊戲, Emotion Color Game, SEL Emotion Game, My Emotion Palette |
| 好好說 | 詞彙解毒劑, The Power of Words |
| 五個手勢 | 辰光手勢大挑戰 |
| 我的一天 | 和平小島 |
| 心情溫度計 | 學校一天情緒溫度計, 情緒強度測試 |
| 聊天卡 | Fun Check-in (the 26 cards that suit children, reworded) |
| 心情數學 | SEL × 數學素養 |

Staff tools (class check-in, Class Pulse, meeting archive, SEL journey, full SEL 導航員 card bank) stay separate and are linked from 給老師與家長.

## Made for all

- 中文, 中文＋注音, 中文＋English, English
- Three reading levels that any child can choose
- Read aloud, with the sentence highlighted (uses the device's own voices)
- Every feeling has a colour, a shape, a face and a word
- Text sizes, clearer colours, a quiet screen with no movement
- Keyboard and screen reader support; no timers, no scores
- Signals and calm activities have another way to do them

## Privacy

Feelings and answers stay in the browser tab (`sessionStorage`) and vanish when it closes. Settings are kept on the device (`localStorage`). Nothing is sent anywhere. On a shared tablet, use 設定 → 換下一位同學.

## Changing the words

All text is in `data.js`. After editing Chinese, run `tools/build.sh` to rebuild 注音 (`zhuyin.js`) and the font. Wrong 注音 can be corrected in `tools/readings.json`.

Font: [Huninn 粉圓](https://github.com/justfont/Huninn), SIL Open Font License (`FONT-LICENSE.txt`).
