// Sample data: menus, prices and friends are made up for the demo.
export type MenuItem = { name: string; note: string; price: number; tag?: string };
export type Cafe = {
  id: string; name: string; area: string; lat: number; lng: number;
  friend: string; room: string; line: string; prompt: string; suits: string[]; menu: MenuItem[];
};

const TASTE = "People with your taste";

export const CAFES: Cafe[] = [
  {
    id: "roastery", name: "Roastery Coffee House", area: "Banjara Hills", lat: 17.4234, lng: 78.4316,
    friend: "Asha", room: "Cosy", line: "Garden tables and a long coffee list.",
    prompt: "What made you pick this place today?",
    suits: ["Slow and quiet", "Coffee", "Just me", "Friends"],
    menu: [
      { name: "Cappuccino", note: "Double shot, silky milk", price: 240, tag: "Asha loved this" },
      { name: "Vietnamese iced coffee", note: "Condensed milk, dark roast", price: 290, tag: TASTE },
      { name: "Lemon iced tea", note: "Black tea, fresh lemon", price: 220 },
      { name: "Mushroom bruschetta", note: "Sourdough, garlic, thyme", price: 380, tag: TASTE },
      { name: "Banana walnut cake", note: "Served warm", price: 260 },
      { name: "Tiramisu", note: "Espresso-soaked, cocoa", price: 340 },
    ],
  },
  {
    id: "concu", name: "Conçu", area: "Jubilee Hills", lat: 17.4367, lng: 78.3996,
    friend: "Ravi", room: "Quiet", line: "A calm patisserie for people who start with dessert.",
    prompt: "Who would you bring here next?",
    suits: ["Slow and quiet", "Celebrating", "Something sweet", "Partner", "Tea"],
    menu: [
      { name: "Flat white", note: "Smooth, medium roast", price: 260 },
      { name: "Hazelnut latte", note: "House hazelnut syrup", price: 290, tag: TASTE },
      { name: "Hot chocolate", note: "Dark, thick", price: 310 },
      { name: "Croissant sandwich", note: "Egg, cheese, greens", price: 390 },
      { name: "Tiramisu", note: "Light mascarpone cream", price: 360, tag: "Ravi loved this" },
      { name: "Basque cheesecake", note: "Burnt top, soft centre", price: 380, tag: TASTE },
    ],
  },
  {
    id: "habitat", name: "Habitat Cafe", area: "Banjara Hills", lat: 17.421, lng: 78.4431,
    friend: "Farah", room: "Buzzing", line: "A lively terrace for long, talkative meals.",
    prompt: "What are you hoping this afternoon turns into?",
    suits: ["Chatty", "Exploring", "Celebrating", "A full meal", "Friends", "Family"],
    menu: [
      { name: "Hazelnut frappe", note: "Blended, cream on top", price: 310, tag: "Farah loved this" },
      { name: "Americano", note: "Long and clean", price: 210 },
      { name: "Strawberry cooler", note: "Fresh fruit, mint", price: 280, tag: TASTE },
      { name: "Keema burger", note: "Mutton, soft bun", price: 460, tag: TASTE },
      { name: "Affogato", note: "Espresso over vanilla", price: 290 },
      { name: "Chocolate brownie", note: "Warm, with ice cream", price: 320 },
    ],
  },
];

export const cafeById = (id: string) => CAFES.find((c) => c.id === id) ?? CAFES[0];

export const VIBE = [
  { q: "What's your weekend mood?", photo: "habitat", options: ["Slow and quiet", "Chatty", "Exploring", "Celebrating"] },
  { q: "What do you order first?", photo: "concu", options: ["Coffee", "Tea", "Something sweet", "A full meal"] },
  { q: "Who's usually with you?", photo: "roastery-2", options: ["Just me", "Friends", "Family", "Partner"] },
];

const TYPES: Record<string, [string, string]> = {
  "Slow and quiet": ["Slow Sunday Sipper", "You like a good corner, a warm cup and nowhere to be."],
  Chatty: ["Table Talker", "The food matters, but the conversation is why you stay."],
  Exploring: ["New Menu Hunter", "You'd rather try something new than reorder a favourite."],
  Celebrating: ["Occasion Maker", "Any weekend can be an event if the dessert is right."],
};
export const cafeType = (mood: string) => TYPES[mood] ?? TYPES["Slow and quiet"];

export function rankCafes(vibe: string[]) {
  const score = (c: Cafe) => vibe.filter((v) => c.suits.includes(v)).length;
  return [...CAFES].sort((a, b) => score(b) - score(a));
}

export const MOODS = ["Relaxed", "Curious", "Happy", "Tired", "Inspired", "Social"];
export const RATINGS = ["Not for me", "Good", "Loved it"];
export const ROOMS = ["Quiet", "Cosy", "Buzzing", "Loud"];
export const RETURNS = ["Yes", "If nearby", "No"];

export function metresBetween(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = Math.PI / 180;
  const x = (bLng - aLng) * r * Math.cos(((aLat + bLat) / 2) * r);
  const y = (bLat - aLat) * r;
  return Math.hypot(x, y) * 6371000;
}
