/* Activities woven from several of the original apps: the adventure (one story through all five islands),
   the whole-class check-in, and the strengths a child can notice in themselves. */
(function () {
  const D = window.DATA;
  /* other: what we see, feeling, what happened, need. say: helpful line first. road: icon, choice, for me, for others */
  D.QUESTS = [
    { b: 1, i: '🧩', n: ['掉了一地的拼圖', 'The spilled puzzle'], s: ['拼圖快要拼好了。同學跑過來，拼圖掉了一地！', 'Your puzzle is almost done. A classmate runs over and it falls all over the floor!'],
      o: { s: ['同學站著不動，沒有說話。', 'The classmate stands still and says nothing.'], f: 'yellow', w: ['他想來看你的拼圖，跑得太快了。', 'They wanted to see your puzzle and ran too fast.'], n: ['有機會說對不起', 'a chance to say sorry'] },
      say: [['「拼圖掉了，我很難過。你可以幫我嗎？」', '"My puzzle fell and I am sad. Can you help me?"'], ['「你走開！」', '"Go away!"'], ['什麼都不說，一直瞪他', 'Say nothing and glare at them']], re: ['他說：「對不起，我來幫你撿。」', 'They say: "I am sorry. I will help you pick it up."'],
      road: [['🤝', ['一起重新拼', 'Build it again together'], ['拼得比較快，還多了一個朋友', 'It goes faster and I have a friend with me'], ['他很高興可以幫忙', 'They are glad to help']], ['🧘', ['我想自己拼，請他在旁邊看', 'I build it myself while they watch'], ['照自己的方法拼，很安心', 'I do it my way and feel calm'], ['他知道你沒有討厭他', 'They know you do not dislike them']], ['🌙', ['先休息，明天再拼', 'Rest now, build it tomorrow'], ['累的時候可以停下來', 'I can stop when I am tired'], ['大家一起把拼圖收好', 'Everyone helps put the pieces away']]] },
    { b: 2, i: '🏃', n: ['掉棒的那一刻', 'The dropped baton'], s: ['接力賽最後一圈，隊友的棒子掉了。你們輸了。', 'It is the last lap of the relay. Your teammate drops the baton and you lose.'],
      o: { s: ['隊友低著頭，自己走到操場旁邊。', 'Your teammate looks down and walks off alone.'], f: 'blue', w: ['他練習了好多天，覺得都是自己害大家輸的。', 'They practised for days and think losing is all their fault.'], n: ['知道大家還是同一隊', 'to know you are still one team'] },
      say: [['「我也很想贏。你還好嗎？」', '"I wanted to win too. Are you okay?"'], ['「都是你害的！」', '"It is all your fault!"'], ['跟別人說：「下次不要跟他一組。」', 'Tell others: "Let us not team up with them again."']], re: ['他說：「謝謝你。我以為你們都在生氣。」', 'They say: "Thank you. I thought you were all angry."'],
      road: [['👟', ['約他下課一起練傳棒', 'Ask them to practise passing at break'], ['下次更有把握', 'I will feel surer next time'], ['他覺得自己還有機會', 'They feel they have another chance']], ['🚶', ['先陪他走回教室', 'Walk back to class with them'], ['心情慢慢平靜下來', 'I slowly calm down too'], ['他不用自己一個人難過', 'They do not have to be sad alone']], ['📣', ['跟全隊說：「大家都辛苦了。」', 'Tell the team: "We all worked hard."'], ['記得自己也很努力', 'I remember that I tried hard too'], ['整隊的氣氛變好了', 'The whole team feels better']]] },
    { b: 3, i: '📷', n: ['沒有我的合照', 'The photo without me'], s: ['你看到一張合照，才知道朋友週末一起出去玩，沒有找你。', 'You see a group photo and find out your friends went out at the weekend without asking you.'],
      o: { s: ['好朋友今天看到你，馬上把頭轉開。', 'Your good friend sees you today and quickly looks away.'], f: 'yellow', w: ['他知道沒有找你，可是不知道怎麼開口。', 'They know you were left out, but do not know how to bring it up.'], n: ['一個可以說實話的機會', 'a chance to be honest'] },
      say: [['「我看到照片，有點失望。可以跟我說怎麼了嗎？」', '"I saw the photo and felt let down. Can you tell me what happened?"'], ['「我們不是朋友了。」', '"We are not friends any more."'], ['在群組裡說話酸他', 'Make a mean joke about it in the group chat']], re: ['他說：「對不起，我應該先告訴你的。」', 'They say: "I am sorry. I should have told you."'],
      road: [['📅', ['約他下週一起做一件事', 'Plan something together next week'], ['有期待的事', 'I have something to look forward to'], ['他有機會補回來', 'They get a chance to make up for it']], ['🌱', ['先給自己幾天，再決定', 'Give myself a few days first'], ['不用急著說沒關係', 'I do not have to say "it is fine" right away'], ['他知道你需要一點時間', 'They know you need some time']], ['👩‍🏫', ['找一個信任的大人聊聊', 'Talk to an adult I trust'], ['有人陪我一起想', 'Someone thinks it through with me'], ['朋友之間的事不會越來越糟', 'Things are less likely to get worse between you']]] }
  ];
  D.WINGS = [['🦁', ['勇氣', 'Courage']], ['🐢', ['耐心', 'Patience']], ['👂', ['傾聽', 'Listening']], ['💎', ['誠實', 'Honesty']], ['🧣', ['體貼', 'Kindness']], ['🌱', ['不放棄', 'Not giving up']]];
  /* what a class can do together, by its most common feeling: signal number, calm tool, what the leader can say */
  D.CLASS = {
    red: { g: 0, t: 'puffer', l: ['有些人心裡有火。我們先一起降溫，等一下再說。', 'Some of us feel some fire inside. Let us cool down together first and talk later.'] },
    yellow: { g: 4, t: 'breath', l: ['有些人有一點緊張。我們一次只做一小步就好。', 'Some of us feel nervous. We only need to take one small step at a time.'] },
    blue: { g: 3, t: 'kind', l: ['有些人心裡下著小雨。今天我們多看看身邊的人。', 'It is raining inside for some of us. Let us look out for each other today.'] },
    green: { g: 1, t: 'thanks', l: ['有些人覺得很平靜、很快樂。把這個感覺分給別人吧。', 'Some of us feel calm and happy. Let us share it.'] },
    mix: { g: 4, t: 'senses', l: ['有些人說不上來，這很正常。我們先回到現在。', 'Some of us are not sure, and that is normal. Let us come back to now.'] }
  };
  Object.assign(D.W, {
    mQuest: ['小島大冒險', 'Island adventure'], mQuestD: ['一個故事，走過五座小島', 'One story across all five islands'], questGo: ['出發', 'Set off'],
    qCalm: ['先讓河豚變小', 'Shrink the pufferfish first'], qCalmD: ['感覺越強，就多呼吸幾次。', 'The stronger the feeling, the more breaths we take.'], qSkip: ['我想直接往前走', 'I want to move on'],
    qAgain: ['現在，這個感覺有多強？', 'How strong is the feeling now?'], qStill: ['還是很強也沒關係。你可以在這裡停下來，去找大人。', 'It is okay if it is still strong. You can stop here and find an adult.'],
    qLens: ['看看另一個人', 'Look at the other person'], qSay: ['拿起發言棒，你想怎麼說？', 'Take the talking stick. What will you say?'], qRoad: ['接下來，走哪一條路？', 'Which path comes next?'], qRoadD: ['三條路都可以。想想看，哪一條適合你？', 'All three are fine. Which one suits you?'],
    wingQ: ['今天的你，長出了什麼？', 'What did you grow today?'], wingD: ['有些進步別人看不見，你自己知道。', 'Some progress is hard for others to see. You know it is there.'], wings: ['我長出的翅膀', 'My wings'],
    note: ['我的冒險筆記', 'My adventure notes'], nFelt: ['我覺得', 'I felt'], nSaw: ['我看見他需要', 'I saw they needed'], nSaid: ['我說', 'I said'], nChose: ['我選了', 'I chose'], nGrew: ['我長出了', 'I grew'], other: ['看別的冒險', 'Other adventures'],
    mClass: ['全班簽到', 'Class check-in'], mClassD: ['一人一艘船，看看全班的心情', 'One boat each. See how the class feels'],
    clTip: ['輪流點一個心情。不用說名字，船上也不會寫。', 'Take turns to tap a feeling. No names are asked for or shown.'], clThanks: ['你的小船出發了！', 'Your boat has set off!'], clPass: ['請傳給下一位。', 'Please pass it on.'], clNext: ['我是下一位', 'I am next'], clDone: ['大家都簽好了', 'Everyone has checked in'],
    clCount: ['已經出發的小船', 'Boats on the sea'], clSea: ['我們班的心情海', 'Our class sea'], clAll: ['每一種心情都有位子。', 'There is room for every feeling.'], clPlan: ['我們可以一起做', 'What we can do together'], clSay: ['帶領的人可以說', 'The leader can say'], clSig: ['一起比手勢', 'Do this signal together'], clAsk: ['圍圈聊一聊', 'Talk in the circle'],
    clAgain: ['做完了，再簽一次', 'We did it. Check in again'], clBefore: ['第一次', 'First time'], clAfter: ['第二次', 'Second time'], clClear: ['清掉，重新開始', 'Clear and start again'],
    dmQ: ['這時候的心情', 'My feeling at this time'], dmChart: ['看我的一天', 'See my day'], dmTip: ['在每個時間記下心情，就會畫成圖。', 'Mark your feeling at each time to build the chart.'], none: ['還沒記', 'Not marked'],
    snd: ['音效', 'Sounds'], sndD: ['小島長大的時候，有小小的聲音', 'A soft sound when your island grows']
  });
  D.UI.mDayD = ['每天的小任務，加上每個時間的心情', 'Small jobs for each day, and how you feel at each time'];
  // the order of a school day
  const order = ['morning', 'cool', 'afternoon', 'notebook', 'home'];
  D.ROUTINES.sort((a, b) => order.indexOf(a.t[0][0].split('_')[0]) - order.indexOf(b.t[0][0].split('_')[0]));
})();
