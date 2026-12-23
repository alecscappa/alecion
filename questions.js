// ================================================================
//  DEFAULT QUESTIONS — every question is about Alec.
//  Easiest way to change them: the in-game EDITOR (saves in your
//  browser). Use EXPORT there to download a new copy of this file.
//
//  Tiers (most common → rarest):
//    shallows 10 · smarty (SMART ALEC) 15 · reef 30 · rare 60 · deep 85 · alec 100
//  "Answer|alt|alt" — anything after | also counts as that answer.
//  featured: true  → always shows up in the Daily Dive.
// ================================================================
window.DEFAULT_QUESTIONS = [
  {
    id: "likes", featured: true,
    prompt: "Name something Alec likes to do",
    answers: {
      shallows: ["Read|reading|books|read books", "Watch TV|tv|television|netflix", "Sleep|sleeping|nap", "Eat|eating|food", "Play video games|video games|gaming|games|play games"],
      smarty: ["Nothing|do nothing|absolutely nothing", "Breathe|breathing"],
      reef: ["Watch YouTube|youtube|videos", "Listen to music|music"],
      rare: ["Play chess|chess|blitz|lichess|chess com"],
      deep: ["Study Scrabble words|scrabble|play scrabble|word study|study words", "Make games with AI|make games|making games|game dev|coding|code|claude|vibe coding"],
      alec: ["Watch an RE7 walkthrough|re7 walkthrough|resident evil 7 walkthrough|watch re7|re7|resident evil walkthrough|resident evil 7|watch resident evil"],
    },
  },
  {
    id: "holiday",
    prompt: "Name something Alec likes doing on holiday",
    answers: {
      shallows: ["Swim|swimming|go swimming|pool", "Go to the beach|beach|the beach", "Sunbathe|sunbathing|tan|tanning", "Eat out|eating out|restaurants|eat|food", "Relax|relaxing|chill|chilling"],
      smarty: ["Sleep|sleeping|lie in", "Go home|come home|leave"],
      reef: ["Sightseeing|sightsee|explore|exploring|tourist stuff", "Shopping|shop", "Try local food|local food|new food", "Read by the pool|read|reading"],
      rare: ["Play chess|chess", "Go on rides|theme park|rides", "Take photos|photos|photography"],
      deep: ["Play Scrabble|scrabble", "Play games on his phone|phone games|mobile games|phone"],
      alec: ["Watch an RE7 walkthrough|re7|re7 walkthrough|resident evil|resident evil walkthrough"],
    },
  },
  {
    id: "youtube",
    prompt: "Name something Alec would watch on YouTube",
    answers: {
      shallows: ["Gaming videos|gaming|games", "Funny videos|memes|funny", "Music videos|music", "MrBeast|mr beast"],
      smarty: ["Adverts|ads|the ads", "Nothing|he doesnt"],
      reef: ["Chess videos|chess|gothamchess|gotham chess", "Speedruns|speedrun", "Let's plays|lets play|playthrough"],
      rare: ["Scrabble videos|scrabble", "Horror game videos|horror games|horror"],
      deep: ["AI videos|ai|claude videos|coding videos"],
      alec: ["RE7 walkthrough|resident evil 7 walkthrough|re7|resident evil walkthrough|resident evil 7|resident evil"],
    },
  },
  {
    id: "food",
    prompt: "Name a food Alec loves",
    answers: {
      shallows: ["Pizza", "Burgers|burger", "Chips|fries", "Pasta|spaghetti", "Chocolate", "Ice cream"],
      smarty: ["Food|all food|everything", "Vegetables|veg|salad"],
      reef: ["Curry|indian food|indian", "Chicken nuggets|nuggets", "Sushi", "Fried chicken|kfc"],
      rare: ["Butter chicken", "Biryani", "Samosas|samosa"],
      deep: ["Masala|anything masala|masala chips"],
      alec: ["Garlic bread|garlic"],
    },
  },
  {
    id: "bored",
    prompt: "Name something Alec does when he's bored",
    answers: {
      shallows: ["Go on his phone|phone|scroll|scrolling|tiktok", "Watch TV|tv|netflix", "Play video games|video games|gaming|games", "Sleep|nap"],
      smarty: ["Gets bored|be bored|nothing", "Annoys people|annoy people|annoy someone"],
      reef: ["Watch YouTube|youtube", "Snack|eat|eat snacks|snacks", "Play chess|chess"],
      rare: ["Make a game|make games|ask claude|coding|code"],
      deep: ["Study Scrabble words|scrabble|study words|learn words"],
      alec: ["Rewatch an RE7 walkthrough|re7|re7 walkthrough|resident evil walkthrough|resident evil"],
    },
  },
  {
    id: "bedtime",
    prompt: "Name something Alec does before bed",
    answers: {
      shallows: ["Brush his teeth|brush teeth|teeth", "Go on his phone|phone|scroll", "Shower|have a shower|bath", "Read|reading|read a book"],
      smarty: ["Gets into bed|get in bed|lies down|close his eyes", "Stays awake|stay up|stay up late"],
      reef: ["Watch YouTube|youtube", "Pyjamas|put on pyjamas|pajamas|pjs", "Play games|gaming|video games"],
      rare: ["Play a chess game|chess|one more game of chess|blitz"],
      deep: ["Scrabble word quiz|scrabble|study words"],
      alec: ["Falls asleep to an RE7 walkthrough|re7|re7 walkthrough|resident evil walkthrough|resident evil"],
    },
  },
  {
    id: "million",
    prompt: "Name something Alec would buy with a million",
    answers: {
      shallows: ["A house|house|mansion", "A car|car|supercar|lamborghini|ferrari", "A holiday|holiday|travel", "Food|loads of food"],
      smarty: ["Another million|more money|nothing|save it|savings"],
      reef: ["A gaming PC|gaming pc|pc|computer", "A PS5|ps5|playstation|xbox|console", "Video games|games"],
      rare: ["A chess coach|chess coach|chess lessons|chess set"],
      deep: ["AI credits|credits|claude|higgsfield credits"],
      alec: ["Resident Evil merch|re7 merch|resident evil|re7|baker house"],
    },
  },
  {
    id: "game",
    prompt: "Name a game Alec likes to play",
    answers: {
      shallows: ["Minecraft", "Fortnite", "FIFA|fc|ea fc", "Roblox", "Call of Duty|cod"],
      smarty: ["The waiting game|hide and seek|tag"],
      reef: ["Chess", "Monopoly", "Uno"],
      rare: ["Scrabble", "Resident Evil|resident evil 4|re4|resident evil village|re8"],
      deep: ["Masala Mayhem|his own game|his own games"],
      alec: ["Resident Evil 7|re7|biohazard"],
    },
  },
  {
    id: "scared",
    prompt: "Name something Alec is scared of",
    answers: {
      shallows: ["Spiders|spider", "The dark|dark", "Heights|height", "Clowns|clown", "Ghosts|ghost"],
      smarty: ["Nothing|he isnt scared|no fear", "Being scared|fear"],
      reef: ["Snakes|snake", "Needles|injections|the dentist|dentist", "Zombies|zombie"],
      rare: ["Losing at chess|losing|blundering|blunder"],
      deep: ["Vampires|vampire"],
      alec: ["Jack Baker|the baker family|bakers|marguerite"],
    },
  },
  {
    id: "weekend",
    prompt: "Name something Alec does at the weekend",
    answers: {
      shallows: ["Lie in|sleep in|sleep", "Play video games|video games|gaming|games", "See friends|friends|hang out", "Watch TV|tv|netflix"],
      smarty: ["Wait for Monday|nothing|homework"],
      reef: ["Go out|shopping|cinema|go to the cinema", "Watch YouTube|youtube", "Play chess|chess"],
      rare: ["Chess tournament|tournament|play a tournament|chess club"],
      deep: ["Make a game|make games|coding|claude|game dev", "Study Scrabble|scrabble"],
      alec: ["RE7 walkthrough marathon|re7|re7 walkthrough|resident evil|resident evil walkthrough"],
    },
  },
  {
    id: "annoys",
    prompt: "Name something that annoys Alec",
    answers: {
      shallows: ["Being woken up|waking up|alarms|alarm", "Homework|school", "Slow wifi|wifi|lag|slow internet", "Losing|losing games"],
      smarty: ["This game|questions|you"],
      reef: ["Loud chewing|chewing|noise", "Being interrupted|interrupting|interruptions", "Spoilers"],
      rare: ["Losing on time|flagging|time scramble|losing at chess"],
      deep: ["Invalid Scrabble words|phony|phonies|bad words"],
      alec: ["Bad RE7 walkthroughs|walkthrough skipping bits|commentary|no commentary"],
    },
  },
  {
    id: "island",
    prompt: "Name something Alec would take to a desert island",
    answers: {
      shallows: ["His phone|phone", "Food|snacks", "Water", "A knife|knife", "A boat|boat"],
      smarty: ["A way off the island|helicopter|plane|rescue"],
      reef: ["A book|book|books", "A games console|console|switch|nintendo switch", "A friend|friends|mum|family"],
      rare: ["A chess set|chess|chess board"],
      deep: ["A Scrabble dictionary|scrabble|dictionary|word list"],
      alec: ["Every RE7 walkthrough|re7|re7 walkthrough|resident evil 7|resident evil"],
    },
  },
];
