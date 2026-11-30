export type Profile = {
  id: number;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  location: string;
  interests: string[];
};

export type MatchEntry = Profile & { matchedAt: string };

export type Tab = "home" | "discover";
