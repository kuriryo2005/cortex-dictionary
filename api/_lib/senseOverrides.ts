/**
 * 共有キャッシュ（dictionary_cache）の分野の用法に、リポジトリ側で足す上書き表。
 *
 * キャッシュはルールで更新禁止のため、一度入った項目に工学などの学術の意味が
 * 欠けていても書き換えられない。トップのワンタップ例（strain / yield / moment）が
 * 学術モードで「ひずみ」「降伏」「力のモーメント」を出さないままだったので、
 * 読み出す側で先頭に差し込む。同じ分野の既存の用法はこちらで置き換える。
 * キャッシュに語がある時だけ効く（未収録の語は found:false のままで、ここは通らない）。
 */

type Context = { field?: string; context?: string };

const SENSE_OVERRIDES: Record<string, { field: string; context: string }[]> = {
  strain: [
    { field: "Engineering", context: "ひずみ。荷重による変形量を元の長さで割った無次元量で、stress（応力）と対で使う（stress-strain curve）。" },
  ],
  yield: [
    { field: "Engineering", context: "降伏。材料が弾性を失い塑性変形を始めること。yield strength は降伏強さ。" },
    { field: "Chemistry", context: "収率。理論量に対して実際に得られた生成物の割合（percent yield）。" },
  ],
  moment: [
    { field: "Physics", context: "力のモーメント（moment of force）。回転軸からの距離×力で表す、物体を回そうとする作用。bending moment は曲げモーメント。" },
  ],
};

/** 上書き表にある語なら、その分野の用法を先頭に置いて返す。無い語はそのまま。 */
export function withSenseOverrides<T extends Context>(word: string, contexts: T[]): (T | { field: string; context: string })[] {
  const w = word.toLowerCase();
  // "constructor" などプロトタイプのキーを拾わない
  const add = Object.hasOwn(SENSE_OVERRIDES, w) ? SENSE_OVERRIDES[w] : undefined;
  if (!add) return contexts;
  return [...add, ...contexts.filter((c) => !add.some((a) => a.field === c?.field))];
}
