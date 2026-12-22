// Returns a shuffled copy (Fisher-Yates). The original list stays as it is.
export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// The order in which to show the options of a question, for example [2, 0, 1].
export const shuffledOrder = (options) => shuffle(options.map((_, index) => index));
