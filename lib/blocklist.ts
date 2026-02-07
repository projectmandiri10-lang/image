const BLOCKED_TERMS = [
  "disney",
  "pixar",
  "marvel",
  "dc comics",
  "spider-man",
  "spiderman",
  "batman",
  "superman",
  "frozen",
  "elsa",
  "anna",
  "mickey",
  "minnie",
  "pokemon",
  "pikachu",
  "hello kitty",
  "sanrio",
  "spongebob",
  "peppa pig",
  "paw patrol",
  "sonic",
  "mario",
  "luigi",
  "naruto",
  "one piece",
  "doraemon",
  "barbie",
];

export function findBlockedTerm(text: string): string | null {
  const normalized = text.toLowerCase();
  for (const term of BLOCKED_TERMS) {
    if (normalized.includes(term)) return term;
  }
  return null;
}

