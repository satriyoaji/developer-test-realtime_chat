package main

import (
	"fmt"
	"sort"
	"strings"
	"unicode"
)

type WordCount struct {
	Word  string
	Count int
}

func countWordFrequency(text string) []WordCount {
	freq := make(map[string]int)

	// Process the text in a single pass
	var currentWord strings.Builder
	currentWord.Grow(16)

	for _, r := range text {
		if unicode.IsLetter(r) {
			currentWord.WriteRune(unicode.ToLower(r))
		} else if currentWord.Len() > 0 {
			// When we hit a non-letter character, finalize the current word
			word := currentWord.String()
			freq[word]++
			currentWord.Reset()
		}
	}

	// Add the last word if the text doesn't end with punctuation
	if currentWord.Len() > 0 {
		word := currentWord.String()
		freq[word]++
	}

	result := make([]WordCount, 0, len(freq))
	for word, count := range freq {
		result = append(result, WordCount{Word: word, Count: count})
	}

	// Deterministic output order:
	// 1) smaller frequency first, 2) alphabetical for ties.
	sort.Slice(result, func(i, j int) bool {
		if result[i].Count == result[j].Count {
			return result[i].Word < result[j].Word
		}
		return result[i].Count < result[j].Count
	})

	return result
}

func main() {
	text := "Four, One two two three Three three four  four   four"
	freq := countWordFrequency(text)

	for _, item := range freq {
		fmt.Printf("%s => %d\n", item.Word, item.Count)
	}
}
