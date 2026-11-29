/**
 * 右クリック「Cortex で分野の意味を見る」→ 本番の GET /api/lookup（収録済みの語だけ・AI は呼ばない）
 * → ページに吹き出しを出す。fetch は service worker から行うので host_permissions で CORS は要らない。
 */

import { SITE, toWord, toBubble } from "./bubble.js";

const MENU_ID = "cortex-lookup";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({ id: MENU_ID, title: "Cortex で分野の意味を見る", contexts: ["selection"] });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;
  const word = toWord(info.selectionText);
  let data = null;
  if (word) {
    try {
      const res = await fetch(`${SITE}/api/lookup?w=${encodeURIComponent(word)}&m=aca`);
      // 503（混雑・枠切れ）は「わからない」なので未収録と同じく検索リンクに倒す
      if (res.ok) data = await res.json();
    } catch {
      // 通信エラーも検索リンクに倒す
    }
  }
  const bubble = toBubble(word ?? String(info.selectionText ?? "").trim().slice(0, 64), data);
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [info.frameId ?? 0] },
      func: showBubble,
      args: [bubble],
    });
  } catch {
    // PDF ビューアや chrome:// には差し込めないので、新しいタブで開く
    chrome.tabs.create({ url: bubble.href });
  }
});

/** ページ側で実行される。外の変数は使えない。中身は textContent で入れる（innerHTML にしない）。 */
function showBubble(b) {
  const ID = "cortex-ext-bubble";
  document.getElementById(ID)?.remove();

  const sel = window.getSelection();
  const rect = sel && sel.rangeCount > 0 ? sel.getRangeAt(0).getBoundingClientRect() : null;

  const host = document.createElement("div");
  host.id = ID;
  const root = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = `
    .box { position: fixed; z-index: 2147483647; width: 320px; max-width: calc(100vw - 16px);
      background: #1A1C1E; color: #E6E6E6; border-radius: 10px; padding: 12px 14px;
      box-shadow: 0 6px 24px rgba(0,0,0,.35); font: 13px/1.55 system-ui, sans-serif; text-align: left; }
    .w { font-weight: 700; font-size: 15px; margin: 0 0 4px; }
    .m { margin: 0 0 8px; color: #C8C8C8; }
    .f { font-weight: 600; color: #8AB4F8; }
    ul { margin: 0 0 10px; padding: 0 0 0 16px; }
    li { margin: 0 0 4px; }
    a { color: #8AB4F8; font-weight: 600; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .x { position: absolute; top: 6px; right: 8px; background: none; border: 0; color: #999; font-size: 16px; cursor: pointer; }
  `;
  const box = document.createElement("div");
  box.className = "box";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", `Cortex: ${b.word}`);

  const close = document.createElement("button");
  close.className = "x";
  close.textContent = "×";
  close.setAttribute("aria-label", "閉じる");
  box.append(close);

  const w = document.createElement("p");
  w.className = "w";
  w.textContent = b.word;
  box.append(w);

  if (b.meaning) {
    const m = document.createElement("p");
    m.className = "m";
    m.textContent = b.meaning;
    box.append(m);
  }
  if (b.items.length > 0) {
    const ul = document.createElement("ul");
    for (const it of b.items) {
      const li = document.createElement("li");
      const f = document.createElement("span");
      f.className = "f";
      f.textContent = `${it.field}: `;
      li.append(f, it.context);
      ul.append(li);
    }
    box.append(ul);
  }

  const a = document.createElement("a");
  a.href = b.href;
  a.target = "_blank";
  a.rel = "noopener";
  a.textContent = `${b.label} →`;
  box.append(a);

  // 選択範囲の下に出す。下に入らなければ上に
  const top = rect ? (rect.bottom + 220 < window.innerHeight ? rect.bottom + 8 : Math.max(8, rect.top - 228)) : 16;
  const left = rect ? Math.min(Math.max(8, rect.left), window.innerWidth - 336) : 16;
  box.style.top = `${top}px`;
  box.style.left = `${Math.max(8, left)}px`;

  root.append(style, box);
  document.documentElement.append(host);

  const dismiss = () => {
    host.remove();
    document.removeEventListener("mousedown", onDown, true);
    document.removeEventListener("keydown", onKey, true);
  };
  const onDown = (e) => { if (!e.composedPath().includes(host)) dismiss(); };
  const onKey = (e) => { if (e.key === "Escape") dismiss(); };
  close.addEventListener("click", dismiss);
  document.addEventListener("mousedown", onDown, true);
  document.addEventListener("keydown", onKey, true);
}
