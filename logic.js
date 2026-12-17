function gcdRecursive(a, b, stats) {
  stats.calls += 1;
  stats.trace.push(`gcd(${a}, ${b})`);

  if (b === 0) return Math.abs(a);
  return gcdRecursive(b, a % b, stats);
}

function gcdMemoized(a, b, stats, cache = new Map()) {
  stats.calls += 1;
  const key = `${a},${b}`;
  stats.trace.push(`gcd(${a}, ${b})`);

  if (cache.has(key)) return cache.get(key);

  const result = b === 0
    ? Math.abs(a)
    : gcdMemoized(b, a % b, stats, cache);

  cache.set(key, result);
  return result;
}

function reverseRecursive(text, stats) {
  stats.calls += 1;
  stats.trace.push(`reverse("${text}")`);

  if (text.length <= 1) return text;
  return reverseRecursive(text.slice(1), stats) + text[0];
}

function reverseMemoized(text, stats, cache = new Map()) {
  stats.calls += 1;
  stats.trace.push(`reverse("${text}")`);

  if (cache.has(text)) return cache.get(text);

  const result = text.length <= 1
    ? text
    : reverseMemoized(text.slice(1), stats, cache) + text[0];

  cache.set(text, result);
  return result;
}

function runComparison(type, input) {
  const plainStats = { calls: 0, trace: [] };
  const memoStats = { calls: 0, trace: [] };
  let plainResult;
  let memoResult;

  if (type === "gcd") {
    const parts = input.split(",").map(part => Number(part.trim()));
    if (parts.length !== 2 || parts.some(number => !Number.isInteger(number))) {
      throw new Error('Для НОД введи два целых числа через запятую, например "48,18".');
    }

    plainResult = gcdRecursive(parts[0], parts[1], plainStats);
    memoResult = gcdMemoized(parts[0], parts[1], memoStats);
  } else {
    plainResult = reverseRecursive(input, plainStats);
    memoResult = reverseMemoized(input, memoStats);
  }

  return {
    plain: { result: plainResult, calls: plainStats.calls, trace: plainStats.trace },
    memo: { result: memoResult, calls: memoStats.calls, trace: memoStats.trace }
  };
}

function runSelfTests() {
  return [
    gcdRecursive(48, 18, { calls: 0, trace: [] }) === 6,
    gcdRecursive(7, 0, { calls: 0, trace: [] }) === 7,
    reverseRecursive("amina", { calls: 0, trace: [] }) === "anima",
    reverseRecursive("", { calls: 0, trace: [] }) === "",
    runComparison("gcd", "30,12").plain.result === 6
  ];
}
