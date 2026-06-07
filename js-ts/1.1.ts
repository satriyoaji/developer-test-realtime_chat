type WordCount = readonly [word: string, count: number];

function isAsciiLetter(charCode: number): boolean {
  return (
    (charCode >= 65 && charCode <= 90) ||
    (charCode >= 97 && charCode <= 122)
  );
}

function countWordFrequency(input: string): WordCount[] {
  const frequency = new Map<string, number>();
  let start = -1;

  for (let i = 0; i <= input.length; i += 1) {
    const charCode = i < input.length ? input.charCodeAt(i) : 0;
    const isLetter = i < input.length && isAsciiLetter(charCode);

    if (isLetter && start === -1) {
      start = i;
      continue;
    }

    if (!isLetter && start !== -1) {
      const word = input.slice(start, i).toLowerCase();
      frequency.set(word, (frequency.get(word) ?? 0) + 1);
      start = -1;
    }
  }

  return [...frequency.entries()].sort(
    (a, b) => a[1] - b[1] || a[0].localeCompare(b[0]),
  );
}

const result = countWordFrequency(
  "Four One two two three Three three four  four   four",
);
console.log(result.map(([word, count]) => `${word} => ${count}`).join("\n"));
