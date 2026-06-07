/**
 * Converts text into Title Case.
 * - Case-insensitive
 * - Preserves punctuation/spacing
 * - Handles words with apostrophes (e.g. "I'm")
 */
function titleCase(input: string): string {
  if (input.length === 0) {
    return "";
  }

  return input.replace(/\p{L}[\p{L}\p{M}'’]*/gu, (word: string): string => {
    const [first = "", ...rest] = Array.from(word);
    return first.toLocaleUpperCase() + rest.join("").toLocaleLowerCase();
  });
}

// Quick sanity checks
console.log(titleCase("I'm a little tea pot")); // I'm A Little Tea Pot
console.log(titleCase("sHoRt AnD sToUt")); // Short And Stout
console.log(titleCase("SHORT AND STOUT")); // Short And Stout
