/* The school's own SEL ideas: five themes, circle time, the magnifying glass, Stop-Think-Choose-Own it,
   and the talking stick. All words are [中文, English] pairs; run tools/build.sh after changing Chinese. */
(function () {
  /* One island for each of the school's five SEL themes.
     q: circle questions for check-in; out: the closing sentence and ways to end it; home: a question for the family */
  const THEMES = {
    self: { n: ['自我覺察', 'Self-awareness'], p: ['心情燈塔', 'Feelings Lighthouse'], kid: ['我知道自己的感覺', 'I notice how I feel'], img: 'home_05_proud',
      say: ['燈塔會照亮心裡的感覺。先看看自己，今天是什麼心情？', 'The lighthouse shines on what is inside. Look at yourself first. How are you today?'],
      q: [['如果心情是一種天氣，你現在是什麼天氣？', 'If your feelings were weather, what is it like now?'], ['走進教室的時候，你的身體有什麼感覺？', 'How did your body feel when you walked into class?'], ['用一個詞，說說現在的感受。', 'Say how you feel in one word.']],
      out: ['今天我發現自己', 'Today I noticed that I'], end: [['😊', ['很會幫忙', 'am good at helping']], ['💓', ['有時候會緊張', 'get nervous sometimes']], ['🌤️', ['生氣以後會慢慢好起來', 'can feel better after I am angry']], ['🍃', ['喜歡安靜一下', 'like some quiet time']]],
      home: ['你今天的心情是什麼天氣？', 'What was the weather of your day?'] },
    manage: { n: ['自我管理', 'Self-management'], p: ['平靜海灣', 'Calm Bay'], kid: ['我可以照顧自己的情緒', 'I can look after my feelings'], img: 'afternoon_05_wakeup',
      say: ['海浪來了，會再退回去。情緒也是。我們一起練習慢下來。', 'Waves come in and go out again. Feelings do too. Let us practise slowing down.'],
      q: [['最近你用什麼方法讓自己冷靜？', 'What has helped you calm down lately?'], ['想一個讓你安心的地方，說給大家聽。', 'Think of a place where you feel safe. Tell us about it.'], ['生氣的時候，你希望別人怎麼做？', 'When you are angry, what do you want others to do?']],
      out: ['下次情緒來的時候，我會', 'Next time a big feeling comes, I will'], end: [['🌬️', ['慢慢呼吸', 'breathe slowly']], ['🙋', ['找大人說', 'tell an adult']], ['🚶', ['先離開一下', 'step away for a moment']], ['💬', ['說出我的感覺', 'say how I feel']]],
      home: ['你心情不好的時候，會怎麼照顧自己？', 'How do you look after yourself on a hard day?'] },
    social: { n: ['社會覺察', 'Social awareness'], p: ['放大鏡森林', 'Magnifier Wood'], kid: ['我看見別人的感覺', 'I notice how others feel'], img: 'cool_03_ask',
      say: ['我們只看得到一點點。拿起放大鏡，看看別人心裡發生了什麼事。', 'We only see a little. Pick up the magnifying glass and look for what is going on inside.'],
      q: [['今天你有注意到身邊的人嗎？你看到什麼？', 'Did you notice someone near you today? What did you see?'], ['最近看過誰幫助別人？', 'Who have you seen helping someone lately?'], ['今天班上的氣氛怎麼樣？用一個詞說說看。', 'How does the class feel today? Use one word.']],
      out: ['用放大鏡，我看見', 'With my magnifying glass, I saw'], end: [['🤲', ['有人需要幫忙', 'someone who needed help']], ['🤫', ['有人今天很安靜', 'someone who was quiet today']], ['💛', ['有人對我很好', 'someone being kind to me']], ['💪', ['有人很努力', 'someone trying hard']]],
      home: ['今天有誰讓你覺得很溫暖？', 'Who made you feel warm inside today?'] },
    rel: { n: ['關係技巧', 'Relationship skills'], p: ['發言棒營地', 'Talking Stick Camp'], kid: ['我會說，也會聽', 'I can speak and I can listen'], img: 'home_03_thanks',
      say: ['圍著營火坐下來。拿到發言棒的人說，其他人聽。', 'Sit around the fire. The one with the talking stick speaks. Everyone else listens.'],
      q: [['最近你對誰說過「謝謝」？為了什麼事？', 'Who did you thank lately? What for?'], ['跟朋友想的不一樣，你會怎麼做？', 'What do you do when you and a friend disagree?'], ['說一件你跟同學一起做過的開心的事。', 'Share something fun you did with a classmate.']],
      out: ['我想對身邊的人說', 'I want to tell someone near me'], end: [['🤗', ['謝謝你陪我', 'thank you for being with me']], ['🙏', ['對不起，下次我會注意', 'I am sorry. I will be more careful']], ['👏', ['你做得很好', 'you did well']], ['🎈', ['下次一起玩', 'let us play together next time']]],
      home: ['我們家可以輪流說一件今天的事嗎？', 'Can we take turns and each share one thing from today?'] },
    dec: { n: ['負責任的決定', 'Responsible decisions'], p: ['四步路口', 'Four-Step Crossroads'], kid: ['我會想一想再決定', 'I think before I choose'], img: 'cool_04_solution',
      say: ['路口有好幾條路。停、想、選、負責，走走看會到哪裡。', 'There are many paths here. Stop, think, choose, own it. See where each one goes.'],
      q: [['這幾天，你自己決定過什麼事？', 'What did you decide for yourself these days?'], ['哪一件事，你想再選一次？', 'Is there a choice you would like to make again?'], ['「負責任」對你來說是什麼感覺？', 'What does being responsible feel like to you?']],
      out: ['這個星期，我會', 'This week, I will'], end: [['🛑', ['先停一下再說話', 'pause before I speak']], ['✅', ['把自己的事做完', 'finish my own jobs']], ['🤝', ['主動幫一次忙', 'offer to help once']], ['🙅', ['不跟著別人取綽號', 'not join in with name-calling']]],
      home: ['你今天做了什麼決定？你怎麼想的？', 'What did you decide today? How did you think about it?'] }
  };

  /* The magnifying glass: what we see, then feeling, what may have happened, what they may need.
     The helpful choice comes first; the app shuffles. */
  const LENS = [
    { b: 1, i: '😭', s: ['有一個同學坐在地上哭。', 'A classmate sits on the floor and cries.'], f: 'blue', w: ['他做了很久的積木倒了。', 'The blocks they worked on for a long time fell down.'], n: ['有人陪他一下', 'someone to stay for a while'],
      o: [['坐在旁邊，問他：「要不要一起做？」', 'Sit next to them and ask: "Shall we build it together?"'], ['說：「你好愛哭。」', 'Say: "You are such a crybaby."'], ['把積木拿走', 'Take the blocks away']] },
    { b: 1, i: '⚽', s: ['有一個同學突然把球搶走。', 'A classmate suddenly grabs the ball.'], f: 'red', w: ['他等了很久，都沒有輪到他。', 'They waited a long time and never got a turn.'], n: ['跟大家一起玩', 'to play with everyone'],
      o: [['說：「我們輪流，好嗎？」', 'Say: "Let us take turns, okay?"'], ['把他推開', 'Push them away'], ['說：「不准你玩。」', 'Say: "You cannot play."']] },
    { b: 1, i: '🙈', s: ['有一個同學躲在桌子旁邊，不說話。', 'A classmate hides by a desk and does not talk.'], f: 'yellow', w: ['教室太吵了，他有一點怕。', 'The room is too loud and it scares them a little.'], n: ['安靜的地方', 'a quiet place'],
      o: [['小聲問他：「要去安靜的地方嗎？」', 'Ask softly: "Do you want to go somewhere quiet?"'], ['大聲叫他出來', 'Shout at them to come out'], ['笑他膽小', 'Laugh and call them a coward']] },
    { b: 2, i: '🙅', s: ['有一個同學說：「我才不要跟你們玩！」', 'A classmate says: "I do not want to play with you!"'], f: 'blue', w: ['昨天大家在玩，忘了找他。', 'Yesterday everyone played and forgot to ask them.'], n: ['有人邀請他', 'someone to invite them'],
      o: [['說：「我們想跟你一起玩，你想玩什麼？」', 'Say: "We want to play with you. What would you like?"'], ['說：「不玩就算了！」', 'Say: "Fine, then do not!"'], ['叫大家都不要理他', 'Tell everyone to ignore them']] },
    { b: 2, i: '📝', s: ['有一個同學把寫好的作業揉成一團。', 'A classmate crumples up their finished work.'], f: 'red', w: ['他寫錯一個字，覺得一定要全部都對才行。', 'They made one mistake and feel it all has to be perfect.'], n: ['知道寫錯也沒關係', 'to know that mistakes are okay'],
      o: [['說：「我也常常寫錯，改一下就好。」', 'Say: "I make mistakes too. We can just fix it."'], ['說：「你好浪費紙。」', 'Say: "You are wasting paper."'], ['拿給大家看', 'Show it to everyone']] },
    { b: 2, i: '👦', s: ['你在寫功課，弟弟一直來吵你。', 'You are doing homework and your little brother keeps bothering you.'], f: 'blue', w: ['家裡很忙，今天沒有人陪他。', 'Everyone at home is busy and nobody played with him today.'], n: ['一點點跟你在一起的時間', 'a little time with you'],
      o: [['跟他說：「我寫完這一頁，就陪你玩。」', 'Tell him: "When I finish this page, I will play with you."'], ['把他推出去，關上門', 'Push him out and shut the door'], ['對他大叫', 'Yell at him']] },
    { b: 3, i: '🗣️', s: ['大家叫同學綽號，有一個人也跟著叫。', 'People call a classmate a nickname, and one more person joins in.'], f: 'yellow', w: ['他怕不跟著叫，下一個被笑的就是自己。', 'They fear that if they do not join in, they will be laughed at next.'], n: ['朋友不會因為他說「不」就離開', 'friends who stay even when they say no'],
      o: [['跟他說：「我們不要這樣叫，我陪你。」', 'Tell them: "Let us not call people that. I am with you."'], ['跟著一起叫', 'Join in too'], ['也幫他取一個綽號', 'Make up a nickname for them too']] },
    { b: 3, i: '😤', s: ['好朋友最近回話都很兇。', 'Your good friend has been snapping at people lately.'], f: 'yellow', w: ['比賽快到了，他每天都睡不好。', 'A contest is coming and they are not sleeping well.'], n: ['有人問他：「你還好嗎？」', 'someone to ask: "Are you okay?"'],
      o: [['找安靜的時候問他：「你最近是不是很累？」', 'Find a quiet moment and ask: "Have you been tired lately?"'], ['用更兇的話回他', 'Snap back even harder'], ['跟別人說他的壞話', 'Say bad things about them to others']] },
    { b: 3, i: '👥', s: ['分組的時候，有一個人都不做事。', 'In group work, one person does nothing.'], f: 'mix', w: ['他不知道從哪裡開始，又不敢問。', 'They do not know where to start and are afraid to ask.'], n: ['有人把工作說清楚', 'someone to explain the job clearly'],
      o: [['問他：「這兩個工作，你想做哪一個？」', 'Ask: "Which of these two jobs would you like?"'], ['說：「你很懶。」', 'Say: "You are lazy."'], ['直接把他的名字刪掉', 'Just cross out their name']] }
  ];

  /* Stop, think, choose, own it. Each path: what I do / what it means for me / for others / how I own it */
  const ROADS = [
    { b: 1, i: '🥤', s: ['你不小心弄倒了同學的水。', 'You knock over a classmate\'s water by accident.'], o: [
      ['🧽', ['說對不起，一起擦', 'Say sorry and wipe it up'], ['心裡輕鬆多了', 'I feel lighter'], ['他知道你不是故意的', 'They know it was an accident'], ['下次水杯放遠一點。', 'Next time I will keep cups further away.']],
      ['🏃', ['趕快跑走', 'Run away'], ['心裡一直怕怕的', 'I keep feeling worried'], ['他要自己擦，會難過', 'They clean up alone and feel sad'], ['我可以現在回去說對不起。', 'I can still go back and say sorry.']],
      ['🙊', ['說「不是我」', 'Say "It was not me"'], ['要記得說過的謊', 'I have to remember the lie'], ['別人可能被罵', 'Someone else may be blamed'], ['我可以跟老師說真話。', 'I can tell the teacher the truth.']]] },
    { b: 1, i: '🛝', s: ['你想玩溜滑梯，可是前面有好多人。', 'You want to use the slide, but many children are waiting.'], o: [
      ['🧍', ['排隊等一下', 'Wait in line'], ['要等，但一定玩得到', 'I wait, but I will get a turn'], ['大家都覺得公平', 'Everyone feels it is fair'], ['等的時候可以跟旁邊的人聊天。', 'I can chat while I wait.']],
      ['💨', ['插隊到前面', 'Push to the front'], ['馬上玩到', 'I play right away'], ['後面的人會生氣', 'The others get angry'], ['我可以走回後面，說對不起。', 'I can go back and say sorry.']],
      ['🎠', ['先去玩別的', 'Play something else first'], ['不用等，也很好玩', 'No waiting, and still fun'], ['隊伍變短了', 'The line gets shorter'], ['等一下再回來看看。', 'I will come back later.']]] },
    { b: 2, i: '😏', s: ['朋友叫你一起笑一個同學。', 'A friend wants you to laugh at a classmate with them.'], o: [
      ['🙅', ['說：「我不想這樣。」', 'Say: "I do not want to do that."'], ['有點緊張，但是對得起自己', 'A bit nervous, but true to myself'], ['那個同學少受一次傷', 'The classmate is hurt one time less'], ['朋友不開心的話，我可以再跟他聊聊。', 'If my friend is upset, I can talk with them later.']],
      ['😂', ['跟著一起笑', 'Laugh along'], ['當下很合群，之後心裡怪怪的', 'I fit in now, but feel bad later'], ['那個同學會很難過', 'The classmate feels very sad'], ['我可以去跟他說對不起。', 'I can go and say sorry.']],
      ['🚶', ['走過去陪那個同學', 'Go and stand with the classmate'], ['覺得自己很勇敢', 'I feel brave'], ['他知道有人在乎他', 'They know someone cares'], ['如果一直發生，就告訴老師。', 'If it keeps happening, I will tell a teacher.']]] },
    { b: 2, i: '📚', s: ['作業還沒寫完，朋友找你出去玩。', 'Your homework is not done and a friend asks you to play.'], o: [
      ['✏️', ['先寫完，再去玩', 'Finish first, then play'], ['玩的時候很放心', 'I can relax when I play'], ['朋友要等一下', 'My friend has to wait a bit'], ['先跟他約好時間。', 'I will agree on a time with them.']],
      ['⚽', ['先玩再說', 'Play now, think later'], ['現在很開心，晚上會很趕', 'Fun now, rushed tonight'], ['家人可能會擔心', 'My family may worry'], ['跟家人說清楚，回來馬上寫。', 'I will tell my family and start as soon as I am back.']],
      ['⏳', ['問他能不能等我二十分鐘', 'Ask if they can wait 20 minutes'], ['兩件事都做得到', 'I can do both'], ['他知道要等多久', 'They know how long to wait'], ['說二十分鐘，就要做到。', 'I said 20 minutes, so I will keep my word.']]] },
    { b: 3, i: '📱', s: ['有人在群組傳了一張同學出糗的照片。', 'Someone posts an embarrassing photo of a classmate in a group chat.'], o: [
      ['🛡️', ['不轉傳，告訴信任的大人', 'Do not share it. Tell an adult I trust'], ['要有一點勇氣', 'It takes some courage'], ['照片比較不會傳出去', 'The photo is less likely to spread'], ['問問那個同學，需要我做什麼。', 'I will ask the classmate what they need.']],
      ['📤', ['轉給另一個朋友看', 'Send it to another friend'], ['覺得好笑，但是收不回來', 'It feels funny, but I cannot take it back'], ['看到的人越來越多', 'More and more people see it'], ['請朋友刪掉，再告訴大人。', 'I will ask my friend to delete it and tell an adult.']],
      ['💬', ['私下問那個同學還好嗎', 'Ask the classmate privately if they are okay'], ['我能幫上一點忙', 'I can help a little'], ['他不會覺得只有自己一個人', 'They do not feel alone'], ['陪他一起去找大人。', 'I will go with them to an adult.']]] },
    { b: 3, i: '📊', s: ['明天要報告，你忘了做自己的部分。', 'The group presents tomorrow and you forgot to do your part.'], o: [
      ['🙋', ['老實說，今天補上', 'Be honest and do it today'], ['晚上會比較累', 'I will be tired tonight'], ['組員知道可以相信你', 'The group knows they can trust me'], ['下次把日期寫在聯絡簿上。', 'Next time I will write the date in my notebook.']],
      ['💾', ['說檔案壞掉了', 'Say the file broke'], ['暫時沒事，心裡不踏實', 'Fine for now, but uneasy inside'], ['大家來不及準備', 'The group has no time to prepare'], ['還來得及說真話。', 'It is not too late to tell the truth.']],
      ['🤝', ['請組員分一點，我做別的', 'Ask to swap jobs with someone'], ['壓力小一點', 'Less stress'], ['別人的工作變多了', 'Others have more to do'], ['說謝謝，下次換我多做一點。', 'I will say thanks and do more next time.']]] }
  ];

  /* The talking stick: two sides, their reasons, and how a listener says each reason back */
  const STICK = [
    { i: '🎲', s: ['青蛙和浣熊都說：「我先看到桌遊的，我要先玩！」', 'Frog and Raccoon both say: "I saw the game first. I go first!"'],
      a: [['我昨天沒有玩到', 'I did not get to play yesterday'], ['我快要回家了', 'I have to go home soon'], ['我想教你怎麼玩', 'I want to show you how to play']], b: [['我等了一整節課', 'I waited the whole lesson'], ['這是我最喜歡的', 'This is my favourite'], ['我想跟你一起玩', 'I want to play with you']], both: ['兩個人一起玩同一局', 'Play the same game together'] },
    { i: '🏀', s: ['下課了，青蛙和浣熊都要用最後一顆球。', 'It is break time. Frog and Raccoon both want the last ball.'],
      a: [['我要練習投籃', 'I need to practise shooting'], ['我昨天就說好了', 'I asked for it yesterday'], ['我只要玩五分鐘', 'I only need five minutes']], b: [['我的朋友在等我', 'My friends are waiting for me'], ['我今天還沒動一動', 'I have not moved around today'], ['我想玩躲避球', 'I want to play dodgeball']], both: ['一起玩，順便找更多人', 'Play together and invite more friends'] },
    { i: '🎨', s: ['做海報的時候，青蛙和浣熊都想畫中間的大圖。', 'They are making a poster. Frog and Raccoon both want to draw the big picture in the middle.'],
      a: [['我想畫小島', 'I want to draw an island'], ['我上次沒有畫到', 'I did not get to draw last time'], ['我已經想好要畫什麼了', 'I already know what to draw']], b: [['我很會畫動物', 'I am good at drawing animals'], ['我想試試看新的畫法', 'I want to try a new way of drawing'], ['我怕自己沒事做', 'I am afraid I will have nothing to do']], both: ['一個人畫小島，一個人畫動物', 'One draws the island and one draws the animals'] }
  ];

  const W = {
    checkin: ['早上簽到', 'Check-in'], theme: ['這次的主題', 'Our theme'], circleQ: ['圍圈問題', 'Circle question'], otherQ: ['換一題', 'Another question'],
    isles: ['五座小島', 'Five islands'], islesD: ['每做完一件事，小島就會長出新東西。', 'Finish something and the island grows.'],
    grew: ['小島長大了！', 'Your island grew!'], seeIsle: ['看看我的小島', 'See my islands'],
    guess: ['我們只能猜。問一問，才會真的知道。', 'We can only guess. Ask, and you will really know.'],
    mLens: ['放大鏡', 'Magnifying glass'], mLensD: ['看看冰山下面有什麼', 'See what is under the iceberg'],
    seen: ['看得到的', 'What we see'], under: ['水面下，可能是', 'Under the water, maybe'], look: ['往下看', 'Look deeper'],
    l0: ['他的感覺', 'Their feeling'], l1: ['發生的事', 'What happened'], l2: ['他需要', 'What they need'], hidden: ['還看不見', 'Still hidden'],
    lensDo: ['看見了以後，你可以怎麼做？', 'Now that you see, what could you do?'],
    mRoad: ['停、想、選、負責', 'Stop, think, choose, own it'], mRoadD: ['走走看，每條路通到哪裡', 'See where each path goes'],
    st: [['停', 'Stop'], ['想', 'Think'], ['選', 'Choose'], ['負責', 'Own it']],
    stopD: ['先不要急著動。跟著身體，慢慢吐一口氣。', 'Do not rush. Let out one slow breath.'], stopGo: ['我停下來了', 'I have stopped'],
    thinkQ: ['每條路會通到哪裡？點開看看。', 'Where does each path go? Tap to look.'], forMe: ['對我', 'For me'], forYou: ['對別人', 'For others'], open: ['看看這條路', 'Look down this path'],
    toChoose: ['我想好了', 'I have thought about it'], lookMore: ['先看兩條路以上，再決定。', 'Look at two or more paths first.'],
    chooseQ: ['你想走哪一條？', 'Which path will you take?'], ownQ: ['你選了', 'You chose'], ownD: ['接下來，你可以這樣負責：', 'Here is how you can own it:'], redo: ['回到路口，再選一次', 'Go back and choose again'],
    mStick: ['發言棒', 'Talking stick'], mStickD: ['兩個人都想要，怎麼辦？', 'Two people want the same thing. What now?'],
    stickHow: ['可以兩個人一起玩，也可以自己幫兩隻動物說話。', 'Play with a partner, or speak for both animals yourself.'],
    frog: ['青蛙', 'Frog'], coon: ['浣熊', 'Raccoon'], has: ['拿到發言棒。為什麼想要？', 'has the talking stick. Why do you want it?'], because: ['因為', 'Because'],
    echo: ['聽到了什麼？說說看，讓對方知道你有聽。', 'what did you hear? Say it back so they know you listened.'], heard: ['你是說', 'You are saying'], reListen: ['再聽一次', 'Listen again'],
    dealQ: ['兩個人都說完了。現在怎麼辦？', 'You have both spoken. What now?'], letA: ['青蛙先，下一次換浣熊', 'Frog first, Raccoon next'], letB: ['浣熊先，下一次換青蛙', 'Raccoon first, Frog next'], rps: ['還是沒辦法決定，就猜拳', 'Still stuck? Play rock, paper, scissors'],
    rpsGo: ['剪刀、石頭、布！', 'Rock, paper, scissors!'], tie: ['一樣！再來一次。', 'Same! Go again.'], first: ['先。玩完一次就輪流。', 'goes first. Then you swap.'],
    dealD: ['真正的贏家，不是最大聲的人，是能一起解決問題的人。', 'The real winner is not the loudest one. It is the one who helps solve the problem.'], newCase: ['換一個情況', 'Another situation'],
    puff: ['河豚呼吸', 'Pufferfish breathing'], puffD: ['生氣會膨脹，慢慢吐氣就會變小', 'Anger puffs up. A slow breath makes it small'],
    puffTip: ['按住河豚吸氣，放開慢慢吐氣。點一下也可以。', 'Hold the fish to breathe in. Let go to breathe out slowly. A single tap works too.'], puffDone: ['河豚變小了。你的身體呢？', 'The fish is small again. How about your body?'], puffBtn: ['河豚', 'Pufferfish'],
    mOut: ['放學圍圈', 'Check-out circle'], mOutD: ['跟大家一起結束今天', 'End the day together'],
    outTip: ['點一點朋友，聽聽他們說什麼。', 'Tap each friend to hear what they say.'], outYou: ['換你了', 'Your turn'], outPick: ['選一句，或是用自己的話說。', 'Pick one, or say it in your own words.'], outPass: ['今天先聽就好', 'I will just listen today'],
    outEnd: ['謝謝你今天在這裡。', 'Thank you for being here today.'], outHome: ['把圍圈帶回家，問問家人：', 'Take the circle home. Ask your family:'], outMorning: ['早一點的時候', 'Earlier today'],
    steps: ['我做好了', 'I did it'], allActs: ['這座島可以做的事', 'What you can do here'],
    aTheme: ['這次的 SEL 主題', 'SEL theme for now'], aThemeD: ['首頁跟放學圍圈會用這個主題。選「每天換」，就會依星期一到五輪流。', 'The home page and check-out circle use this theme. "Change daily" rotates Monday to Friday.'], daily: ['每天換', 'Change daily'],
    aSchool: ['五座小島就是學校 SEL 課程的五個主題。放大鏡、停想選負責、發言棒和圍圈，也都來自學校的教案和週會。', 'The five islands are the five themes of the school\'s SEL lessons. The magnifying glass, the four steps, the talking stick and the circle also come from the school\'s lessons and meetings.'],
    iFeel: ['心情簽到', 'Feelings check'], iFeelD: ['說說現在的感覺', 'Say how you feel now']
  };
  Object.assign(window.DATA, { THEMES, LENS, ROADS, STICK, W });
})();
(function () {
  const D = window.DATA;
  D.TOOLS = Object.assign({ puffer: { i: '🐡', n: D.W.puff, d: D.W.puffD, play: 1 } }, D.TOOLS);
  D.ZONES.red.tools = ['puffer', 'breath', 'squeeze', 'water'];
})();
