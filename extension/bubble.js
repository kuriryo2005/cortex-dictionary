/**
 * 吹き出しに出す中身を決める純粋関数（chrome.* に触らない）。
 * scripts/verify-phase2-3.ts から読んで検査している。
 */

export const SITE = "https://lexi-log-puce.vercel.app";

/** api/_lib/peek.ts の VALID_WORD と同じ。外れる語は API を叩かずに検索リンクだけ出す。 */
const VALID_WORD = /^[a-z][a-z' -]{1,63}$/;

/** 選択文字列を見出し語にする。前後の記号（引用符・句読点）は落とす。 */
export function toWord(text) {
  const w = String(text ?? "")
    .trim()
    .toLowerCase()
    .replace(/^[^a-z]+|[^a-z]+$/g, "");
  return VALID_WORD.test(w) ? w : null;
}

/**
 * GET /api/lookup?m=aca の応答から吹き出しを組む。
 * 収録済みなら分野別の意味を最大3件と単語ページへのリンク、未収録ならアプリで調べるリンクだけ。
 */
export function toBubble(word, data) {
  const utm = "utm_source=extension";
  if (!data?.found) {
    return { word, meaning: "", items: [], href: `${SITE}/?w=${encodeURIComponent(word)}&${utm}`, label: "Cortex で調べる" };
  }
  return {
    word,
    meaning: String(data.meaning ?? ""),
    items: (data.specializedContexts ?? [])
      .slice(0, 3)
      .map((c) => ({ field: String(c.field ?? ""), context: String(c.context ?? "") })),
    href: `${SITE}/w/${encodeURIComponent(word)}?${utm}`,
    label: "Cortex で開く",
  };
}
