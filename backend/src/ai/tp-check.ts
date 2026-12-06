const normalizePriority = (value: unknown): 'low' | 'medium' | 'high' => {
  if (typeof value !== 'string') return 'medium';

  const priority = value.trim().toLowerCase();
  return priority === 'low' || priority === 'high' || priority === 'medium'
    ? priority
    : 'medium';
};

const parseAiPriority = (
  response: unknown,
): { priority: 'low' | 'medium' | 'high'; reason: string } => {
  const content = (
    response as {
      choices?: Array<{ message?: { content?: unknown } }>;
    } | null
  )?.choices?.[0]?.message?.content;

  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('Respons AI kosong');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Respons AI tidak valid');
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Respons AI tidak valid');
  }

  const result = parsed as { priority?: unknown; reason?: unknown };
  return {
    priority: normalizePriority(result.priority),
    reason:
      typeof result.reason === 'string' && result.reason.trim()
        ? result.reason
        : 'Tidak ada alasan',
  };
};

console.log(normalizePriority('high'));
console.log(normalizePriority(' High '));
console.log(normalizePriority('URGENT!!!'));
console.log(normalizePriority(null));
console.log(normalizePriority(5));

const wrap = (content: string) => ({ choices: [{ message: { content } }] });
console.log(
  parseAiPriority(wrap('{"priority":"high","reason":"Deadline besok."}')),
);
// { priority: 'high', reason: 'Deadline besok.' }
console.log(parseAiPriority(wrap('{"priority":"URGENT","reason":"Penting"}')));
// { priority: 'medium', reason: 'Penting' }
console.log(parseAiPriority(wrap('{"priority":"low"}')));
// { priority: 'low', reason: 'Tidak ada alasan' }
for (const bad of [wrap('Ini bukan JSON'), {}]) {
  try {
    parseAiPriority(bad);
  } catch (e) {
    console.log('ERROR:', (e as Error).message);
  }
}
// ERROR: Respons AI tidak valid
// ERROR: Respons AI kosong
