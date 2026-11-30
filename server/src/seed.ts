import Database from "better-sqlite3";

const PROFILES = [
  { name: "Aisha Johnson", age: 22, photo_url: "https://i.pravatar.cc/600?img=1",  bio: "Pre-med at Howard, obsessed with hiking and jazz vinyl.", location: "Washington D.C.", interests: ["hiking","jazz","medicine","cooking","photography"], liked: 1 },
  { name: "Marcus Rivera", age: 24, photo_url: "https://i.pravatar.cc/600?img=3",  bio: "CS grad student building open-source tools. Coffee snob.", location: "Austin, TX", interests: ["open-source","coffee","cycling","chess","music"], liked: 1 },
  { name: "Priya Nair",    age: 21, photo_url: "https://i.pravatar.cc/600?img=5",  bio: "Design student at RISD. I sketch everything I see.", location: "Providence, RI", interests: ["design","sketching","films","yoga","travel"], liked: 0 },
  { name: "Jordan Lee",    age: 23, photo_url: "https://i.pravatar.cc/600?img=7",  bio: "Environmental science major. Weekend rock climber.", location: "Boulder, CO", interests: ["climbing","sustainability","camping","photography","cooking"], liked: 0 },
  { name: "Sofia Reyes",   age: 20, photo_url: "https://i.pravatar.cc/600?img=9",  bio: "Journalism sophomore. Always chasing the next story.", location: "New York, NY", interests: ["writing","politics","running","podcasts","coffee"], liked: 1 },
  { name: "Ethan Park",    age: 25, photo_url: "https://i.pravatar.cc/600?img=11", bio: "Startup founder, ex-Google intern. Ping pong champion.", location: "San Francisco, CA", interests: ["startups","ping-pong","travel","cooking","chess"], liked: 0 },
  { name: "Zoe Williams",  age: 22, photo_url: "https://i.pravatar.cc/600?img=13", bio: "Marine biology PhD candidate. Scuba diver on weekends.", location: "Miami, FL", interests: ["scuba","marine-life","surfing","yoga","reading"], liked: 1 },
  { name: "Caleb Torres",  age: 23, photo_url: "https://i.pravatar.cc/600?img=15", bio: "Music production major. Makes beats, loves tacos.", location: "Los Angeles, CA", interests: ["music","production","tacos","basketball","travel"], liked: 0 },
  { name: "Mia Chen",      age: 21, photo_url: "https://i.pravatar.cc/600?img=17", bio: "Finance intern at Goldman. Runs half-marathons for fun.", location: "Chicago, IL", interests: ["finance","running","cooking","travel","reading"], liked: 1 },
  { name: "Noah Davis",    age: 26, photo_url: "https://i.pravatar.cc/600?img=19", bio: "Architecture grad. Sketches cities, drinks espresso.", location: "Seattle, WA", interests: ["architecture","espresso","cycling","photography","jazz"], liked: 0 },
  { name: "Layla Hassan",  age: 22, photo_url: "https://i.pravatar.cc/600?img=21", bio: "Political science at Georgetown. Debate team captain.", location: "Washington D.C.", interests: ["politics","debate","reading","hiking","cooking"], liked: 1 },
  { name: "Ryan Kim",      age: 24, photo_url: "https://i.pravatar.cc/600?img=23", bio: "Software engineer at a fintech startup. Gym rat.", location: "Boston, MA", interests: ["fitness","coding","finance","gaming","travel"], liked: 0 },
  { name: "Amara Osei",    age: 20, photo_url: "https://i.pravatar.cc/600?img=25", bio: "Art history major with a passion for street photography.", location: "Atlanta, GA", interests: ["photography","art","travel","music","coffee"], liked: 1 },
  { name: "Tyler Brooks",  age: 23, photo_url: "https://i.pravatar.cc/600?img=27", bio: "Mechanical engineering senior. Builds custom keyboards.", location: "Ann Arbor, MI", interests: ["engineering","keyboards","gaming","cycling","cooking"], liked: 0 },
  { name: "Isabelle Dumont", age: 22, photo_url: "https://i.pravatar.cc/600?img=29", bio: "French exchange student studying economics. Loves wine.", location: "New York, NY", interests: ["economics","wine","travel","cooking","tennis"], liked: 1 },
  { name: "Darius Webb",   age: 25, photo_url: "https://i.pravatar.cc/600?img=31", bio: "Law student at Yale. Plays chess competitively.", location: "New Haven, CT", interests: ["law","chess","reading","running","jazz"], liked: 0 },
  { name: "Chloe Martinez", age: 21, photo_url: "https://i.pravatar.cc/600?img=33", bio: "Nursing student. Volunteers at animal shelters on weekends.", location: "Phoenix, AZ", interests: ["nursing","animals","yoga","hiking","cooking"], liked: 1 },
  { name: "Finn O'Brien",  age: 24, photo_url: "https://i.pravatar.cc/600?img=35", bio: "PhD in astrophysics. Stargazing is my cardio.", location: "Tucson, AZ", interests: ["astronomy","hiking","reading","coffee","chess"], liked: 0 },
  { name: "Nadia Petrov",  age: 22, photo_url: "https://i.pravatar.cc/600?img=37", bio: "Ballet dancer turned data scientist. Loves Dostoevsky.", location: "San Francisco, CA", interests: ["dance","data-science","reading","travel","cooking"], liked: 1 },
  { name: "Jaylen Scott",  age: 23, photo_url: "https://i.pravatar.cc/600?img=39", bio: "Sports management major. Huge NBA fan, plays pickup ball.", location: "Charlotte, NC", interests: ["basketball","sports","travel","music","cooking"], liked: 0 },
  { name: "Emma Walsh",    age: 20, photo_url: "https://i.pravatar.cc/600?img=41", bio: "Creative writing sophomore. Publishes a tiny zine.", location: "Portland, OR", interests: ["writing","zines","coffee","cycling","music"], liked: 0 },
  { name: "Kai Nakamura",  age: 25, photo_url: "https://i.pravatar.cc/600?img=43", bio: "UX designer at a health-tech startup. Surfs at dawn.", location: "San Diego, CA", interests: ["design","surfing","yoga","travel","photography"], liked: 0 },
  { name: "Brianna Foster", age: 22, photo_url: "https://i.pravatar.cc/600?img=45", bio: "Biochem major. Bakes sourdough and watches true crime.", location: "Nashville, TN", interests: ["biochemistry","baking","true-crime","running","travel"], liked: 0 },
  { name: "Omar Khalil",   age: 26, photo_url: "https://i.pravatar.cc/600?img=47", bio: "Civil engineer. Restores vintage motorcycles on weekends.", location: "Detroit, MI", interests: ["engineering","motorcycles","travel","cooking","music"], liked: 0 },
  { name: "Valentina Cruz", age: 21, photo_url: "https://i.pravatar.cc/600?img=49", bio: "International relations major. Speaks four languages.", location: "Miami, FL", interests: ["languages","travel","politics","dance","cooking"], liked: 0 },
  { name: "Miles Thompson", age: 24, photo_url: "https://i.pravatar.cc/600?img=51", bio: "Graphic novelist and barista. Draws on every receipt.", location: "Brooklyn, NY", interests: ["illustration","comics","coffee","music","cycling"], liked: 0 },
  { name: "Serena Patel",  age: 22, photo_url: "https://i.pravatar.cc/600?img=53", bio: "Public health grad student. Runs a mental health blog.", location: "Baltimore, MD", interests: ["public-health","writing","yoga","cooking","travel"], liked: 0 },
  { name: "Luca Ferretti", age: 23, photo_url: "https://i.pravatar.cc/600?img=55", bio: "Italian exchange student, studying film. Pasta evangelist.", location: "Los Angeles, CA", interests: ["film","cooking","photography","travel","music"], liked: 0 },
  { name: "Destiny Moore", age: 20, photo_url: "https://i.pravatar.cc/600?img=57", bio: "Education major. Tutors kids and coaches youth soccer.", location: "Columbus, OH", interests: ["education","soccer","reading","cooking","travel"], liked: 0 },
  { name: "Adrian Flores", age: 25, photo_url: "https://i.pravatar.cc/600?img=59", bio: "Cybersecurity analyst. CTF competitor, amateur chef.", location: "Austin, TX", interests: ["cybersecurity","cooking","gaming","chess","travel"], liked: 0 },
  { name: "Hana Suzuki",   age: 21, photo_url: "https://i.pravatar.cc/600?img=61", bio: "Psychology major. Obsessed with ceramics and matcha.", location: "Seattle, WA", interests: ["psychology","ceramics","matcha","yoga","reading"], liked: 0 },
  { name: "Devin Grant",   age: 24, photo_url: "https://i.pravatar.cc/600?img=63", bio: "Econ PhD student. Plays guitar in a jazz trio on Fridays.", location: "Cambridge, MA", interests: ["economics","guitar","jazz","cycling","cooking"], liked: 0 },
];

export function seedProfiles(db: Database.Database): void {
  const count = (db.prepare("SELECT COUNT(*) as c FROM profiles").get() as { c: number }).c;
  if (count > 0) return;

  const insert = db.prepare(
    `INSERT INTO profiles (name, age, photo_url, bio, location, interests, has_liked_current_user)
     VALUES (@name, @age, @photo_url, @bio, @location, @interests, @liked)`
  );

  const insertMany = db.transaction(() => {
    for (const p of PROFILES) {
      insert.run({ ...p, interests: JSON.stringify(p.interests) });
    }
  });

  insertMany();
}
