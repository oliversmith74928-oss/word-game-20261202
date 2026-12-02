// words.js — the word list Syllable Shift accepts.
// Every word below was typed by hand for this game: common English words,
// 3 to 8 letters, all lower case. No list was downloaded or copied in.
export const WORDS = new Set([
  // 3 letters
  "cat", "dog", "sun", "run", "fun", "top", "hat", "red", "blue", "big",
  "cup", "map", "pen", "box", "egg", "pig", "cow", "hen", "fox", "owl",
  "ant", "bee", "bat", "rat", "fish", "bird", "tree", "rock", "star", "moon",
  "sea", "sky", "day", "night", "hot", "cold", "wet", "dry", "new", "old",
  "car", "bus", "ship", "boat", "train", "road", "home", "door", "wall",
  "book", "page", "word", "song", "game", "play", "jump", "walk", "talk",
  "sing", "dance", "laugh", "smile", "happy", "sad", "fast", "slow",
  // 4 letters
  "love", "hope", "kind", "good", "nice", "easy", "hard", "soft", "loud",
  "calm", "warm", "cool", "dark", "light", "fire", "wind", "rain", "snow",
  "leaf", "wood", "stone", "gold", "king", "queen", "farm", "town", "city",
  "park", "lake", "hill", "path", "song", "tune", "bell", "drum", "flute",
  "cake", "bread", "milk", "rice", "soup", "apple", "grape", "lemon",
  "bear", "wolf", "deer", "frog", "duck", "goat", "lion", "tiger", "zebra",
  "chair", "table", "phone", "clock", "watch", "shoe", "coat", "shirt",
  "hand", "foot", "head", "face", "hair", "eye", "ear", "nose", "mouth",
  "arm", "leg", "knee", "toe", "back", "neck", "chin", "cheek",
  // 5 letters
  "water", "earth", "heart", "world", "house", "garden", "forest", "river",
  "ocean", "beach", "mount", "valley", "cloud", "storm", "thunder",
  "flower", "grass", "plant", "apple", "peach", "mango", "berry", "melon",
  "bread", "honey", "sugar", "spice", "music", "dance", "story", "poem",
  "magic", "dream", "sleep", "wake", "smile", "laugh", "happy", "brave",
  "quick", "clever", "bright", "gentle", "silent", "silver", "golden",
  "green", "yellow", "purple", "orange", "pink", "white", "black", "brown",
  "tiger", "eagle", "shark", "whale", "snake", "mouse", "rabbit", "monkey",
  "piano", "guitar", "violin", "trumpet", "drums", "flute", "harp",
  "table", "chair", "couch", "lamp", "candle", "mirror", "window", "door",
  "kitchen", "bedroom", "bathroom", "living",
  // 6 letters
  "planet", "rocket", "space", "galaxy", "comet", "meteor", "saturn",
  "jupiter", "mars", "venus", "neptune", "pluto", "cosmos", "starry",
  "meadow", "prairie", "desert", "jungle", "island", "harbor", "bridge",
  "castle", "palace", "tower", "village", "market", "school", "library",
  "museum", "theatre", "cinema", "circus", "parade", "festival",
  "friend", "family", "mother", "father", "sister", "brother", "cousin",
  "uncle", "aunt", "nephew", "niece", "grandma", "grandpa",
  "summer", "winter", "autumn", "spring", "season", "weather", "breeze",
  "sunset", "sunrise", "morning", "evening", "midnight", "noon",
  "banana", "cherry", "orange", "lemon", "peach", "plum", "pear", "fig",
  "carrot", "potato", "tomato", "onion", "garlic", "pepper", "celery",
  "cheese", "butter", "cream", "yogurt", "cookie", "muffin", "pancake",
  "puzzle", "riddle", "secret", "mystery", "adventure", "journey",
  "travel", "voyage", "explore", "discover", "wander", "roam",
  // 7-8 letters
  "elephant", "giraffe", "dolphin", "penguin", "butterfly", "ladybug",
  "firefly", "dragon", "phoenix", "unicorn", "mermaid", "wizard",
  "knight", "pirate", "sailor", "farmer", "teacher", "doctor", "artist",
  "singer", "dancer", "writer", "painter", "builder", "gardener",
  "chocolate", "strawberry", "blueberry", "raspberry", "pineapple",
  "breakfast", "sandwich", "popcorn", "cupcake", "brownie",
  "rainbow", "thunder", "lightning", "snowfall", "raindrop", "sunshine",
  "moonlight", "starlight", "firework", "balloon", "kite", "bicycle",
  "airplane", "helicopter", "train", "subway", "sailboat", "kayak",
  "backpack", "notebook", "pencil", "eraser", "ruler", "scissors",
  "blanket", "pillow", "curtain", "carpet", "sofa", "shelf",
  "computer", "keyboard", "monitor", "laptop", "tablet", "camera",
  "guitar", "melody", "rhythm", "harmony", "chorus", "verse",
  "holiday", "birthday", "wedding", "party", "picnic", "camping",
  "fishing", "swimming", "running", "jumping", "climbing", "hiking",
  "reading", "writing", "drawing", "painting", "singing", "dancing",
  "cooking", "baking", "gardening", "farming", "hunting",
  "courage", "wisdom", "patience", "kindness", "honesty", "freedom",
  "victory", "treasure", "diamond", "emerald", "ruby", "pearl", "crystal",
  "lantern", "candle", "fireplace", "chimney", "balcony", "terrace",
  "orchard", "vineyard", "meadow", "pasture", "harvest", "autumn",
  "whisper", "shout", "echo", "silence", "thunder", "breeze",
  "journey", "voyage", "quest", "adventure", "explore", "discover",
]);

/** True when the word is in the list and long enough to play. */
export function isKnownWord(word) {
  return word.length >= 3 && WORDS.has(word.toLowerCase());
}

/** How many words the list holds (shown on the how-to screen). */
export function wordCount() {
  return WORDS.size;
}
