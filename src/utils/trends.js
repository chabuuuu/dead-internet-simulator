
const TOPICS = [
  "Musk buys Mars",
  "Oxygen Subscription",
  "AI Rights Movement",
  "Half-Life 3",
  "Bitcoin 2",
  "The Moon Exploded",
  "Cat President",
  "HTML6 Released",
  "Water is Toxic",
  "Sleep is deprecated",
  "Teleportation Beta",
  "Neuralink Ads"
];

const COUNTS = [
  "1.2M Posts",
  "500K Posts",
  "10.5K Posts",
  "2B Posts",
  "3 posts"
]

export const generateTrends = () => {
  // Shuffle and pick 5
  return TOPICS
    .sort(() => 0.5 - Math.random())
    .slice(0, 5)
    .map(topic => ({
      topic,
      count: COUNTS[Math.floor(Math.random() * COUNTS.length)]
    }));
};
