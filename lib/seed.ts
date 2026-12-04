import type Database from "better-sqlite3";

interface SeedProfileInput {
  id: string;
  name: string;
  age: number;
  bio: string;
  location: string;
  interests: string[];
}

const LIKER_SELECTION_SEED = 20260401;
const FEED_ORDER_SEED = 20260402;
const LIKER_COUNT = 12;

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  const nextRand = mulberry32(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const RAW_PROFILES: readonly SeedProfileInput[] = [
  { id: "p_001", name: "Ananya", age: 22, bio: "Filter coffee evangelist and weekend sketcher. Always hunting for quiet bookstores.", location: "Bengaluru", interests: ["Coffee", "Sketching", "Reading", "Indie music"] },
  { id: "p_002", name: "Rohan", age: 24, bio: "Building side projects by day, losing at badminton by night.", location: "IIT Delhi", interests: ["Badminton", "Coffee", "Podcasts", "Cycling"] },
  { id: "p_003", name: "Meera", age: 21, bio: "Film camera in my tote bag and playlists for every monsoon drive.", location: "Mumbai", interests: ["Film photography", "Late-night drives", "Cinema", "Vinyl records"] },
  { id: "p_004", name: "Kabir", age: 25, bio: "Halfway through cooking every regional noodle dish I can find.", location: "Pune", interests: ["Cooking", "Street food", "Hiking", "Board games"] },
  { id: "p_005", name: "Tara", age: 20, bio: "Psychology major who overanalyzes movie endings over iced matcha.", location: "DU North Campus", interests: ["Cinema", "Reading", "Coffee", "Thrift shopping"] },
  { id: "p_006", name: "Aarav", age: 23, bio: "Early morning runner trying to justify eating two plates of chole bhature.", location: "New Delhi", interests: ["Running", "Street food", "Stand-up comedy", "Travel"] },
  { id: "p_007", name: "Diya", age: 22, bio: "Design student obsessed with typography, rooftops, and old Hindi indie bands.", location: "BITS Pilani", interests: ["Indie music", "Sketching", "Film photography", "Travel"] },
  { id: "p_008", name: "Vihaan", age: 26, bio: "Bouldering regular and amateur sourdough baker with mixed results.", location: "Hyderabad", interests: ["Bouldering", "Cooking", "Coffee", "Hiking"] },
  { id: "p_009", name: "Sanya", age: 19, bio: "Freshman discovering campus cafes and way too many sitcoms.", location: "Ashoka University", interests: ["Cinema", "Board games", "Reading", "Coffee"] },
  { id: "p_010", name: "Dev", age: 24, bio: "Weekend cyclist chasing sunrise views and decent masala chai.", location: "Chandigarh", interests: ["Cycling", "Hiking", "Photography", "Street food"] },
  { id: "p_011", name: "Isha", age: 23, bio: "Collecting thrift jackets and obscure trivia facts nobody asked for.", location: "Kolkata", interests: ["Thrift shopping", "Reading", "Cinema", "Stand-up comedy"] },
  { id: "p_012", name: "Arjun", age: 27, bio: "Product designer who takes board game nights slightly too seriously.", location: "Bengaluru", interests: ["Board games", "Coffee", "Bouldering", "Podcasts"] },
  { id: "p_013", name: "Naina", age: 21, bio: "Architecture student surviving on espresso and lo-fi beats.", location: "NIT Surathkal", interests: ["Sketching", "Coffee", "Indie music", "Cycling"] },
  { id: "p_014", name: "Siddharth", age: 25, bio: "Always up for spontaneous hill trips or debating the best biryani spot.", location: "Hyderabad", interests: ["Travel", "Street food", "Late-night drives", "Running"] },
  { id: "p_015", name: "Rhea", age: 22, bio: "Vinyl collector looking for someone to split fries and swap concert recs.", location: "St. Xavier's Mumbai", interests: ["Vinyl records", "Indie music", "Street food", "Cinema"] },
  { id: "p_016", name: "Karan", age: 24, bio: "Trying to read 30 books this year; currently stuck on chapter four.", location: "Jaipur", interests: ["Reading", "Travel", "Coffee", "Hiking"] },
  { id: "p_017", name: "Zoya", age: 20, bio: "Drama club alum who quotes Wes Anderson movies unprompted.", location: "Symbiosis Pune", interests: ["Cinema", "Stand-up comedy", "Film photography", "Thrift shopping"] },
  { id: "p_018", name: "Nikhil", age: 26, bio: "Weekend trail runner and full-time dog spotter at local parks.", location: "Gurugram", interests: ["Running", "Hiking", "Podcasts", "Cooking"] },
  { id: "p_019", name: "Priya", age: 23, bio: "Making playlists nobody asked for and baking cinnamon rolls on Sundays.", location: "Chennai", interests: ["Cooking", "Indie music", "Coffee", "Reading"] },
  { id: "p_020", name: "Aditya", age: 22, bio: "Systems nerd by weekday, terrible guitarist by weekend.", location: "IIIT Hyderabad", interests: ["Indie music", "Badminton", "Board games", "Coffee"] },
  { id: "p_021", name: "Kavya", age: 21, bio: "Will travel across town for good momos and golden hour photos.", location: "Manipal", interests: ["Street food", "Film photography", "Travel", "Cycling"] },
  { id: "p_022", name: "Manav", age: 28, bio: "Slow mornings, pour-over coffee, and long train journeys with window seats.", location: "Mumbai", interests: ["Coffee", "Travel", "Reading", "Vinyl records"] },
  { id: "p_023", name: "Aditi", age: 24, bio: "Data analyst who unwinds with pottery, comedy gigs, and spicy ramen.", location: "Bengaluru", interests: ["Stand-up comedy", "Cooking", "Bouldering", "Cinema"] },
  { id: "p_024", name: "Pranav", age: 20, bio: "Campus radio host hunting for underrated synth-pop tracks.", location: "VIT Vellore", interests: ["Vinyl records", "Indie music", "Podcasts", "Badminton"] },
  { id: "p_025", name: "Shruti", age: 25, bio: "Part-time hiker, full-time enthusiast of rooftop sunsets and cold brew.", location: "Pune", interests: ["Hiking", "Coffee", "Travel", "Film photography"] },
  { id: "p_026", name: "Yash", age: 23, bio: "Learning to cook beyond maggi and aggressively recommending sci-fi novels.", location: "IIT Bombay", interests: ["Reading", "Cooking", "Running", "Board games"] },
  { id: "p_027", name: "Mira", age: 18, bio: "First-year lit student doodling in margins and exploring flea markets.", location: "Jadavpur University", interests: ["Sketching", "Reading", "Thrift shopping", "Indie music"] },
  { id: "p_028", name: "Varun", age: 27, bio: "Former quizzer who loves late-night highway drives and classic rock.", location: "Noida", interests: ["Late-night drives", "Podcasts", "Stand-up comedy", "Street food"] },
  { id: "p_029", name: "Tanvi", age: 22, bio: "Badminton partner wanted—bonus points if you know good filter kaapi spots.", location: "Bengaluru", interests: ["Badminton", "Coffee", "Running", "Travel"] },
  { id: "p_030", name: "Harsh", age: 24, bio: "Shooting 35mm rolls and pretending I know how to color grade.", location: "Ahmedabad", interests: ["Film photography", "Cinema", "Cycling", "Coffee"] },
  { id: "p_031", name: "Ritika", age: 23, bio: "Bookshop browser, museum wanderer, and fierce Catan negotiator.", location: "New Delhi", interests: ["Board games", "Reading", "Thrift shopping", "Travel"] },
  { id: "p_032", name: "Sameer", age: 26, bio: "Climbing plastic rocks on Tuesdays and real hills whenever leave gets approved.", location: "Mumbai", interests: ["Bouldering", "Hiking", "Cooking", "Indie music"] },
  { id: "p_033", name: "Neha", age: 21, bio: "Chasing monsoon clouds, street chaat, and live acoustic sets.", location: "Christ University", interests: ["Street food", "Indie music", "Travel", "Sketching"] },
  { id: "p_034", name: "Kunal", age: 25, bio: "Podcast addict who makes decent cold coffee and questionable puns.", location: "Indore", interests: ["Podcasts", "Stand-up comedy", "Coffee", "Late-night drives"] },
  { id: "p_035", name: "Aisha", age: 24, bio: "Architect on weekdays, amateur chef experimenting with Thai curries on weekends.", location: "Kochi", interests: ["Cooking", "Travel", "Film photography", "Cinema"] },
  { id: "p_036", name: "Rishabh", age: 22, bio: "Night owl cycling around empty streets and collecting retro video game soundtracks.", location: "IIIT Bhopal", interests: ["Cycling", "Vinyl records", "Board games", "Late-night drives"] },
  { id: "p_037", name: "Simran", age: 20, bio: "Always down for open-mic comedy, iced lattes, and spontaneous road trips.", location: "Panjab University", interests: ["Stand-up comedy", "Coffee", "Late-night drives", "Travel"] },
  { id: "p_038", name: "Omkar", age: 27, bio: "Marathon training slowly so I never have to give up weekend dosa runs.", location: "Pune", interests: ["Running", "Street food", "Hiking", "Podcasts"] },
  { id: "p_039", name: "Pooja", age: 23, bio: "Graphic novelist in the making; will happily trade book recs for tea spots.", location: "Jaipur", interests: ["Sketching", "Reading", "Cinema", "Thrift shopping"] },
  { id: "p_040", name: "Dhruv", age: 25, bio: "Bouldering beginner, film buff, and devoted defender of pineapple on pizza.", location: "Bengaluru", interests: ["Bouldering", "Cinema", "Cooking", "Badminton"] },
];

function buildSeedPayload() {
  const shuffledForFeed = deterministicShuffle(RAW_PROFILES, FEED_ORDER_SEED);
  const feedOrderById = new Map<string, number>();
  shuffledForFeed.forEach((profile, index) => {
    feedOrderById.set(profile.id, index);
  });

  const likerIds = deterministicShuffle(
    RAW_PROFILES.map((p) => p.id),
    LIKER_SELECTION_SEED
  ).slice(0, LIKER_COUNT);

  const profiles = RAW_PROFILES.map((profile) => ({
    ...profile,
    photoUrl: `https://picsum.photos/seed/${profile.id}/600/800`,
    feedOrder: feedOrderById.get(profile.id) ?? 0,
  }));

  return { profiles, likerIds };
}

function insertSeedData(db: Database.Database): void {
  const { profiles, likerIds } = buildSeedPayload();

  const insertProfile = db.prepare(`
    INSERT INTO profiles (id, name, age, photo_url, bio, location, interests, feed_order)
    VALUES (@id, @name, @age, @photoUrl, @bio, @location, @interests, @feedOrder)
  `);

  const insertIncomingLike = db.prepare(`
    INSERT INTO incoming_likes (from_profile_id)
    VALUES (?)
  `);

  for (const profile of profiles) {
    insertProfile.run({
      id: profile.id,
      name: profile.name,
      age: profile.age,
      photoUrl: profile.photoUrl,
      bio: profile.bio,
      location: profile.location,
      interests: JSON.stringify(profile.interests),
      feedOrder: profile.feedOrder,
    });
  }

  for (const likerId of likerIds) {
    insertIncomingLike.run(likerId);
  }
}

export function seedIfEmpty(db: Database.Database): void {
  const run = db.transaction(() => {
    const row = db
      .prepare("SELECT COUNT(*) AS count FROM profiles")
      .get() as { count: number };

    if (row.count > 0) {
      return;
    }

    insertSeedData(db);
  });

  run();
}

export function resetDemo(db: Database.Database): void {
  const run = db.transaction(() => {
    db.prepare("DELETE FROM matches").run();
    db.prepare("DELETE FROM swipes").run();
    db.prepare("DELETE FROM incoming_likes").run();
    db.prepare("DELETE FROM profiles").run();
    insertSeedData(db);
  });

  run();
}