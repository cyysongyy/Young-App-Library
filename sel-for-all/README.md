# 心情小島 Feelings Island

One SEL app for every elementary student, combining the SEL apps in the Young App Library.
給每一位國小學生的 SEL App，整合 Young App Library 裡的 SEL 系列。

Open `index.html`. No build, no login, no network calls.

## How it works

Five islands, one for each of the school's SEL themes. Finishing an activity makes an island grow, whatever the answers were.

| Island | Theme | Activities |
|---|---|---|
| 心情燈塔 | 自我覺察 | feelings check, how strong is it, My words, mood chart |
| 平靜海灣 | 自我管理 | pufferfish breathing, slow breathing, calm tools |
| 放大鏡森林 | 社會覺察 | magnifying glass (the iceberg), feeling stories |
| 發言棒營地 | 關係技巧 | talking stick, kind words, talk cards, five signals |
| 四步路口 | 負責任的決定 | adventure, 停想選負責, My day, feelings maths |

Three activities are woven from several original apps:

- **小島大冒險**: one story through all five islands: colours, strength, breathing, iceberg, kind words, decision.
- **全班簽到**: check-in and Class Pulse without names: one boat per child, then a signal, a calm tool and a circle question to do together. A second check-in shows the change.
- **我的一天**: daily jobs plus a mood for each time of day, drawn as a chart.

The day opens with a theme question and closes with 放學圍圈.

## Where the ideas came from

- School lessons (classroom toolkit): five themes, circle questions and closing sentences, the magnifying glass, 停→想→選→負責.
- School SEL meetings: the iceberg, saying back what you heard, the talking stick, rock-paper-scissors and taking turns, noticing progress that is hard to see, taking the circle home. No case from a meeting is used.
- Student apps in the library: check-in, four-colour games, thermometer, kind words, five signals, 和平小島, Fun Check-in, SEL maths, some SEL 導航員 cards.

Class check-in with teacher dashboards, Class Pulse and the full SEL 導航員 card bank stay separate and are linked from 給老師與家長.

## Made for all

- 中文, 中文＋注音, 中文＋English, English
- Three reading levels that any child can choose
- Read aloud, with the sentence highlighted (uses the device's own voices)
- Every feeling has a colour, a shape, a face and a word
- Text sizes, clearer colours, a quiet screen with no movement
- Keyboard and screen reader support; no countdowns, no scores
- Signals and calm activities have another way to do them

## Privacy

Feelings and answers stay in the browser tab (`sessionStorage`) and vanish when it closes. Settings are kept on the device (`localStorage`). Nothing is sent anywhere. On a shared tablet, use 設定 → 換下一位同學.

## Changing the words

Text is in `data.js`, `school.js` and `quest.js`. After editing Chinese, run `tools/build.sh` to rebuild 注音 (`zhuyin.js`) and the font. Wrong 注音 can be corrected in `tools/readings.json`.

Font: [Huninn 粉圓](https://github.com/justfont/Huninn), SIL Open Font License (`FONT-LICENSE.txt`).
