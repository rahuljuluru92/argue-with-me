export type MatchRange = { start: number; end: number };

function normalize(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

function findExact(haystack: string, needle: string): MatchRange | null {
  if (!needle) return null;
  const idx = haystack.indexOf(needle);
  return idx === -1 ? null : { start: idx, end: idx + needle.length };
}

function findCaseInsensitive(
  haystack: string,
  needle: string
): MatchRange | null {
  if (!needle) return null;
  const lowerHaystack = haystack.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const idx = lowerHaystack.indexOf(lowerNeedle);
  return idx === -1 ? null : { start: idx, end: idx + needle.length };
}

function findNormalizedWindow(
  haystack: string,
  needle: string
): MatchRange | null {
  const nNeedle = normalize(needle);
  if (!nNeedle) return null;

  const nWords = nNeedle.split(" ");
  if (nWords.length === 0) return null;

  const lowerHaystack = haystack.toLowerCase();
  const firstWord = nWords[0];
  const lastWord = nWords[nWords.length - 1];

  let searchFrom = 0;
  while (searchFrom < lowerHaystack.length) {
    const startIdx = lowerHaystack.indexOf(firstWord, searchFrom);
    if (startIdx === -1) return null;

    const tail = lowerHaystack.slice(startIdx);
    const lastIdxInTail = tail.indexOf(lastWord);
    if (lastIdxInTail !== -1) {
      const endIdx = startIdx + lastIdxInTail + lastWord.length;
      const windowText = haystack.slice(startIdx, endIdx);
      if (normalize(windowText) === nNeedle) {
        return { start: startIdx, end: endIdx };
      }
    }
    searchFrom = startIdx + 1;
  }
  return null;
}

function findLongestSharedRun(
  haystack: string,
  needle: string
): MatchRange | null {
  const lowerHaystack = haystack.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  if (!lowerNeedle) return null;

  const minRunLength = Math.max(8, Math.floor(lowerNeedle.length * 0.7));

  let bestStart = -1;
  let bestLength = 0;

  for (let n = 0; n < lowerNeedle.length; n++) {
    const maxLen = Math.min(
      lowerNeedle.length - n,
      lowerHaystack.length
    );
    for (let len = maxLen; len >= minRunLength && len > bestLength; len--) {
      const sub = lowerNeedle.slice(n, n + len);
      const hayIdx = lowerHaystack.indexOf(sub);
      if (hayIdx !== -1) {
        bestStart = hayIdx;
        bestLength = len;
        break;
      }
    }
  }

  if (bestStart === -1) return null;
  return { start: bestStart, end: bestStart + bestLength };
}

export function findFallacyRange(
  haystack: string,
  needle: string
): MatchRange | null {
  if (!haystack || !needle) return null;

  return (
    findExact(haystack, needle) ??
    findCaseInsensitive(haystack, needle) ??
    findNormalizedWindow(haystack, needle) ??
    findLongestSharedRun(haystack, needle)
  );
}

export function mergeRanges(ranges: MatchRange[]): MatchRange[] {
  if (ranges.length === 0) return [];
  const sorted = [...ranges].sort((a, b) => a.start - b.start);
  const merged: MatchRange[] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    const cur = sorted[i];
    if (cur.start <= last.end) {
      last.end = Math.max(last.end, cur.end);
    } else {
      merged.push(cur);
    }
  }
  return merged;
}
