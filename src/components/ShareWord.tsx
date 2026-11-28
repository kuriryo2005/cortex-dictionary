/**
 * 単語の共有ボタン（実験 E11）。
 *
 * 共有先は単語ページ /w/<語>。ページは収録済みの語ならどれでも開け、単語ごとの共有画像
 * （public/og/w/）がある語はプレビューにその画像が出る。流入は utm_source=share で数え、
 * どこから共有されたかを utm_medium で分ける。
 *
 * Instagram には Web から投稿する入口が無いので、共有用の画像（4:5）をその場で作り、
 * スマホでは共有シート（Instagram を選べる）、PC では画像の保存とキャプションのコピーにする。
 */

import React, { useEffect, useState } from "react";
import { renderShareCard } from "../lib/shareCard";

const SITE = "https://lexi-log-puce.vercel.app";

interface Props {
  word: string;
  contexts?: { field: string; context: string }[];
  meaning?: string;
  phonetic?: string;
}

const XIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const ThreadsIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor">
    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
  </svg>
);

const LineIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="currentColor">
    <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
  </svg>
);

export const ShareWord: React.FC<Props> = ({ word, contexts = [], meaning = "", phonetic }) => {
  const [copied, setCopied] = useState(false);
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [making, setMaking] = useState(false);
  const [notice, setNotice] = useState("");
  const w = word.trim().toLowerCase();

  useEffect(() => () => { if (card) URL.revokeObjectURL(card.url); }, [card]);

  if (!w) return null;

  const url = (medium: string) => `${SITE}/w/${encodeURIComponent(w)}?utm_source=share&utm_medium=${medium}`;
  const text = contexts.length
    ? `${word} は論文だと意味が変わる：${contexts
        .slice(0, 2)
        .map((c) => `${c.field}「${c.context.slice(0, 24)}${c.context.length > 24 ? "…" : ""}」`)
        .join(" / ")}`
    : `${word} の意味：${meaning}`;
  const caption = `${word}、論文だと意味が変わる。\n知ってる単語ほど読み違える📄\n\n分野ごとの意味はプロフィールのリンクから「${word}」で検索できます。\n\n#英語論文 #大学院生 #研究室 #英単語 #理系`;
  const fileName = `cortex-${w.replace(/[^a-z0-9-]/g, "-")}.png`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${url("copy")}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // クリップボードが使えない環境ではボタンが反応しないだけにする
    }
  };

  const openInstagram = async () => {
    if (making) return;
    setMaking(true);
    setNotice("");
    try {
      const blob = await renderShareCard({ word, meaning, phonetic, contexts });
      setCard({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setNotice("画像を作れませんでした。もう一度お試しください。");
    } finally {
      setMaking(false);
    }
  };

  const shareImage = async () => {
    if (!card) return;
    const file = new File([card.blob], fileName, { type: "image/png" });
    try {
      await navigator.clipboard.writeText(caption);
    } catch {
      // コピーできなくても共有は続ける
    }
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: caption });
        setNotice("共有先で Instagram を選んでください。キャプションはコピー済みです。");
      } catch {
        // 共有シートを閉じただけのときは何もしない
      }
      return;
    }
    saveImage();
  };

  const saveImage = () => {
    if (!card) return;
    const a = document.createElement("a");
    a.href = card.url;
    a.download = fileName;
    a.click();
    navigator.clipboard?.writeText(caption).catch(() => {});
    setNotice("画像を保存しました。Instagram で投稿するときに選んでください（キャプションはコピー済み）。");
  };

  const btn =
    "inline-flex items-center gap-1.5 min-h-9 px-3 border border-[#DDE1E5] text-xs font-bold text-[#1A1C1E] hover:border-[#1A1C1E]";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#8A9199] mr-1">この単語を共有</span>
        <button
          type="button"
          onClick={openInstagram}
          className="inline-flex items-center gap-1.5 min-h-9 px-3 text-xs font-bold text-white bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-90"
        >
          <InstagramIcon />
          {making ? "画像を作成中…" : "Instagram 用の画像"}
        </button>
        <a
          className={btn}
          target="_blank"
          rel="noopener"
          aria-label="X で共有"
          href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url("x"))}`}
        >
          <XIcon />X
        </a>
        <a
          className={btn}
          target="_blank"
          rel="noopener"
          aria-label="Threads で共有"
          href={`https://www.threads.net/intent/post?text=${encodeURIComponent(`${text} ${url("threads")}`)}`}
        >
          <ThreadsIcon />Threads
        </a>
        <a
          className={btn}
          target="_blank"
          rel="noopener"
          aria-label="LINE で共有"
          href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url("line"))}`}
        >
          <span className="text-[#06C755]"><LineIcon /></span>LINE
        </a>
        <button type="button" className={btn} onClick={copy}>
          {copied ? "コピーしました" : "リンクをコピー"}
        </button>
      </div>

      {card && (
        <div className="border border-[#DDE1E5] p-3 flex flex-col sm:flex-row gap-4 items-start">
          <img src={card.url} alt={`${word} の共有画像`} className="w-full sm:w-56 border border-[#EEE]" />
          <div className="flex flex-col gap-2 text-xs text-[#656E77] leading-relaxed">
            <p>Instagram のフィード・ストーリーズにそのまま使えるサイズ（1080×1350）です。</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={shareImage}
                className="inline-flex items-center gap-1.5 min-h-9 px-3 text-xs font-bold text-white bg-[#1A1C1E] hover:opacity-90"
              >
                <InstagramIcon />共有する
              </button>
              <button type="button" className={btn} onClick={saveImage}>画像を保存</button>
              <button type="button" className={btn} onClick={() => setCard(null)}>閉じる</button>
            </div>
          </div>
        </div>
      )}
      {notice && <p className="text-xs text-[#656E77]">{notice}</p>}
    </div>
  );
};
