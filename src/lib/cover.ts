// A fixed colour wash for each place name, so a trip looks the same everywhere.
// Written out in full so Tailwind finds the class names.
const COVERS = [
  "from-violet-500 via-purple-600 to-indigo-800",
  "from-fuchsia-500 via-purple-600 to-violet-800",
  "from-pink-500 via-fuchsia-600 to-purple-800",
  "from-sky-500 via-indigo-600 to-violet-800",
  "from-orange-400 via-pink-600 to-purple-800",
  "from-cyan-500 via-blue-600 to-purple-800",
];

export function cover(name: string) {
  let sum = 0;
  for (const char of name.trim().toLowerCase()) sum += char.codePointAt(0)!;
  return `bg-gradient-to-br ${COVERS[sum % COVERS.length]}`;
}
