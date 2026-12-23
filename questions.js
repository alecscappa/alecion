// ================================================================
//  DEFAULT QUESTIONS (every question is about Alec)
//  Easiest way to change them: the in-game EDITOR on your computer.
//
//  Tiers (most common → rarest):
//    stupid -10 · shallows 10 · smarty 15 · reef 30 · rare 60 · deep 85 · alec 100
//  "Answer|alt|alt": anything after | also counts as that answer.
//  An answer ending in |? hasn't been checked by Alec yet (shows with a ? in the editor).
//  fav: { "answer": tier } sets Favourites mode by hand. Anything not listed is
//  worked out by flipping the rarity tiers.
// ================================================================
(() => {
const u = (s) => s + "|?"; // not confirmed by Alec yet

window.DEFAULT_QUESTIONS = [
  {
    id: "likes", featured: true,
    prompt: "Name something Alec likes to do",
    fav: { "watch an re7 walkthrough": "alec" },
    answers: {
      stupid: [],
      shallows: ["Read|reading|books|read books", "Go on his phone|phone|on my phone|scrolling|tiktok"],
      smarty: ["Nothing|do nothing|absolutely nothing", "Breathe|breathing", "Annoy people|annoying people|annoy", "Be Alec|being alec|be himself", "Hang out with friends|friends|see friends|hang out|hanging out", "OCD|obsessive compulsive disorder", "Anxiety|being anxious|worry|worrying|overthinking"],
      reef: ["Watch TV|tv|television|netflix", "Sleep|sleeping|nap", "Eat|eating|food", "Listen to music|music", "Watch YouTube|youtube|videos", u("Draw|drawing|art"), u("Play sport|sport|sports|football"), "Play Go|go|baduk|weiqi", "Play chess|chess|blitz|lichess|chess com", "Rubik's cubes|rubiks cube|rubix cube|rubiks|rubik|cubing|speedcubing", "Play Scrabble|scrabble|study scrabble words|study scrabble|word study|study words",
        u("Watch films|films|movies|watch movies|cinema"), u("Cook|cooking|bake|baking"), u("Go shopping|shopping|shop"), u("Swim|swimming"), u("Go to the gym|gym|work out|exercise|lift weights"), u("Run|running|jogging"), u("Cycle|cycling|ride a bike|biking"), u("Travel|travelling|holidays")],
      rare: ["Play video games|video games|gaming|games|play games", u("Puzzles|puzzle|do puzzles|jigsaw"), u("Board games|board game"), u("Card games|cards|poker"), u("Write|writing|write stories"), u("Learn languages|languages|duolingo"), u("Listen to podcasts|podcasts|podcast"), u("Watch anime|anime"), u("Play an instrument|piano|guitar|drums"), u("Sing|singing"), u("Dance|dancing")],
      deep: ["Make games with AI|make games|making games|game dev|coding|code|claude|vibe coding", "Watch horror game playthroughs|horror playthroughs|horror games|horror videos", "Meditation|meditate|meditating", "Forest walks|walks|walk|walking|forest walk|woods|walk in the forest", u("Watch flat earth videos|flat earth|flat earth videos"), u("Listen to ASMR|asmr")],
      alec: ["Watch an RE7 walkthrough|re7 walkthrough|resident evil 7 walkthrough|watch re7|re7|resident evil walkthrough|resident evil 7|watch resident evil", "Moby Dick|read moby dick|reading moby dick|watch moby dick", "I Am Legend|watch i am legend|watching i am legend|read i am legend"],
    },
  },
  {
    id: "holiday",
    prompt: "Name something Alec likes doing on holiday",
    fav: { "watch an re7 walkthrough": "alec" },
    answers: {
      stupid: ["Sunbathe|sunbathing|sunbath|tan|tanning|sun tan"],
      shallows: ["Eat out|eating out|restaurants|eat|food", "Relax|relaxing|chill|chilling", "Read|reading|books|read a book|read by the pool"],
      smarty: ["Sleep|sleeping|lie in", "Go home|come home|leave"],
      reef: ["Sightseeing|sightsee|explore|exploring|tourist stuff", "Shopping|shop", "Try local food|local food|new food", "Play chess|chess", "Play Go|go|baduk", "Rubik's cubes|rubiks cube|rubix cube|rubiks|cubing", "Play Scrabble|scrabble|study scrabble words|study words", "Meditation|meditate|meditating", "Walks|walk|walking|forest walks|hiking",
        u("Go on his phone|phone|scrolling"), u("Ice cream|gelato"), u("Watch YouTube|youtube|videos")],
      rare: ["Go on rides|theme park|rides", "Take photos|photos|photography", u("Go to museums|museum|museums"), u("Water park|waterpark|slides"), u("Snorkelling|snorkel|snorkeling|diving"), u("Boat trip|boat|boats"), u("Go to the arcade|arcade|arcades")],
      deep: ["Play games on his phone|phone games|mobile games", u("Visit castles|castle|castles|old buildings"), u("Go to aquariums|aquarium|aquariums|zoo")],
      alec: ["Beach / swim|beach|go to the beach|the beach|swim|swimming|go swimming|pool|sea|the sea", "Complain about the heat|complain|complaining|moan about the heat|its too hot|too hot", "Watch an RE7 walkthrough|re7|re7 walkthrough|resident evil|resident evil walkthrough"],
    },
  },
  {
    id: "youtube",
    prompt: "Name something Alec would watch on YouTube",
    fav: { "re7 walkthrough": "alec" },
    answers: {
      stupid: [],
      shallows: [u("Gaming videos|gaming|games"), u("Funny videos|memes|funny"), u("Music|music videos|songs"), u("Shorts|youtube shorts")],
      smarty: [u("Adverts|ads|the ads"), u("Nothing|he doesnt"), u("Himself|alec|his own videos")],
      reef: [u("Chess videos|chess|gothamchess|gotham chess"), u("Let's plays|lets play|playthrough|playthroughs"), u("Reaction videos|reactions|reacts"), u("Minecraft|minecraft videos"), u("Speedruns|speedrun"), u("Rubik's cube videos|rubiks cube|rubix cube|cubing"), u("Commentary|commentary videos"), u("Documentaries|documentary")],
      rare: ["PewDiePie|pewdiepie|pewds|pewdipie", "MoistCr1TiKaL|moistcritikal|moist critical|moist|charlie|penguinz0|penguin z0|penguin", "ASMR|asmr videos", u("Scrabble videos|scrabble"), u("Go videos|go|baduk"), u("Meditation videos|meditation|guided meditation"), u("Game lore videos|lore|game lore"), u("Horror game videos|horror|horror games")],
      deep: ["Flat earth videos|flat earth|flat earthers|earth is flat", u("Conspiracy videos|conspiracy|conspiracies|conspiracy theories")],
      alec: ["RE7 walkthrough|resident evil 7 walkthrough|re7|resident evil walkthrough|resident evil 7|resident evil"],
    },
  },
  {
    id: "food",
    prompt: "Name a food Alec loves",
    answers: {
      stupid: [],
      shallows: [u("Pizza"), u("Burgers|burger"), u("Chips|fries"), u("Pasta|spaghetti"), u("Chocolate"), u("Ice cream")],
      smarty: [u("Food|all food|everything"), u("Vegetables|veg|salad"), u("Air|water")],
      reef: [u("Curry"), u("Chicken nuggets|nuggets"), u("Sushi"), u("Fried chicken|kfc"), u("Sandwiches|sandwich"), u("Crisps"), u("Sweets|candy"), u("Cereal"), u("Cake"), u("Steak"), u("Roast dinner|sunday roast|roast"), u("Noodles|ramen"), u("Tacos|burritos|mexican")],
      rare: [u("Cheese"), u("Fruit|apples|bananas|strawberries"), u("Soup"), u("Toast|beans on toast"), u("Pancakes|waffles"), u("Doughnuts|donuts"), u("Mac and cheese|macaroni")],
      deep: [],
      alec: [],
    },
  },
  {
    id: "bored",
    prompt: "Name something Alec does when he's bored",
    fav: { "watch an re7 walkthrough": "alec" },
    answers: {
      stupid: [],
      shallows: [u("Go on his phone|phone|scroll|scrolling|tiktok"), u("Watch TV|tv|netflix"), u("Play video games|video games|gaming|games"), u("Sleep|nap")],
      smarty: [u("Gets bored|be bored|nothing|stare at the wall"), u("Annoys people|annoy people|annoy someone")],
      reef: [u("Watch YouTube|youtube"), u("Snack|eat|eat snacks|snacks"), "Play chess|chess", "Rubik's cube|rubiks cube|rubix cube|cubing", "Play Scrabble|scrabble|study scrabble words|study words", "Play Go|go|baduk", u("Listen to music|music"), u("Text friends|texting|message people|call someone")],
      rare: [u("Read|reading|books"), u("Go for a walk|walk|walking"), "Meditate|meditation|meditating", u("Clean|tidy|tidy his room|cleaning"), u("Draw|drawing|doodle")],
      deep: ["Watch flat earth videos|flat earth", "ASMR|asmr"],
      alec: ["Watch an RE7 walkthrough|re7|re7 walkthrough|resident evil walkthrough|resident evil"],
    },
  },
  {
    id: "bedtime",
    prompt: "Name something Alec does before bed",
    answers: {
      stupid: [],
      shallows: [u("Brush his teeth|brush teeth|teeth"), u("Go on his phone|phone|scroll"), u("Shower|have a shower|bath"), u("Put on pyjamas|pyjamas|pajamas|pjs")],
      smarty: [u("Gets into bed|get in bed|lies down|close his eyes"), u("Stays awake|stay up|stay up late"), u("Sleep|go to sleep")],
      reef: [u("Read|reading|read a book"), u("Watch YouTube|youtube"), u("Watch TV|tv|netflix"), u("Play games|gaming|video games"), u("Set an alarm|alarm"), u("Drink water|water|glass of water"), u("Listen to music|music")],
      rare: [u("Play chess|chess|one more game|blitz"), u("Meditate|meditation"), u("Rubik's cube|rubiks cube|cubing"), u("Study Scrabble words|scrabble|study words"), u("Listen to a podcast|podcast")],
      deep: [u("ASMR|asmr|listen to asmr")],
      alec: [u("Fall asleep to an RE7 walkthrough|re7|re7 walkthrough|resident evil walkthrough|resident evil")],
    },
  },
  {
    id: "million",
    prompt: "Name something Alec would buy with a million",
    answers: {
      stupid: [],
      shallows: [u("A house|house|mansion"), u("A car|car|supercar|lamborghini|ferrari|tesla"), u("A holiday|holiday|travel"), u("Food|loads of food")],
      smarty: [u("Another million|more money|nothing|save it|savings|invest it|bitcoin")],
      reef: [u("A gaming PC|gaming pc|pc|computer"), u("A PS5|ps5|playstation|xbox|console|nintendo switch"), u("Video games|games"), u("A new phone|phone|iphone"), u("Clothes|shoes|trainers"), u("Give it to family|family|mum|parents|charity")],
      rare: [u("A chess set|chess set|chess board|chess"), u("A pool|swimming pool"), u("A boat|yacht"), u("An island|private island")],
      deep: [],
      alec: [],
    },
  },
  {
    id: "game",
    prompt: "Name a game Alec likes to play",
    answers: {
      stupid: [],
      shallows: [u("Minecraft"), u("Fortnite"), u("FIFA|fc|ea fc"), u("Roblox"), u("Call of Duty|cod"), u("GTA|grand theft auto")],
      smarty: [u("The waiting game|hide and seek|tag|mind games")],
      reef: ["Chess", "Scrabble", "Go|baduk|weiqi", u("Monopoly"), u("Uno"), u("Among Us"), u("Mario|mario kart|super mario"), u("Pokemon"), u("Wordle")],
      rare: [u("Resident Evil|resident evil 4|re4|resident evil village|re8|resident evil 2|re2"), u("Five Nights at Freddy's|fnaf"), u("Outlast"), u("Phasmophobia|phasmo")],
      deep: [],
      alec: [u("Resident Evil 7|re7|biohazard")],
    },
  },
  {
    id: "scared",
    prompt: "Name something Alec is scared of",
    answers: {
      stupid: [],
      shallows: [u("Spiders|spider"), u("The dark|dark"), u("Heights|height"), u("Clowns|clown"), u("Ghosts|ghost")],
      smarty: [u("Nothing|he isnt scared|no fear"), u("Being scared|fear"), u("This game")],
      reef: [u("Snakes|snake"), u("Needles|injections|the dentist|dentist"), u("Zombies|zombie"), u("Death|dying"), u("Bees|wasps"), u("Deep water|the ocean|sharks")],
      rare: [u("Losing at chess|losing|blundering|blunder"), u("Horror games|horror|horror films"), u("Public speaking|talking to people|crowds")],
      deep: [],
      alec: [],
    },
  },
  {
    id: "weekend",
    prompt: "Name something Alec does at the weekend",
    fav: { "re7 walkthrough marathon": "alec" },
    answers: {
      stupid: [],
      shallows: [u("Lie in|sleep in|sleep"), u("Play video games|video games|gaming|games"), u("See friends|friends|hang out"), u("Watch TV|tv|netflix")],
      smarty: [u("Wait for Monday|nothing|homework")],
      reef: [u("Go out|go into town|cinema|go to the cinema"), u("Shopping|shop"), u("Watch YouTube|youtube"), "Play chess|chess", "Rubik's cube|rubiks cube|cubing", "Play Scrabble|scrabble", "Play Go|go|baduk", u("Family time|see family|family|visit grandparents"), u("Eat out|takeaway|restaurant")],
      rare: [u("Chess tournament|tournament|chess club"), "Forest walks|walks|walk|walking|forest walk", "Meditate|meditation"],
      deep: ["Make a game with AI|make games|coding|claude|game dev"],
      alec: ["RE7 walkthrough marathon|re7|re7 walkthrough|resident evil|resident evil walkthrough"],
    },
  },
  {
    id: "annoys",
    prompt: "Name something that annoys Alec",
    answers: {
      stupid: [],
      shallows: [u("Being woken up|waking up|alarms|alarm"), u("Homework|school"), u("Slow wifi|wifi|lag|slow internet"), u("Losing|losing games")],
      smarty: [u("This game|questions|you|everything")],
      reef: [u("Loud chewing|chewing|noise|loud noises"), u("Being interrupted|interrupting|interruptions"), u("Spoilers"), u("Rude people|people|being ignored"), u("Queues|waiting"), u("Adverts|ads")],
      rare: [u("Losing on time|flagging|time scramble|losing at chess"), u("Messy rooms|mess|things out of place")],
      deep: [u("Invalid Scrabble words|phony|phonies|bad words")],
      alec: [],
    },
  },
  {
    id: "island",
    prompt: "Name something Alec would take to a desert island",
    answers: {
      stupid: [],
      shallows: [u("His phone|phone"), u("Food|snacks"), u("Water"), u("A knife|knife"), u("A boat|boat")],
      smarty: [u("A way off the island|helicopter|plane|rescue|wifi")],
      reef: [u("A book|book|books"), u("A games console|console|switch|nintendo switch"), u("A friend|friends|mum|family"), u("A tent|tent|shelter"), u("Sun cream|suncream|sunscreen")],
      rare: [u("A chess set|chess|chess board"), u("A Rubik's cube|rubiks cube|rubix cube"), u("A Go board|go|baduk")],
      deep: [u("A Scrabble dictionary|scrabble|dictionary|word list"), u("Moby Dick")],
      alec: [u("Every RE7 walkthrough|re7|re7 walkthrough|resident evil 7|resident evil")],
    },
  },
  {
    id: "goodat",
    prompt: "Name something Alec is good at",
    answers: {
      stupid: [],
      shallows: [u("Video games|gaming|games"), u("Sport|sports|football"), u("School|maths|english")],
      smarty: [u("Nothing|being bad at things"), u("Sleeping|sleep|eating")],
      reef: ["Chess", "Scrabble|spelling|words", "Rubik's cubes|rubiks cube|rubix cube|cubing", "Go|baduk"],
      rare: [u("Puzzles|puzzle"), u("Remembering things|memory|remembering facts")],
      deep: [u("Making games|making games with ai|coding|game dev")],
      alec: [],
    },
  },
  {
    id: "watchfilm",
    prompt: "Name a film or show Alec likes",
    answers: {
      stupid: [],
      shallows: [u("Marvel|avengers|spider man|spiderman"), u("Harry Potter"), u("Star Wars"), u("The Simpsons|simpsons")],
      smarty: [u("Anything|nothing|the news")],
      reef: [u("Stranger Things"), u("Shrek"), u("Breaking Bad"), u("Family Guy"), u("The Office")],
      rare: [u("Horror films|horror|horror movies"), u("Zombie films|zombies|zombie movies")],
      deep: [],
      alec: ["I Am Legend|i am legend film|i am legend movie"],
    },
  },
  {
    id: "room",
    prompt: "Name something in Alec's room",
    answers: {
      stupid: [],
      shallows: [u("A bed|bed"), u("A desk|desk"), u("Clothes|wardrobe"), u("A TV|tv"), u("A lamp|lamp|lights")],
      smarty: [u("Alec|him|a mess|dust")],
      reef: [u("A games console|console|ps5|xbox|switch"), u("A computer|pc|laptop"), u("Books|book|bookshelf"), u("Posters|poster"), u("Pillows|pillow|teddy")],
      rare: ["A chess board|chess set|chess", "Rubik's cubes|rubiks cube|rubix cube", u("A Go board|go board|go set"), u("A Scrabble board|scrabble")],
      deep: [u("Moby Dick|moby dick book")],
      alec: [],
    },
  },
];
})();
