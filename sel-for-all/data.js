/* 心情小島 Feelings Island — all words live here, as [中文, English] pairs.
   After changing any Chinese text run tools/build.sh so 注音 and the font are rebuilt. */
(function () {
  const FEELINGS = [
    { z: 'red',    k: '生氣',     n: ['生氣', 'Angry'],        d: ['心裡有一團火', 'Like a fire inside'], b: 1 },
    { z: 'yellow', k: '焦慮',     n: ['緊張', 'Nervous'],      d: ['心跳快快的，有點擔心', 'My heart is fast. I am worried'], b: 1 },
    { z: 'blue',   k: '沮喪',     n: ['難過', 'Sad'],          d: ['心裡下著小雨', 'Like rain inside'], b: 1 },
    { z: 'green',  k: '平和快樂', n: ['平靜快樂', 'Calm and happy'], d: ['心裡暖暖的，穩穩的', 'Warm and steady inside'], b: 1 },
    { z: 'red',    k: '挫折',     n: ['挫折', 'Frustrated'],   d: ['試了好多次，還是不行', 'I keep trying and it does not work'], b: 2 },
    { z: 'yellow', k: '害怕',     n: ['害怕', 'Scared'],       d: ['好想躲起來', 'I want to hide'], b: 2 },
    { z: 'blue',   k: '孤單',     n: ['孤單', 'Lonely'],       d: ['好像沒有人陪我', 'It feels like nobody is with me'], b: 2 },
    { z: 'green',  k: '開心興奮', n: ['開心興奮', 'Excited'],  d: ['好想跳起來', 'I want to jump up'], b: 2 },
    { z: 'red',    k: '嫉妒',     n: ['嫉妒', 'Jealous'],      d: ['別人有，我也好想要', 'Someone has what I want'], b: 3 },
    { z: 'yellow', k: '壓力大',   n: ['壓力大', 'Stressed'],   d: ['事情好多，喘不過氣', 'Too much to do. I can hardly breathe'], b: 3 },
    { z: 'blue',   k: '失望',     n: ['失望', 'Disappointed'], d: ['期待的事沒有發生', 'The thing I hoped for did not happen'], b: 3 },
    { z: 'green',  k: '自信自豪', n: ['有自信', 'Proud'],      d: ['我做到了', 'I did it'], b: 3 }
  ];

  const ZONES = {
    red:    { n: ['紅色', 'Red'],    f: ['生氣', 'Angry'],   shape: 'tri',
      msg: ['生氣是很正常的感覺。它在告訴你：有一件事讓你不舒服。', 'Feeling angry is normal. It tells you that something is not okay for you.'],
      tools: ['breath', 'squeeze', 'feet', 'water'] },
    yellow: { n: ['黃色', 'Yellow'], f: ['緊張', 'Nervous'], shape: 'dia',
      msg: ['緊張是大腦在保護你。我們一起慢下來。', 'Feeling nervous is your brain trying to protect you. Let us slow down together.'],
      tools: ['breath', 'senses', 'bubbles', 'ready'] },
    blue:   { n: ['藍色', 'Blue'],   f: ['難過', 'Sad'],     shape: 'drop',
      msg: ['難過的時候，不用假裝沒事。想哭也可以。', 'When you are sad, you do not have to pretend. It is okay to cry.'],
      tools: ['kind', 'stars', 'balloon', 'breath'] },
    green:  { n: ['綠色', 'Green'],  f: ['平靜快樂', 'Calm and happy'], shape: 'round',
      msg: ['真好！記住這個感覺，它可以陪你一整天。', 'Lovely! Remember this feeling. It can stay with you all day.'],
      tools: ['thanks', 'cheer', 'stars', 'goal'] },
    mix:    { n: ['不確定', 'Not sure'], f: ['不知道，或是很多種', 'I do not know, or many at once'], shape: 'mix',
      msg: ['不知道也沒關係。心裡同時有很多感覺，是很常見的事。', 'It is okay not to know. Having many feelings at once is very common.'],
      tools: ['senses', 'breath', 'finger', 'kind'] }
  };

  const LEVELS = [['一點點', 'A little'], ['中等', 'Medium'], ['很強', 'Very strong']];

  /* k: breath | bubbles | stars are played on screen; the rest are step cards */
  const TOOLS = {
    breath:  { i: '🌬️', n: ['慢慢呼吸', 'Slow breathing'], d: ['跟著圓圈，吸氣四下，吐氣六下', 'Follow the circle: in for 4, out for 6'], play: 1 },
    bubbles: { i: '🫧', n: ['戳泡泡', 'Pop the bubbles'], d: ['把擔心一個一個戳破', 'Pop your worries one by one'], play: 1 },
    stars:   { i: '⭐', n: ['收集星星', 'Collect stars'], d: ['點三顆星星，幫自己加一點能量', 'Tap three stars to give yourself some energy'], play: 1 },
    senses:  { i: '👀', n: ['五四三二一', 'Five, four, three, two, one'], d: ['用感官回到現在', 'Use your senses to come back to now'],
      s: [['找出五樣你看到或聽到的東西', 'Find 5 things you can see or hear'], ['找出四樣你摸得到的東西', 'Find 4 things you can touch'], ['找出三種聲音，或是三種顏色', 'Find 3 sounds, or 3 colours'], ['找出兩種味道', 'Find 2 smells'], ['對自己說一句好話', 'Say 1 kind thing to yourself']] },
    squeeze: { i: '✊', n: ['用力再放鬆', 'Squeeze and let go'], d: ['讓身體把力氣放掉', 'Let your body drop the tension'],
      s: [['用力握拳，數到五', 'Squeeze your hands and count to 5'], ['慢慢放開', 'Slowly let go'], ['再做兩次。手不方便，可以用肩膀或臉來做', 'Do it 2 more times. You can use your shoulders or face instead of your hands']] },
    feet:    { i: '🦶', n: ['找到地板', 'Find the ground'], d: ['感覺地板或椅子托住你', 'Feel the floor or chair holding you'],
      s: [['坐好或站好，用你舒服的姿勢', 'Sit or stand in a way that feels good'], ['感覺地板、椅子或輪椅正托著你', 'Feel the floor, chair or wheelchair holding you up'], ['停三秒，再做三次', 'Stay for 3 seconds. Do it 3 more times']] },
    water:   { i: '🥤', n: ['離開一下', 'Step away'], d: ['先休息，等一下再說', 'Rest first, talk later'],
      s: [['跟大人說：「我需要休息一下」', 'Tell an adult: "I need a break"'], ['喝口水，或是洗洗臉', 'Drink some water or wash your face'], ['等心裡降溫了，再說發生什麼事', 'When you feel cooler, say what happened']] },
    ready:   { i: '📋', n: ['我準備好的事', 'Things I have ready'], d: ['讓大腦放心一點', 'Help your brain relax'],
      s: [['想一件你已經準備好的事', 'Think of one thing you already have ready'], ['再想一件，寫下來或說出來都可以', 'Think of one more. You can write it or say it'], ['選一小步，現在只做這一步', 'Pick one small step. Do only that step now']] },
    kind:    { i: '💙', n: ['溫柔的話', 'Kind words for me'], d: ['像對好朋友那樣，對自己說話', 'Talk to yourself like a good friend'],
      s: [['把手放在胸口，或是抱一個軟軟的東西', 'Put a hand on your chest, or hold something soft'], ['對自己說：「我現在很難過，這是可以的」', 'Tell yourself: "I am sad right now, and that is okay"'], ['想一個你信任的人，去找他說說話', 'Think of someone you trust and go talk to them']] },
    balloon: { i: '🎈', n: ['我是氣球', 'I am a balloon'], d: ['吸氣變大，吐氣變小', 'Grow as you breathe in, shrink as you breathe out'],
      s: [['吸氣，讓身體慢慢變大', 'Breathe in and let your body grow'], ['吐氣，讓身體軟軟的變小', 'Breathe out and let your body go soft and small'], ['再做兩次', 'Do it 2 more times']] },
    finger:  { i: '🔥', n: ['暖暖的手', 'Warm hands'], d: ['感覺手心的溫度', 'Feel the heat in your hands'],
      s: [['兩隻手搓一搓。也可以搓搓衣服或膝蓋', 'Rub your hands together. You can rub your sleeve or knee instead'], ['停下來，感覺熱熱的地方', 'Stop and feel the warm spot'], ['把溫暖的手放在肚子或臉上', 'Put your warm hands on your tummy or face']] },
    alarm:   { i: '⏰', n: ['我的聲音', 'My sound'], d: ['用一個聲音說出現在的能量', 'Show your energy with one sound'],
      s: [['想一想：你現在的能量像什麼聲音？', 'Think: what sound is your energy like now?'], ['小聲發出來，或是用動作表演', 'Make it quietly, or act it out'], ['想要更有活力，就換一個有精神的聲音', 'Want more energy? Try a brighter sound']] },
    thanks:  { i: '🙏', n: ['說謝謝', 'Say thank you'], d: ['快樂會越分越多', 'Happiness grows when you share it'],
      s: [['想一個今天幫過你的人', 'Think of someone who helped you today'], ['想想他做了什麼', 'Think about what they did'], ['跟他說謝謝。用說的、比的、寫的或畫的都可以', 'Thank them. You can say, sign, write or draw it']] },
    cheer:   { i: '📣', n: ['秘密加油隊', 'Secret cheerleader'], d: ['悄悄幫同學加油', 'Quietly cheer for a classmate'],
      s: [['找一個看起來有點累的同學', 'Find a classmate who looks a bit tired'], ['在心裡對他說：「加油」', 'In your heart, tell them: "You can do it"'], ['想一件你可以幫他的小事', 'Think of one small way to help']] },
    goal:    { i: '🎯', n: ['今天的小目標', 'A small goal for today'], d: ['小小的就很好', 'Small is good'],
      s: [['想一件今天想做到的小事', 'Think of one small thing you want to do today'], ['想想什麼時候做', 'Think about when you will do it'], ['告訴一個人，請他幫你加油', 'Tell someone, and ask them to cheer for you']] }
  };

  const WHY = {
    red: ['先讓身體慢下來，再把話說出來，別人才聽得懂你要什麼。', 'When you slow down first and then speak, people can understand what you need.'],
    yellow: ['躲開會讓擔心變大。一次做一小步，擔心就會變小。', 'Hiding makes worry bigger. One small step at a time makes it smaller.'],
    blue: ['難過不是你的錯。說出來，或是有人陪，心裡會輕一點。', 'Being sad is not your fault. Talking or having company makes it lighter.'],
    green: ['把快樂分給別人，快樂會變多。', 'When you share happiness, it grows.']
  };
  /* b = reading band, c = the feeling many people have, o = choices, the first one is the helpful one (shuffled on screen) */
  const STORIES = [
    { b: 1, c: 'red', i: '✏️', s: ['朋友沒有問你，就拿走你的橡皮擦。', 'A friend takes your eraser without asking.'],
      o: [['深呼吸，再說：「我不喜歡這樣。」', 'Take a breath. Say: "I do not like that."'], ['大聲罵他', 'Yell at them'], ['不說話，一直生氣', 'Say nothing and stay angry']] },
    { b: 1, c: 'red', i: '🛑', s: ['有人推你。你的肚子熱熱的。', 'Someone pushes you. Your tummy feels hot.'],
      o: [['說「停！」，走開，告訴老師', 'Say "Stop!", move away, tell a teacher'], ['推回去', 'Push them back'], ['忍住，誰都不說', 'Keep it in and tell nobody']] },
    { b: 1, c: 'yellow', i: '🏫', s: ['你第一天到新學校。你的手在發抖。', 'It is your first day at a new school. Your hands are shaking.'],
      o: [['找老師或一個同學，說「你好」', 'Find a teacher or a classmate and say "Hello"'], ['躲在桌子下面', 'Hide under the desk'], ['一直想：「沒有人喜歡我」', 'Keep thinking: "Nobody likes me"']] },
    { b: 1, c: 'yellow', i: '📝', s: ['明天要考試。你有點擔心。', 'There is a test tomorrow. You are a bit worried.'],
      o: [['看一點書，早一點睡', 'Read a little, then sleep early'], ['整晚看電視', 'Watch TV all night'], ['一直想：「我一定考不好」', 'Keep thinking: "I will do badly"']] },
    { b: 1, c: 'blue', i: '☁️', s: ['你最好的朋友今天都沒有理你。', 'Your best friend did not talk to you today.'],
      o: [['輕輕問他：「你今天還好嗎？」', 'Gently ask: "Are you okay today?"'], ['再也不跟他說話', 'Never talk to them again'], ['跟別人說他的壞話', 'Say bad things about them']] },
    { b: 1, c: 'blue', i: '🐶', s: ['你的寵物死掉了。你很想牠。', 'Your pet died. You miss it a lot.'],
      o: [['跟家人說說牠的事，想哭就哭', 'Talk about your pet with family. Cry if you want to'], ['假裝沒事，誰都不說', 'Pretend you are fine and tell nobody'], ['對自己說：「都是我的錯」', 'Tell yourself: "It is all my fault"']] },
    { b: 1, c: 'green', i: '🤝', s: ['你幫同學撿起鉛筆。他對你笑了。', 'You pick up a classmate\'s pencil. They smile at you.'],
      o: [['笑一笑，說：「不客氣！」', 'Smile and say: "You are welcome!"'], ['到處跟人說你有多棒', 'Tell everyone how great you are'], ['叫他給你東西', 'Ask them to give you something']] },
    { b: 1, c: 'green', i: '🎂', s: ['今天是你的生日。大家對你說：「生日快樂！」', 'It is your birthday. Everyone says: "Happy birthday!"'],
      o: [['說：「謝謝大家，我好開心！」', 'Say: "Thank you, everyone. I am happy!"'], ['只看禮物，不看人', 'Look only at the presents'], ['說別人的禮物太小', 'Say a present is too small']] },

    { b: 2, c: 'red', i: '💔', s: ['好朋友不小心弄壞了你最喜歡的東西。', 'A good friend breaks your favourite thing by accident.'],
      o: [['先深呼吸，再告訴他你的感覺', 'Breathe first, then tell them how you feel'], ['馬上大聲罵他', 'Shout at them right away'], ['偷偷弄壞他的東西', 'Secretly break something of theirs']] },
    { b: 2, c: 'red', i: '🎮', s: ['玩遊戲的時候，你連續輸了好幾次。', 'You lose a game again and again.'],
      o: [['先離開一下，數到十，等一下再玩', 'Take a break, count to 10, play later'], ['說都是別人害你輸的', 'Say it is everyone else\'s fault'], ['把東西用力摔在地上', 'Throw things on the floor']] },
    { b: 2, c: 'yellow', i: '🎤', s: ['下週你要在全班面前報告。', 'Next week you will present to the whole class.'],
      o: [['先練習幾次，請朋友或家人聽聽看', 'Practise a few times with a friend or family'], ['假裝肚子痛，不去學校', 'Pretend to be sick and stay home'], ['什麼都不準備', 'Do not prepare at all']] },
    { b: 2, c: 'yellow', i: '🙋', s: ['老師突然請你回答問題，可是你還沒準備好。', 'The teacher suddenly asks you a question. You are not ready.'],
      o: [['說：「請給我一點時間想一想。」', 'Say: "Please give me some time to think."'], ['低頭假裝沒聽到', 'Look down and pretend not to hear'], ['亂說一個答案，然後生氣', 'Shout out any answer, then get angry']] },
    { b: 2, c: 'blue', i: '🚚', s: ['你最好的朋友要搬去很遠的地方。', 'Your best friend is moving far away.'],
      o: [['告訴他你會想他，約好繼續聯絡', 'Tell them you will miss them and plan to keep in touch'], ['覺得是自己不夠好', 'Think you were not good enough'], ['假裝不在乎', 'Pretend you do not care']] },
    { b: 2, c: 'blue', i: '🧩', s: ['你做了很久的模型，被弟弟妹妹弄壞了。', 'You worked on a model for a long time. Your little brother or sister broke it.'],
      o: [['先難過一下，再想想怎麼修，或是一起重做', 'Be sad for a while, then think how to fix it or build it again together'], ['對自己說：「我什麼都做不好」', 'Tell yourself: "I cannot do anything right"'], ['再也不做模型了', 'Never make a model again']] },
    { b: 2, c: 'green', i: '🏅', s: ['你一直很努力，這次進步了好多！', 'You worked hard, and you improved a lot this time!'],
      o: [['跟家人分享，謝謝幫助你的人', 'Share it with family and thank the people who helped'], ['在考不好的同學面前炫耀', 'Show off to someone who did badly'], ['要爸媽買很多東西給你', 'Demand lots of presents']] },
    { b: 2, c: 'green', i: '🏆', s: ['你和朋友一起做的作品得獎了！', 'The project you made with friends won a prize!'],
      o: [['謝謝每一個幫忙的人，一起慶祝', 'Thank everyone who helped and celebrate together'], ['說都是你一個人做的', 'Say you did it all by yourself'], ['笑沒有得獎的人', 'Laugh at people who did not win']] },

    { b: 3, c: 'red', i: '📚', s: ['分組報告快到期限了，組員卻一直聊天。你氣到想摔課本。', 'Your group project is almost due, but your teammates keep chatting. You are so angry you want to throw your book.'],
      o: [['先暫停，慢慢吐氣，再說清楚誰做哪一部分；還是不行就請老師幫忙', 'Pause and breathe out slowly. Then agree who does what. If that fails, ask the teacher'], ['當場大吼，讓大家知道你不好惹', 'Yell so everyone knows not to mess with you'], ['忍著不說，回家上網罵他們', 'Say nothing, then insult them online']] },
    { b: 3, c: 'red', i: '💬', s: ['有人在背後說你比賽作弊，可是你沒有。', 'Someone is telling people that you cheated in a game. You did not.'],
      o: [['先離開冷靜，再請老師或輔導室幫忙說清楚', 'Move away and cool down, then ask a teacher or counsellor to help clear it up'], ['馬上去找他打架', 'Go and fight them'], ['偷偷弄壞他的文具', 'Secretly break their things']] },
    { b: 3, c: 'red', i: '🎖️', s: ['好朋友得了獎，你也很努力，卻沒有得獎。', 'Your good friend won an award. You worked hard too, but you did not.'],
      o: [['承認自己有點羨慕，恭喜他，再想想自己的下一步', 'Admit you feel a bit jealous, congratulate them, then think about your own next step'], ['說他只是運氣好', 'Say they were just lucky'], ['從此不想努力了', 'Decide to stop trying']] },
    { b: 3, c: 'yellow', i: '🌙', s: ['明天有重要的考試。你躺在床上，心跳很快，睡不著。', 'There is a big exam tomorrow. You are in bed, your heart is racing, and you cannot sleep.'],
      o: [['慢慢呼吸，寫下三件已經準備好的事', 'Breathe slowly and write down 3 things you have already prepared'], ['爬起來讀到天亮', 'Get up and study until morning'], ['一直想：「考壞了怎麼辦」', 'Keep thinking: "What if I fail?"']] },
    { b: 3, c: 'yellow', i: '🎙️', s: ['老師說，下週由你代表全班在集會上報告。', 'Your teacher says you will speak for your class at assembly next week.'],
      o: [['拆成小步驟：先寫大綱，再找信任的人試講', 'Break it into small steps: write an outline, then practise with someone you trust'], ['那天請假', 'Stay home that day'], ['不準備，上台再說', 'Do not prepare and hope for the best']] },
    { b: 3, c: 'blue', i: '📉', s: ['你準備了很久，成績卻退步了。', 'You prepared for a long time, but your grade went down.'],
      o: [['讓自己難過一下，再跟老師討論怎麼調整', 'Let yourself be sad for a while, then talk with a teacher about what to change'], ['把考卷撕掉，當作沒發生', 'Tear up the paper and pretend it never happened'], ['放棄這個科目', 'Give up on the subject']] },
    { b: 3, c: 'blue', i: '👥', s: ['下課時，你最好的朋友跟別人玩，沒有找你。', 'At break, your best friend plays with other people and does not ask you.'],
      o: [['問問能不能一起玩，也試著認識別的同學', 'Ask if you can join, and try getting to know others too'], ['叫別人不要跟他玩', 'Tell others not to play with your friend'], ['整天不跟任何人說話', 'Talk to nobody all day']] },
    { b: 3, c: 'red', i: '🛟', s: ['你看到有人一直欺負一個同學。', 'You see someone bullying a classmate again and again.'],
      o: [['先注意安全，再馬上告訴大人，之後去陪陪那位同學', 'Stay safe, tell an adult right away, then keep the classmate company'], ['拍影片傳給大家看', 'Film it and share it with everyone'], ['假裝沒看到', 'Pretend you did not see']],
      w: ['告訴大人不是告狀，是在保護人。你不用自己一個人處理。', 'Telling an adult is not tattling. It protects people. You do not have to handle it alone.'] },
    { b: 3, c: 'green', i: '🧹', s: ['你今天心情很好，看到值日生掃得很辛苦。', 'You are in a good mood today, and you see the class helper working hard.'],
      o: [['走過去問：「需要幫忙嗎？」', 'Go over and ask: "Do you need help?"'], ['笑他掃得不乾淨', 'Laugh at how they clean'], ['裝作沒看到', 'Pretend not to see']] },
    { b: 3, c: 'green', i: '📖', s: ['早自習很安靜，你覺得心裡很平穩。', 'Morning reading time is quiet, and you feel steady inside.'],
      o: [['好好享受，順便寫下今天的一個小目標', 'Enjoy it, and write down one small goal for today'], ['故意發出聲音，讓大家看你', 'Make noise to get attention'], ['找隔壁同學傳紙條', 'Pass notes to your neighbour']] }
  ];

  /* w = silly word that can take the place of a hurtful one */
  const WORDS = [
    { b: 1, i: '🍗', w: ['臭襪子', 'smelly socks'], s: ['你最愛的雞腿飯賣完了！', 'Your favourite chicken lunch is sold out!'],
      o: [['「臭襪子！我好失望。我選別的吧。」', '"Smelly socks! I am disappointed. I will pick another one."'], ['「我討厭你們！」', '"I hate you all!"'], ['把便當丟掉', 'Throw the lunch away']] },
    { b: 1, i: '🖍️', w: ['綠色大恐龍', 'big green dinosaur'], s: ['好朋友不小心弄斷了你的蠟筆。', 'A friend breaks your crayon by accident.'],
      o: [['「我難過得像一隻綠色大恐龍！下次請小心。」', '"I am as sad as a big green dinosaur! Please be careful next time."'], ['「我再也不跟你玩了！」', '"I will never play with you again!"'], ['也弄斷他的蠟筆', 'Break their crayon too']] },
    { b: 1, i: '🏀', w: ['馬鈴薯泥', 'mashed potatoes'], s: ['你投籃，球沒有進。', 'You shoot the ball and miss.'],
      o: [['「我的手像馬鈴薯泥！再試一次！」', '"My hands are mashed potatoes! I will try again!"'], ['「我再也不打球了！」', '"I will never play again!"'], ['「都是你們害的！」', '"It is all your fault!"']] },
    { b: 1, i: '📺', w: ['外太空', 'outer space'], s: ['你在看電視，弟弟妹妹把它轉走了。', 'You are watching TV. Your little brother or sister changes the channel.'],
      o: [['「我的耐心飛到外太空了！可以讓我看完嗎？」', '"My patience flew to outer space! Can I finish this show?"'], ['「走開！」', '"Go away!"'], ['把遙控器藏起來', 'Hide the remote']] },
    { b: 1, i: '🚶', w: null, s: ['你在排隊。有人插隊，站到你前面。', 'You are in line. Someone cuts in front of you.'],
      o: [['「請排隊，我在你前面。」', '"Please line up. I was here first."'], ['把他推開', 'Push them away'], ['「你很討厭！」', '"You are so annoying!"']] },

    { b: 2, i: '🎮', w: ['融化的果凍', 'melted jelly'], s: ['隊友失誤，你們輸了比賽。', 'A teammate makes a mistake and your team loses.'],
      o: [['「這場像融化的果凍！我有點生氣，下次換個方法吧。」', '"That game was melted jelly! I am a bit angry. Let us try another way next time."'], ['「都是你害的！」', '"This is all your fault!"'], ['不說話，直接把他封鎖', 'Say nothing and block them']] },
    { b: 2, i: '🎨', w: ['雲霄飛車', 'roller coaster'], s: ['同學說你的畫很醜。', 'A classmate says your drawing is ugly.'],
      o: [['「你這樣說，我很難過。我喜歡我的畫。」', '"That hurts my feelings. I like my drawing."'], ['「你的更醜！」', '"Yours is uglier!"'], ['再也不畫畫了', 'Never draw again']] },
    { b: 2, i: '💦', w: ['滑倒的香蕉皮', 'slippery banana peel'], s: ['水壺倒了，你的考卷都濕了。', 'Your water bottle falls and your paper gets wet.'],
      o: [['「真是滑倒的香蕉皮！我先擦乾，再告訴老師。」', '"What a slippery banana peel! I will dry it, then tell the teacher."'], ['「是誰弄的？你完蛋了！」', '"Who did this? You are in trouble!"'], ['把考卷丟掉', 'Throw the paper away']] },
    { b: 2, i: '🤕', w: null, s: ['你在走廊被撞倒。那個同學不是故意的，他很緊張。', 'Someone knocks you over in the hallway. It was an accident, and they look nervous.'],
      o: [['「我還好。下次請慢一點。」', '"I am okay. Please slow down next time."'], ['「你沒長眼睛嗎？」', '"Are you blind?"'], ['一整天瞪著他', 'Glare at them all day']],
      y: ['平靜的話，會讓兩個人都慢下來。拿別人的身體來罵人，會傷到很多人。', 'Calm words slow both of you down. Using someone\'s body as an insult hurts many people.'] },
    { b: 2, i: '🗯️', w: null, s: ['有個同學說你「不聰明」，說了好多次。', 'A classmate keeps saying you are "not smart".'],
      o: [['「這樣說讓我難過，請你停下來。」再告訴老師', '"That makes me sad. Please stop." Then tell a teacher'], ['用更難聽的話罵回去', 'Say something even worse'], ['相信他說的是真的', 'Believe that it is true']],
      y: ['說清楚你的界線。如果他不停，告訴大人，這不是你的錯。', 'Say your limit clearly. If they do not stop, tell an adult. It is not your fault.'] },

    { b: 3, i: '🍎', w: null, s: ['老師以為垃圾是你丟的，可是不是你。', 'Your teacher thinks you dropped the rubbish. You did not.'],
      o: [['「老師，我可以說明一下嗎？這不是我丟的。」', '"May I explain? I did not drop it."'], ['「你根本亂講！」', '"You are talking nonsense!"'], ['哭著跑出教室', 'Run out of the room crying']] },
    { b: 3, i: '👕', w: null, s: ['同學笑你的新衣服，說它很土。', 'Classmates laugh at your new clothes.'],
      o: [['「我喜歡這件衣服。請不要這樣說。」', '"I like these clothes. Please do not say that."'], ['「你全家都很土！」', '"Your whole family looks silly!"'], ['計畫怎麼報復', 'Plan how to get back at them']] },
    { b: 3, i: '📱', w: null, s: ['你看到一則讓你很生氣的貼文，很想留言罵人。', 'You see a post that makes you angry and you want to leave a mean comment.'],
      o: [['先放下手機。等不生氣了，再決定要不要回', 'Put the phone down. Decide whether to reply when you are calm'], ['馬上罵回去', 'Insult them right away'], ['把貼文傳給大家，一起笑他', 'Share it so everyone can laugh']],
      y: ['網路上的話會一直留著。停一下，就是在保護自己。', 'Words online can stay forever. Pausing protects you.'] },
    { b: 3, i: '📝', w: ['炸開的爆米花', 'exploding popcorn'], s: ['弟弟妹妹撕破了你寫好的作業。', 'Your little brother or sister tore your finished homework.'],
      o: [['「我氣得像炸開的爆米花！我先休息一下，再請爸媽幫忙。」', '"I am as mad as exploding popcorn! I will take a break, then ask for help."'], ['「你是笨蛋嗎？」', '"Are you stupid?"'], ['推他一下', 'Push them']] },
    { b: 3, i: '🎡', w: ['吸塵器', 'vacuum cleaner'], s: ['說好週末要去遊樂園，現在不能去了。', 'You planned to visit a theme park this weekend, but now you cannot go.'],
      o: [['「我的週末被吸塵器吸走了！我很失望。可以改天去嗎？」', '"A vacuum cleaner ate my weekend! I am disappointed. Can we go another day?"'], ['「我恨你！」', '"I hate you!"'], ['整天鎖在房間，不說為什麼', 'Lock yourself in your room without saying why']] },
    { b: 3, i: '🍦', w: ['融化的冰淇淋', 'melted ice cream'], s: ['老師稱讚別組，沒有稱讚你們這組。', 'The teacher praises another group, not yours.'],
      o: [['「我們今天有點像融化的冰淇淋。我們去問問他們怎麼做的。」', '"We were a bit like melted ice cream today. Let us ask how they did it."'], ['「我們這組最爛！」', '"Our group is the worst!"'], ['「老師偏心！」', '"The teacher is unfair!"']] }
  ];
  const WORDS_WHY = ['這句話說出了感覺，又沒有傷到人。', 'These words share the feeling without hurting anyone.'];

  const SIGNALS = [
    { img: 'sig1', n: ['安靜手勢', 'Silence'], say: ['安靜', 'Silence'], m: ['握拳，把手舉高，嘴巴安靜。', 'Make a fist, raise it high, and quiet your voice.'],
      u: ['看到它，就停下聲音，看向老師。', 'When you see it, stop talking and turn to the teacher.'], a: ['手舉不高？把拳頭放在胸前，或是點頭。', 'Cannot raise your arm? Hold your fist at your chest, or nod.'] },
    { img: 'sig2', n: ['我有話要說', 'I have something to say'], say: ['我有話要說', 'I have something to say'], m: ['伸出一根手指，把手舉高，安靜等一下。', 'Raise one finger high and wait quietly.'],
      u: ['想發言、聽不懂、需要幫忙的時候用。', 'Use it to speak, to ask, or to get help.'], a: ['也可以舉一張卡片，或是用平板打字。', 'You can also hold up a card or type on a tablet.'] },
    { img: 'sig3', n: ['退、想、說', 'Back, Think, Tell'], say: ['BTT：退一步，想一想，告訴大人', 'BTT: Back, Think, Tell'], m: ['退一步，點點頭腦，再告訴大人。', 'Step back, touch your head, then tell an adult.'],
      u: ['看到危險的事，或有人不舒服的時候用。', 'Use it when something is unsafe or someone is not okay.'], a: ['不方便後退？把身體或輪椅轉開就可以。', 'Cannot step back? Turn your body or wheelchair away.'] },
    { img: 'sig4', n: ['看著我', 'Eyes on me'], say: ['Eyes on me, eyes on you', 'Eyes on me, eyes on you'], m: ['手比 OK，靠近眼睛。', 'Make an OK sign near your eye.'],
      u: ['老師說「Eyes on me」，你就回「Eyes on you」。', 'The teacher says "Eyes on me". You answer "Eyes on you".'], a: ['不習慣看眼睛也沒關係。把耳朵或身體轉過來，就是在聽。', 'Eye contact is hard? Turn your ears or body. That is listening too.'] },
    { img: 'sig5', n: ['靜坐思考', 'Quiet sit'], say: ['靜坐思考', 'Quiet sit and think'], m: ['坐穩，手放腿上，閉上眼睛或看前面。', 'Sit steady, hands on your legs. Close your eyes or look ahead.'],
      u: ['要等待，或是想讓心安定的時候用。', 'Use it to wait, or to feel calm.'], a: ['身體需要動一動？可以輕輕握著一個小東西。', 'Need to move? Hold something small in your hand.'] }
  ];
  const SCENES = [
    { i: '📣', a: 0, s: ['教室很吵。老師要說重要的事，把拳頭舉高了。', 'The room is noisy. The teacher has something important to say and raises a fist.'] },
    { i: '💡', a: 1, s: ['你有一個好點子，想告訴大家。', 'You have a good idea and want to share it.'] },
    { i: '🏃', a: 2, s: ['你看到同學在走廊奔跑，可能會撞到人。', 'You see a student running in the hallway. Someone could get hurt.'] },
    { i: '👩‍🏫', a: 3, s: ['老師比出 OK，說：「Eyes on me！」', 'The teacher makes an OK sign and says: "Eyes on me!"'] },
    { i: '🏫', a: 4, s: ['集會還沒開始，大家要先等一等。', 'Assembly has not started. Everyone needs to wait.'] },
    { i: '❓', a: 1, s: ['你聽不懂，想請老師再說一次。', 'You did not understand and want the teacher to say it again.'] },
    { i: '🎤', a: 0, s: ['同學要上台分享了，老師請大家停止說話。', 'A classmate is about to share. The teacher asks everyone to stop talking.'] },
    { i: '⚠️', a: 2, s: ['你看到有人在樓梯推來推去。', 'You see people pushing on the stairs.'] },
    { i: '👀', a: 3, s: ['老師要說明遊戲規則，請大家注意前面。', 'The teacher is going to explain the rules and wants everyone to focus on the front.'] },
    { i: '🌿', a: 4, s: ['玩完遊戲，大家都很興奮。老師請大家慢慢安定下來。', 'Everyone is excited after a game. The teacher asks the class to settle down.'] }
  ];

  const ROUTINES = [
    { i: '☀️', n: ['早安', 'Morning'], t: [
      ['morning_01_homework', ['交作業', 'Hand in homework'], ['我會自己交作業', 'I hand in my homework by myself']],
      ['morning_02_desk', ['收好桌面', 'Tidy my desk'], ['我會收好桌面', 'I tidy my desk']],
      ['morning_03_quiet', ['安靜進教室', 'Walk in quietly'], ['我會安靜走進教室', 'I come into class quietly']],
      ['morning_04_greeting', ['向老師問好', 'Greet the teacher'], ['我會向老師問好。揮揮手也可以', 'I greet my teacher. Waving is fine too']],
      ['morning_05_prepare', ['準備好課本', 'Get my books ready'], ['我會準備好課本', 'I get my books ready']]] },
    { i: '🌤️', n: ['午休後', 'After nap'], t: [
      ['afternoon_05_wakeup', ['叫醒小腦袋', 'Wake up my brain'], ['我伸伸懶腰，讓大腦醒過來', 'I stretch and wake up my brain']],
      ['afternoon_01_pillow', ['收好枕頭', 'Put my pillow away'], ['我會收好午睡枕', 'I put my nap pillow away']],
      ['afternoon_02_water', ['喝水、上廁所', 'Water and toilet'], ['我會去喝水、上廁所', 'I drink water and use the toilet']],
      ['afternoon_04_lineup', ['排隊不推人', 'Line up without pushing'], ['我會好好排隊', 'I line up safely']],
      ['afternoon_03_listen', ['聽清楚', 'Listen well'], ['我會聽清楚老師說的話', 'I listen to what the teacher says']]] },
    { i: '🤝', n: ['一起玩', 'Playing together'], t: [
      ['cool_01_turns', ['輪流玩', 'Take turns'], ['我會輪流玩玩具', 'I take turns with toys']],
      ['cool_02_lose', ['輸了也握握手', 'Shake hands when I lose'], ['輸了可以難過，再跟對方握握手', 'I can be sad when I lose, then shake hands']],
      ['cool_03_ask', ['借東西先問', 'Ask before I borrow'], ['借東西以前，我會先問', 'I ask before I borrow things']],
      ['cool_04_solution', ['一起想辦法', 'Solve it together'], ['我們一起想辦法', 'We think of ideas together']],
      ['cool_05_talk', ['把話說清楚', 'Say what I need'], ['我會說出我要什麼。用圖卡也可以', 'I say what I need. Picture cards are fine too']]] },
    { i: '✍️', n: ['聯絡簿', 'Notebook'], t: [
      ['notebook_02_date', ['寫日期', 'Write the date'], ['我寫對日期了嗎？', 'Is my date right?']],
      ['notebook_01_neat', ['寫清楚', 'Write clearly'], ['我寫得清楚嗎？', 'Is my writing clear?']],
      ['notebook_03_complete', ['都抄好了', 'Copy everything'], ['每一項都抄好了嗎？', 'Did I copy every item?']],
      ['notebook_04_helper', ['幫同學看看', 'Help a classmate'], ['我會幫同學檢查', 'I help a classmate check']],
      ['notebook_05_clean', ['清乾淨桌面', 'Clear my desk'], ['我會把桌面清乾淨', 'I clear my desk']]] },
    { i: '🎒', n: ['回家', 'Going home'], t: [
      ['home_01_pack', ['東西帶齊了', 'Pack my things'], ['我的東西都帶了嗎？', 'Do I have all my things?']],
      ['home_02_trash', ['收拾垃圾', 'Pick up rubbish'], ['我會收拾垃圾', 'I pick up rubbish']],
      ['home_03_thanks', ['謝謝朋友', 'Thank a friend'], ['我會謝謝幫我的人', 'I thank people who helped me']],
      ['home_04_smile', ['說再見', 'Say goodbye'], ['我會跟大家說再見', 'I say goodbye to everyone']],
      ['home_05_proud', ['我今天很努力', 'I tried hard today'], ['我今天很努力，我很棒', 'I tried hard today. Good for me']]] }
  ];

  const DAY = [
    { i: '🌅', n: ['早自習', 'Morning'], s: ['你走進教室。今天有一個小考。', 'You walk into class. There is a quiz today.'] },
    { i: '📚', n: ['上課', 'In class'], s: ['老師說：「等一下，每組派一個人上台。」', 'The teacher says: "One person from each group will come up soon."'] },
    { i: '🍱', n: ['午餐', 'Lunch'], s: ['好朋友在另一桌聊天，沒有看到你。', 'Your friends are chatting at another table and did not see you.'] },
    { i: '⚽', n: ['下午', 'Afternoon'], s: ['體育課分組，你跟不太熟的同學同一組。', 'In PE, you are in a group with people you do not know well.'] },
    { i: '🎒', n: ['放學', 'Home time'], s: ['下課了。你想一想今天發生的事。', 'School is over. You think about your day.'] }
  ];

  /* f = replies for a little / medium / very strong */
  const STRENGTH = [
    { i: '📖', s: ['明天要朗讀比賽，你準備好了。想到要上台，感覺有多強？', 'Tomorrow is a reading contest and you are ready. How strong is the feeling when you think about going on stage?'], f: [
      ['你很平靜，對自己有信心。', 'You feel calm and sure of yourself.'], ['有點期待，也有點緊張，這很自然。想像自己讀得很順。', 'A bit excited, a bit nervous. That is natural. Picture yourself reading well.'], ['感覺很強。先慢慢呼吸，再找朋友陪你練一次。', 'That is strong. Breathe slowly, then practise once with a friend.']] },
    { i: '⏳', s: ['好朋友說要來玩，卻沒有來，也沒有告訴你。', 'A good friend said they would come to play, but did not come or tell you.'], f: [
      ['你願意等他說明，這樣很體貼。', 'You are willing to hear their reason. That is thoughtful.'], ['有點失望。可以問問他發生什麼事。', 'A bit let down. You can ask what happened.'], ['很難過或很生氣。先跟你信任的人說說，等一下再找他談。', 'Very sad or angry. Talk to someone you trust first, then talk to your friend later.']] },
    { i: '📄', s: ['考試成績比你想的低很多。', 'Your test score is much lower than you hoped.'], f: [
      ['你知道一次考試不代表全部。', 'You know one test is not everything.'], ['失望，但是想進步。看看錯在哪裡，訂一個小目標。', 'Disappointed, but you want to improve. Look at the mistakes and set one small goal.'], ['對自己溫柔一點。分數不等於你這個人。', 'Be gentle with yourself. A score is not who you are.']] },
    { i: '⚽', s: ['球賽中你失誤了，隊友都看著你。', 'You make a mistake in a game and your teammates look at you.'], f: [
      ['你知道犯錯是學習的一部分。', 'You know mistakes are part of learning.'], ['有點自責。看著下一球，跟隊友說加油。', 'You blame yourself a bit. Focus on the next ball and cheer with your team.'], ['很懊惱。告訴自己：「每個人都會犯錯。」再回到比賽。', 'Very upset. Tell yourself: "Everyone makes mistakes." Then go back to the game.']] },
    { i: '🧺', s: ['你正在忙，家人叫你馬上幫忙做家事。', 'You are busy, and your family wants help with chores right now.'], f: [
      ['你可以彈性安排，真不錯。', 'You can be flexible. Nice.'], ['有點煩。跟家人商量一個時間。', 'A bit annoyed. Agree on a time with your family.'], ['很煩。先說：「請給我五分鐘」，再去幫忙。', 'Very annoyed. Say: "Please give me five minutes," then go and help.']] },
    { i: '🎻', s: ['老師在大家面前稱讚你的表演。', 'Your teacher praises your performance in front of everyone.'], f: [
      ['有點不好意思也沒關係，說聲謝謝就好。', 'Feeling shy is fine. A thank you is enough.'], ['開心又有點緊張。這是你努力的結果。', 'Happy and a bit nervous. You earned this.'], ['非常開心！好好享受，也謝謝幫過你的人。', 'So happy! Enjoy it, and thank the people who helped.']] }
  ];

  const TALK = [
    ['如果有一種只能在學校用的超能力，你想要什麼？', 'If you had a superpower that only works at school, what would it be?'],
    ['如果桌子底下有一個秘密的門，門外會有什麼？', 'If there were a secret door under your desk, what would be behind it?'],
    ['如果明天變成校園裡的一隻貓，你會先去哪裡？', 'If you woke up as a school cat, where would you go first?'],
    ['如果校園裡的樹會說話，它們會說什麼？', 'If the trees at school could talk, what would they say?'],
    ['如果可以選明天學校廣播的歌，你會選哪一首？', 'If you could pick the song for the school speakers, what would you play?'],
    ['如果可以讓一種蔬菜消失，你會選哪一種？', 'If you could make one vegetable disappear, which one?'],
    ['如果今天的煩惱是一隻怪獸，牠長什麼樣子？', 'If today\'s worry were a monster, what would it look like?'],
    ['如果可以馬上去一個地方玩十分鐘，你想去哪裡？', 'If you could go anywhere for ten minutes, where would you go?'],
    ['如果可以跟一個卡通人物當同學，你想選誰？', 'Which cartoon character would you like as a classmate?'],
    ['如果我們是超級英雄隊，你會做什麼？', 'If we were a superhero team, what would you do?'],
    ['如果笑容有味道，會是甜的、鹹的，還是辣的？', 'If a smile had a flavour, would it be sweet, salty or spicy?'],
    ['如果可以把好心情傳給一個人，你想傳給誰？', 'If you could send a good mood to someone, who would it be?'],
    ['我們來發明一個加油的手勢。你會怎麼做？', 'Let us invent a cheering signal. How would you do it?'],
    ['如果校長給你一個「隱藏技能獎」，那是什麼技能？', 'If the principal gave you a "hidden skill award", what would the skill be?'],
    ['如果你是圖書館的一本書，封面會畫什麼？', 'If you were a library book, what would be on your cover?'],
    ['如果今天的你是天氣，現在是什麼天氣？', 'If you were the weather today, what would it be?'],
    ['今天有什麼小小的開心事？', 'What small thing made you happy today?'],
    ['如果可以當一小時的動物，你想當什麼？', 'If you could be an animal for one hour, which one?'],
    ['你覺得旁邊的同學有什麼超能力？', 'What superpower does the person next to you have?'],
    ['如果可以馬上學會一件事，你想學什麼？', 'If you could learn one thing right away, what would it be?'],
    ['這個星期，誰對你說過溫暖的話？', 'Who said something kind to you this week?'],
    ['現在你最想謝謝誰？', 'Who do you want to thank right now?'],
    ['如果可以發明一個新節日，我們要慶祝什麼？', 'If you could invent a new holiday, what would we celebrate?'],
    ['如果有一根魔法棒，你想改變教室的哪裡？', 'If you had a magic wand, what would you change in the classroom?'],
    ['學校的哪個地方讓你最安心？', 'Which place at school makes you feel safe?'],
    ['你的電池現在剩下多少？很多、一半，還是一點點？', 'How full is your battery now? Full, half, or a little?']
  ];

  const REASONS = [
    ['🔊', ['太吵了', 'it is too loud']], ['🤯', ['太多事情了', 'there is too much']], ['❓', ['我聽不懂', 'I do not understand']],
    ['👫', ['跟朋友有事', 'something happened with a friend']], ['😴', ['我累了', 'I am tired']], ['🤒', ['身體不舒服', 'my body feels bad']],
    ['🏠', ['家裡有事', 'something happened at home']], ['🤷', ['我不知道為什麼', 'I do not know why']]
  ];
  const NEEDS = [
    ['⏸️', ['休息一下', 'a break']], ['🤫', ['安靜的地方', 'a quiet place']], ['🙋', ['有人幫忙', 'some help']],
    ['👂', ['有人聽我說', 'someone to listen']], ['🫂', ['有人陪我', 'someone to stay with me']], ['🐢', ['慢一點，再說一次', 'you to go slower and say it again']],
    ['🚻', ['喝水或上廁所', 'water or the toilet']], ['🧍', ['自己一個人一下', 'some time alone']]
  ];

  const MATH = [
    { i: '😊', n: ['一天的心情時間', 'Feelings in a day'], t: ['比和分數', 'Ratios and fractions'], p: ['每天醒著的時間是 16 小時：快樂 4 小時、緊張 2 小時，其他時間很平靜。', 'You are awake 16 hours a day: happy for 4, nervous for 2, and calm for the rest.'], q: [
      { q: ['快樂和緊張的時間比是多少？', 'What is the ratio of happy time to nervous time?'], o: ['2 : 1', '1 : 2', '4 : 1'], w: ['4 比 2，就是 2 比 1。', '4 to 2 is 2 to 1.'] },
      { q: ['緊張的時間占全部的幾分之幾？', 'What fraction of the time is nervous?'], o: ['1/8', '1/4', '1/2'], w: ['2 ÷ 16 = 1/8', '2 ÷ 16 = 1/8'] },
      { q: ['平靜的時間有幾小時？', 'How many hours are calm?'], o: ['10', '12', '6'], w: ['16 − 4 − 2 = 10', '16 − 4 − 2 = 10'] },
      { q: ['緊張的時間減少 25%，每天少幾小時？', 'Nervous time drops by 25%. How many fewer hours a day?'], o: ['0.5', '0.25', '1'], w: ['2 × 25% = 0.5', '2 × 25% = 0.5'] },
      { q: ['哪一個做法能讓緊張少一點？', 'Which one helps you feel less nervous?'], o: [['休息一下', 'Take a short rest'], ['熬夜', 'Stay up late']], w: ['休息能讓身體跟心放鬆。', 'Rest relaxes your body and mind.'] }] },
    { i: '⏱️', n: ['冷靜的速度', 'Speed of calming down'], t: ['速率', 'Rates'], p: ['小安和小樂的生氣溫度都是 100 度。5 分鐘後，小安下降 10 度，小樂下降 15 度。', 'An and Le both start at anger level 100. After 5 minutes, An drops by 10 and Le drops by 15.'], q: [
      { q: ['小安每分鐘下降幾度？', 'How much does An drop each minute?'], o: ['2', '5', '10'], w: ['10 ÷ 5 = 2', '10 ÷ 5 = 2'] },
      { q: ['小樂每分鐘下降幾度？', 'How much does Le drop each minute?'], o: ['3', '5', '15'], w: ['15 ÷ 5 = 3', '15 ÷ 5 = 3'] },
      { q: ['照這個速度，小樂降到 40 度要幾分鐘？', 'At this rate, how many minutes until Le reaches 40?'], o: ['20', '12', '30'], w: ['(100 − 40) ÷ 3 = 20', '(100 − 40) ÷ 3 = 20'] },
      { q: ['小安比較慢，這代表他做錯了嗎？', 'An is slower. Did An do something wrong?'], o: [['沒有，每個人需要的時間不一樣', 'No. Everyone needs a different amount of time'], ['對，他應該快一點', 'Yes. An should be faster']], w: ['冷靜不是比賽。', 'Calming down is not a race.'] },
      { q: ['哪一個做法能幫你冷靜？', 'Which one helps you calm down?'], o: [['慢慢呼吸', 'Breathe slowly'], ['吵架', 'Argue']], w: ['慢慢吐氣，身體會跟著慢下來。', 'When you breathe out slowly, your body slows down too.'] }] },
    { i: '⭕', n: ['我的安心圈', 'My safe circle'], t: ['圓面積', 'Area of a circle'], p: ['每個人都需要自己的空間。安心圈的半徑是 1 公尺，圓周率用 3.14。', 'Everyone needs personal space. A safe circle has a radius of 1 metre. Use 3.14 for pi.'], q: [
      { q: ['安心圈的面積是多少平方公尺？', 'What is the area in square metres?'], o: ['3.14', '6.28', '1'], w: ['1 × 1 × 3.14 = 3.14', '1 × 1 × 3.14 = 3.14'] },
      { q: ['半徑變成 2 公尺，面積變成幾倍？', 'The radius becomes 2 metres. How many times bigger is the area?'], o: [['4 倍', '4 times'], ['2 倍', '2 times'], ['3 倍', '3 times']], w: ['半徑 2 倍，面積就是 2 × 2 = 4 倍。', 'Double the radius: 2 × 2 = 4 times the area.'] },
      { q: ['什麼會讓圓的面積變大？', 'What makes the area bigger?'], o: [['半徑變長', 'A longer radius'], ['顏色變深', 'A darker colour']], w: ['面積跟半徑有關。', 'Area depends on the radius.'] },
      { q: ['不尊重別人的空間，可能會怎麼樣？', 'What can happen if we do not respect someone\'s space?'], o: [['發生衝突', 'A conflict'], ['讓人更安心', 'They feel safer']], w: ['先問一聲，再靠近。', 'Ask first, then come closer.'] },
      { q: ['朋友說：「我不喜歡這樣。」你會怎麼做？', 'A friend says: "I do not like this." What do you do?'], o: [['停下來，尊重他', 'Stop and respect it'], ['繼續做', 'Keep going']], w: ['尊重界線，大家都安心。', 'Respecting limits keeps everyone safe.'] }] },
    { i: '🤝', n: ['一起玩的日子', 'A day to play together'], t: ['最小公倍數', 'Least common multiple'], p: ['小安每 6 天有空一次，小樂每 8 天有空一次。今天他們都有空。', 'An is free every 6 days. Le is free every 8 days. Today they are both free.'], q: [
      { q: ['最少再過幾天，他們又可以一起玩？', 'What is the fewest days until they can play together again?'], o: ['24', '14', '48'], w: ['6 和 8 的最小公倍數是 24。', 'The least common multiple of 6 and 8 is 24.'] },
      { q: ['這題用到哪一個數學概念？', 'Which maths idea did you use?'], o: [['最小公倍數', 'Least common multiple'], ['平均', 'Average']], w: ['找兩個數都有的倍數。', 'Find a multiple that both numbers share.'] },
      { q: ['如果改成每 6 天和每 9 天呢？', 'What if it were every 6 and every 9 days?'], o: ['18', '15', '54'], w: ['6 和 9 的最小公倍數是 18。', 'The least common multiple of 6 and 9 is 18.'] },
      { q: ['為什麼要找大家都可以的時間？', 'Why find a time that works for everyone?'], o: [['讓每個人都能參加', 'So everyone can join'], ['讓某些人不能來', 'So some people cannot come']], w: ['把大家都放在心上，就是合作。', 'Teamwork means thinking of everyone.'] },
      { q: ['合作時，什麼最重要？', 'What matters most when we work together?'], o: [['說一說，也聽一聽', 'Talk and listen'], ['不理別人', 'Ignore others']], w: ['溝通能幫助合作。', 'Talking and listening helps us work together.'] }] },
    { i: '💰', n: ['一起決定班費', 'Deciding the class budget'], t: ['百分率', 'Percentages'], p: ['班費有 10,000 元：戶外教學用 40%，教室布置用 25%，剩下的當備用金。', 'The class has 10,000 dollars: 40% for a trip, 25% for the classroom, and the rest is saved.'], q: [
      { q: ['戶外教學用多少元？', 'How much is for the trip?'], o: ['4,000', '400', '6,000'], w: ['10,000 × 40% = 4,000', '10,000 × 40% = 4,000'] },
      { q: ['教室布置用多少元？', 'How much is for the classroom?'], o: ['2,500', '250', '7,500'], w: ['10,000 × 25% = 2,500', '10,000 × 25% = 2,500'] },
      { q: ['備用金有多少元？', 'How much is saved?'], o: ['3,500', '6,500', '2,500'], w: ['10,000 − 4,000 − 2,500 = 3,500', '10,000 − 4,000 − 2,500 = 3,500'] },
      { q: ['為什麼要先算清楚，再決定？', 'Why work out the numbers before deciding?'], o: [['大家看得清楚，才公平', 'It is fair when everyone can see'], ['讓別人看不懂', 'So others cannot understand']], w: ['公開、清楚，大家才會放心。', 'People trust a choice that is open and clear.'] },
      { q: ['大家意見不一樣，怎麼辦？', 'What if people disagree?'], o: [['聽每個人說，再一起決定', 'Hear everyone, then decide together'], ['大聲的人決定', 'The loudest person decides']], w: ['安靜的人也有想法，記得問問他們。', 'Quiet people have ideas too. Remember to ask them.'] }] }
  ];

  /* interface words */
  const UI = {
    app: ['心情小島', 'Feelings Island'],
    welcome: ['歡迎來到心情小島', 'Welcome to Feelings Island'],
    pickLang: ['選你看得懂的文字', 'Choose your words'],
    pickBand: ['選你喜歡的讀法', 'Choose how you like to read'],
    bandNote: ['點一個就能開始。隨時可以換。', 'Tap one to start. You can change it any time.'],
    band1: ['短短的句子', 'Short sentences'], band1d: ['四種心情，圖比較多', '4 feelings, more pictures'],
    band2: ['一般的句子', 'Medium sentences'], band2d: ['八種心情', '8 feelings'],
    band3: ['長一點的句子', 'Longer sentences'], band3d: ['十二種心情，還有數學', '12 feelings, plus maths'],
    g12: ['1–2 年級常用', 'Often grades 1–2'], g34: ['3–4 年級常用', 'Often grades 3–4'], g56: ['5–6 年級常用', 'Often grades 5–6'],
    how: ['你現在覺得怎麼樣？', 'How do you feel right now?'],
    howSub: ['每一種心情都可以來。', 'Every feeling is welcome here.'],
    explore: ['小島上可以去的地方', 'Places on the island'],
    home: ['回首頁', 'Home'], back: ['上一頁', 'Back'], next: ['下一個', 'Next'], again: ['再玩一次', 'Play again'], done: ['完成', 'Done'],
    read: ['唸給我聽', 'Read to me'], stop: ['停', 'Stop'], settings: ['設定', 'Settings'],
    noVoice: ['這台裝置沒有中文語音。可以請大人幫你唸。', 'This device has no voice for this language. Ask someone to read with you.'],
    mWords: ['我想說', 'My words'], mWordsD: ['點圖片，做一張卡片給別人看', 'Tap pictures to make a card you can show'],
    mCalm: ['平靜角', 'Calm corner'], mCalmD: ['讓身體跟心慢下來', 'Slow down your body and mind'],
    mStory: ['情緒故事', 'Feeling stories'], mStoryD: ['想想看，可以怎麼做', 'Think about what could help'],
    mKind: ['好好說', 'Kind words'], mKindD: ['生氣也可以不傷人', 'Be angry without hurting anyone'],
    mSig: ['五個手勢', 'Five signals'], mSigD: ['全校都懂的手勢', 'Signals the whole school knows'],
    mDay: ['我的一天', 'My day'], mDayD: ['從早到晚的小任務', 'Small jobs from morning to home time'],
    mThermo: ['心情溫度計', 'Feelings thermometer'], mThermoD: ['看看感覺有多強', 'See how strong a feeling is'],
    mTalk: ['聊天卡', 'Talk cards'], mTalkD: ['抽一張，認識彼此', 'Draw a card and get to know each other'],
    mMath: ['心情數學', 'Feelings maths'], mMathD: ['用數學想一想生活', 'Use maths to think about life'],
    which: ['比較像哪一個？', 'Which one is closest?'],
    strong: ['這個感覺有多強？', 'How strong is it?'],
    youFeel: ['你現在覺得', 'You feel'], tryThis: ['可以試試看', 'You could try'],
    before: ['剛剛', 'Before'], now: ['現在', 'Now'],
    change: ['心情會變，也可以不變。兩種都很好。', 'Feelings may change or stay. Both are fine.'],
    bigFeel: ['這個感覺很強。請把這個畫面給你信任的大人看。', 'This is a strong feeling. Please show this screen to an adult you trust.'],
    noSend: ['這個 App 不會通知任何人，所以要由你告訴大人。', 'This app does not tell anyone, so you need to tell an adult yourself.'],
    makeCard: ['做一張卡片給大人看', 'Make a card to show an adult'],
    pickFeel: ['我覺得', 'I feel'], pickWhy: ['因為', 'because'], pickNeed: ['我需要', 'I need'],
    skip: ['不想說也可以', 'It is okay to skip'],
    showCard: ['看我的卡片', 'See my card'], myCard: ['我的卡片', 'My card'], sayIt: ['幫我說出來', 'Say it for me'], change2: ['改一下', 'Change it'],
    helpT: ['需要大人幫忙', 'I need an adult'], helpD: ['覺得不安全的時候，看這裡', 'Look here if you feel unsafe'],
    help1: ['如果有人傷害你，或是你想傷害自己，請馬上告訴一個大人。', 'If someone hurts you, or you want to hurt yourself, tell an adult right away.'],
    help2: ['可以找老師、輔導老師、護理師或家人。', 'You can go to a teacher, counsellor, school nurse or family member.'],
    help3: ['一個大人沒有幫到你，就再找下一個。這不是你的錯。', 'If one adult does not help, tell another. It is not your fault.'],
    help4: ['在台灣，可以打電話：', 'In Taiwan, you can call:'],
    h113: ['保護專線：有人傷害你', 'Protection line: someone is hurting you'],
    h1925: ['安心專線：心裡很難受', 'Peace of mind line: you feel very bad inside'],
    h110: ['警察：現在有危險', 'Police: you are in danger now'],
    feelQ: ['如果是你，會有什麼感覺？', 'How would you feel?'],
    feelSame: ['很多人也會這樣覺得。', 'Many people would feel this too.'],
    feelOther: ['你的感覺也可以。有些人會覺得：', 'Your feeling is okay too. Some people would feel:'],
    doQ: ['怎麼做會有幫助？', 'What could help?'],
    sayQ: ['怎麼說比較好？', 'What could you say?'],
    good: ['這個方法很有幫助', 'That can really help'], think: ['再想想看', 'Think again'],
    thinkD: ['這樣做，之後可能會更不舒服。再選一個看看。', 'That might make things feel worse later. Try another one.'],
    finish: ['你完成了！', 'You did it!'], finishD: ['休息一下，或是再去別的地方看看。', 'Take a rest, or visit another place.'],
    silly: ['好笑的替代詞', 'A silly swap word'],
    learn: ['認識手勢', 'Learn the signals'], quiz: ['選手勢', 'Pick the signal'], says: ['辰光說', 'Sunrise says'],
    ways: ['也可以這樣做', 'Another way to do it'], use: ['什麼時候用', 'When to use it'],
    whichSig: ['要用哪一個手勢？', 'Which signal fits?'], together: ['一起做做看！', 'Try it together!'],
    saysRule: ['看到「辰光說」，就做手勢。沒有「辰光說」，就不要動。', 'If you see "Sunrise says", do the signal. If not, stay still.'],
    saysSlow: ['沒有時間限制，慢慢來。', 'There is no timer. Take your time.'],
    draw: ['出題', 'New signal'], doIt: ['辰光說：請做', 'Sunrise says: do'], freeze: ['沒有「辰光說」，不要動！', 'No "Sunrise says". Stay still!'],
    didIt: ['我做到了', 'I did it'],
    allDone: ['都做到了，很棒！', 'All done. Well done!'],
    breatheIn: ['吸氣', 'Breathe in'], breatheOut: ['吐氣', 'Breathe out'], breathTip: ['想停就停。用自己的速度也可以。', 'Stop any time. Your own speed is fine.'],
    breathGo: ['開始呼吸', 'Start breathing'], breathDone: ['做了五次。身體有慢一點嗎？', 'That was five breaths. Does your body feel slower?'],
    popTip: ['一個泡泡是一個擔心。點一下，讓它走。', 'Each bubble is a worry. Tap it and let it go.'], popDone: ['泡泡都走了。', 'The bubbles are gone.'],
    starTip: ['點三顆星星。每一顆，想一件讓你舒服的事。', 'Tap three stars. For each one, think of something nice.'], starDone: ['三顆星星都是你的。', 'All three stars are yours.'],
    bubble: ['泡泡', 'Bubble'], star: ['星星', 'Star'],
    howNow: ['現在覺得怎麼樣？', 'How do you feel now?'],
    allTools: ['更多方法', 'More ways'],
    tDay: ['一天的溫度', 'My day\'s temperature'], tDayD: ['五個時間，記下心情', 'Mark your feeling at five times of day'],
    tStr: ['感覺有多強', 'How strong is it?'], tStrD: ['沒有對錯，只是認識自己', 'No right or wrong. Just get to know yourself'],
    tDayQ: ['這時候，你會有什麼感覺？', 'How would you feel at this time?'],
    tRes: ['你的一天', 'Your day'], tResD: ['高低起伏很正常，就像天氣一樣。', 'Ups and downs are normal, like the weather.'],
    tStrD2: ['選哪一個都對。你願意停下來看看自己，就很棒。', 'Every answer is right. Stopping to notice yourself is what counts.'],
    newCard: ['抽一張', 'Draw a card'], pass: ['不想回答，就換一張。用畫的也可以。', 'You can skip any card. You can draw your answer too.'],
    right: ['對了！', 'Yes!'], notYet: ['還不是，再試一次。', 'Not yet. Try again.'],
    language: ['文字', 'Words'], textSize: ['字的大小', 'Text size'], sizes1: ['一般', 'Normal'], sizes2: ['大', 'Large'], sizes3: ['很大', 'Very large'],
    reading: ['讀法', 'Reading level'],
    comfort: ['讓我舒服一點', 'Make it comfortable'],
    calmMode: ['安靜畫面', 'Quiet screen'], calmModeD: ['顏色淡一點，東西不會動', 'Softer colours, nothing moves'],
    contrast: ['看得更清楚', 'Clearer colours'], contrastD: ['黑白分明，線條粗', 'Strong contrast and thick lines'],
    auto: ['自動唸出來', 'Read every page'], autoD: ['每到新的一頁就唸', 'Read aloud when a page opens'],
    slow: ['唸慢一點', 'Read slowly'], slowD: ['聲音放慢', 'Slow the voice down'],
    nextKid: ['換下一位同學', 'Next student'], nextKidD: ['清掉剛剛的心情跟紀錄', 'Clear the last feelings and answers'], cleared: ['清好了，換你！', 'All clear. Your turn!'],
    bandNote2: ['選哪一個都可以。', 'Any choice is fine.'],
    adults: ['給老師與家長', 'For teachers and parents'],
    a1: ['這個 App 不收集資料。心情只留在這個分頁，關掉就不見；設定會記在這台裝置上。', 'This app collects no data. Feelings stay in this tab and vanish when it closes. Settings are kept on this device.'],
    a2: ['故事沒有分數，也沒有計時。選到比較沒幫助的做法，孩子可以再想一次。', 'Stories have no scores or timers. If a choice is less helpful, the child can think again.'],
    a3: ['共用平板時，請在設定按「換下一位同學」。', 'On a shared tablet, press "Next student" in Settings.'],
    a4: ['可以用鍵盤操作：Tab 移動，Enter 選擇。也支援螢幕報讀軟體。', 'Works with a keyboard: Tab to move, Enter to choose. It also supports screen readers.'],
    aClass: ['各班心情簽到（老師看得到）', 'Class check-in (teachers can see it)'],
    aTools: ['老師用的 SEL 工具', 'SEL tools for staff'],
    aPulse: ['班級脈動', 'Class Pulse'], aArch: ['會議資料庫', 'Meeting archive'], aJour: ['誠致教育基金會陪伴辰光國小', 'The school\'s SEL journey'], aNav: ['SEL 導航員', 'SEL Navigator cards'], aLib: ['Young App Library', 'Young App Library'],
    aSrc: ['內容來自 Young App Library 的 SEL 系列 App。', 'Content comes from the SEL apps in the Young App Library.'],
  };

  window.DATA = { FEELINGS, ZONES, LEVELS, TOOLS, WHY, STORIES, WORDS, WORDS_WHY, SIGNALS, SCENES, ROUTINES, DAY, STRENGTH, TALK, REASONS, NEEDS, MATH, UI };
})();
