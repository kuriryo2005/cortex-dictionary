/**
 * 未ログイン時に出すランディングページ。
 *
 * 以前はここが「アプリ名 + 2文 + ログインボタン」だけで、初めて来た人に
 * 何ができるのかも、なぜ他の単語帳アプリでないのかも伝わらなかった。
 * 流入をアカウント登録に変える役割を持つ唯一の画面なので、価値・差別化・
 * 価格・よくある質問までを1枚に収める。
 *
 * デザインは本体と同じく、囲みではなく罫線と余白で区切る。
 */

import React from "react";
import { motion } from "motion/react";
import { LogIn, Check } from "lucide-react";
import { MapPreview } from "./MapPreview";
import { GuestPeek } from "./GuestPeek";
import featuredWords from "../../api/_lib/featuredWords.json";

/** サイトマップに載せている語（E8）の先頭。トップから単語ページへ内部リンクを渡す */
const FEATURED_LINKS = (featuredWords as { w: string }[]).slice(0, 24).map((x) => x.w);

interface Props {
  onLogin: () => void;
}

const FEATURES: { title: string; body: string }[] = [
  {
    // 集客の投稿がこの例で人を呼んでいる。LP を開いて同じ例が出てこないと
    // 「話が違う」と感じて離脱する。約束と中身を揃える。
    title: "専門分野の英語に強い",
    body: "stress を引くと「精神的ストレス」ではなく「(工学) 応力」が先に出ます。significant なら「(統計) 有意な」。学術モードは、その分野で実際に使われる意味を優先して並べます。",
  },
  {
    title: "1回引けば、辞書10冊分",
    body: "意味・品詞と語法・語源・ニュアンス・分野ごとの用法・例文・類義語と対義語・コロケーションまでを、AI が一度に構造化して返します。タブを行き来する必要がありません。",
  },
  {
    title: "語源でつながる語彙マップ",
    body: "覚えた単語は孤立した点ではなく、語源・コロケーション・類義語の3層でつながったネットワークとして描かれます。まだ知らない語は「シルエット」として現れ、次に覚えるべき単語が見えます。",
  },
  {
    // 一括抽出は Pro 限定（api/_lib/plan.ts の extract は無料プランで 0）。
    // 機能一覧に無印で並べると、登録してから使えないと気づくことになる。
    title: "英文を貼るだけで単語帳ができる（Pro）",
    body: "論文や記事をそのまま貼り付けると、あなたがまだ保存していない語だけを抜き出します。読みながら単語を拾う作業がなくなります。Pro プランの機能です。",
  },
  {
    title: "間隔反復で忘れない",
    body: "保存した単語はフラッシュカードに並びます。4段階の手応え評価に応じて次に出る日が決まるので、あやふやな語ほど多く出会えます。",
  },
  {
    title: "データはいつでも持ち出せる",
    body: "JSON・CSV・Anki 形式で全件を書き出せます。ロックインしません。",
  },
];

const FREE_POINTS = [
  "保存は30語まで（削除すれば入れ替え自由）",
  "検索は1日30語まで",
  "フラッシュカード復習",
  "データの書き出し",
];
const PRO_POINTS = [
  "新出単語 1日100語（月1,500語）",
  "保存 無制限（無料は30語まで）",
  "バックアップからの復元",
  "語彙ナレッジマップ 全開放",
  "英文から未知語を一括抽出",
  "発音（TTS）と発音記号",
  "学習統計とダッシュボード",
  "Anki 形式でのエクスポート",
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "無料でどこまで使えますか？",
    a: "検索は1日30語まで、保存は30語までです。保存した単語を削除すれば枠は空くので、入れ替えながら使えます。復習も語源グラフも無料のまま使えます。登録は Google アカウントだけで、支払い情報は一切必要ありません。",
  },
  {
    q: "既存の単語帳から移行できますか？",
    a: "JSON からの復元に対応しています（Pro プランの機能です）。書き出しは無料プランでもいつでもできるので、あなたのデータが取り出せなくなることはありません。",
  },
  {
    q: "解約はすぐできますか？",
    a: "アプリ内からいつでも解約でき、日割りの手続きも不要です。解約後も保存した単語は残り、書き出せます。",
  },
  {
    q: "英検・TOEIC・IELTS の対策にも使えますか？",
    a: "使えます。デッキ（単語帳）を試験別に分けられるので、試験用の語彙と専門分野の語彙を混ぜずに管理できます。",
  },
];

/**
 * 語源ごとのまとめページへの入口。
 *
 * この21ページはサイトマップにしか載っておらず、どこからもリンクされて
 * いなかった。検索エンジンはリンクを辿ってページを見つけるので、孤立した
 * ままでは評価されにくい。訪問者にとっても、ログイン前に中身を確かめられる
 * 唯一の場所なので、ここから入れるようにしておく。
 */
const ROOT_LINKS: { slug: string; label: string }[] = [
  { slug: "vert", label: "vert（向きを変える）" },
  { slug: "ten", label: "ten（保つ）" },
  { slug: "fer", label: "fer（運ぶ）" },
  { slug: "fac", label: "fac（作る）" },
  { slug: "vid", label: "vid（見る）" },
  { slug: "ced", label: "ced（行く・譲る）" },
  { slug: "pon", label: "pon（置く）" },
  { slug: "sist", label: "sist（立つ）" },
  { slug: "plic", label: "plic（折る）" },
  { slug: "ven", label: "ven（来る）" },
  { slug: "port", label: "port（運ぶ）" },
  { slug: "mit", label: "mit（送る）" },
];

/**
 * 掲載実績（実験 F・社会的証明）。事実だけを載せる。
 * PRESSNOW の無料掲載は「公式サイト内での紹介」が条件なので、掲載されたらここに足す。
 */
const MEDIA: { name: string; title: string; url: string; date: string }[] = [
  {
    name: "ぷれりり・プレスリリース",
    title: "論文の英単語を「その分野の意味」で引ける辞書を公開",
    url: "https://www.prerele.com/releases/detail/54408",
    date: "2026年10月31日",
  },
];

const Rule: React.FC = () => <div className="border-t border-[#EDEFF1]" />;

export const LandingPage: React.FC<Props> = ({ onLogin }) => {
  /**
   * 語源ページから `/?w=<単語>` で来た人は、特定の単語を読んでいる途中にいる。
   * ログインすればその単語がすぐ開くことを伝えると、離脱しにくくなる。
   * 表示に使うだけなので、おかしな値は無視する。
   */
  const pendingWord = (() => {
    try {
      const w = new URLSearchParams(window.location.search).get("w")?.trim().toLowerCase() ?? "";
      return /^[a-z][a-z' -]{1,63}$/.test(w) ? w : null;
    } catch {
      return null;
    }
  })();

  const LoginButton: React.FC<{ label?: string }> = ({ label = "Google で無料ではじめる" }) => (
    <button type="button" onClick={onLogin} className="btn-primary">
      <LogIn className="w-4 h-4" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-white text-[#1A1C1E] overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl px-6 py-16 md:py-24">
        {/* 生成が止まっているときだけ出る。登録してから気づくのでは遅い */}

        {/* Hero */}
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-xs font-bold tracking-widest text-[#2A5CFF]">CORTEX DICTIONARY</p>
          {/*
            実験 E3（2026-09-30）: 旧見出しは「英単語を、バラバラに覚えるのをやめる。」。
            集客の投稿は「論文の単語が辞書の意味では読めない」痛みで人を呼んでいるのに、
            見出しは暗記の話をしていて、一番の売り（分野ごとの意味）が2画面下に埋もれていた。
          */}
          <h1 className="mt-4 text-4xl md:text-5xl font-black tracking-tight leading-[1.15]">
            論文の英単語を、
            <br />
            その分野の意味で引く。
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-[#656E77]">
            stress は「ストレス」ではなく「応力」、significant は「重要な」ではなく「有意な」。
            普通の辞書では後ろのほうに埋もれている、分野ごとの意味を AI が先に示します。
            語源・例文・類義語までまとめて出て、覚えた単語は語源のつながりで広がっていきます。
          </p>
          {pendingWord && (
            <p className="mt-6 border-l-2 border-[#2A5CFF] pl-4 text-sm text-[#1A1C1E]">
              ログインすると <strong className="font-black">{pendingWord}</strong> の解説がすぐ開きます。
            </p>
          )}

          {/*
            試し引きはログインボタンより上に置く。375px で入力欄が画面の下端にあり、
            スクロールしないと見えなかった（利用分析 2026-11-29）。
          */}
          <GuestPeek onLogin={onLogin} />

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <LoginButton />
            <span className="text-xs text-[#8A9199]">無料で30語まで保存できます / 登録は Google アカウントだけ</span>
          </div>
          <p className="mt-4 text-xs text-[#8A9199]">
            13,000 語以上を収録
            {MEDIA.length > 0 && (
              <>
                {" ・ "}
                <a href="#media" className="underline">
                  {MEDIA.map((m) => m.name).join("・")} に掲載
                </a>
              </>
            )}
          </p>
        </motion.header>

        {/* 語彙マップの見本。このアプリで一番伝わるものを、登録前に見せる */}
        <section className="mt-16 border-t border-[#EDEFF1] pt-14">
          <h2 className="text-xs font-bold tracking-widest text-[#8A9199]">覚えた単語はこうつながります</h2>
          <div className="mt-6">
            <MapPreview />
          </div>
        </section>

        <div className="mt-20">
          <Rule />
        </div>

        {/* できること */}
        <section className="pt-16">
          <h2 className="text-xs font-bold tracking-widest text-[#8A9199]">できること</h2>
          <div className="mt-8 space-y-10">
            {FEATURES.map((f) => (
              <div key={f.title}>
                <h3 className="text-base font-black">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#656E77]">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-20">
          <Rule />
        </div>

        {/* 料金 */}
        <section className="pt-16">
          <h2 className="text-xs font-bold tracking-widest text-[#8A9199]">料金</h2>
          <div className="mt-8 flex flex-col gap-10 sm:flex-row">
            <div className="flex-1">
              <p className="text-xs font-bold tracking-wide text-[#8A9199]">FREE</p>
              <p className="mt-1 text-3xl font-black">¥0</p>
              <p className="mt-1 text-xs text-[#8A9199]">ずっと無料</p>
              <ul className="mt-5 space-y-2">
                {FREE_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C4C9CE]" />
                    <span className="text-[#656E77]">{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex-1">
              <p className="text-xs font-bold tracking-wide text-[#2A5CFF]">PRO</p>
              <p className="mt-1 text-3xl font-black">
                ¥400
                <span className="text-sm font-bold text-[#8A9199]"> / 月</span>
              </p>
              <p className="mt-1 text-xs text-[#8A9199]">年額 ¥4,800（月払いなら ¥600）</p>
              <p className="mt-1 text-xs font-bold text-[#2A5CFF]">最初の 7 日間は無料。いつでも解約できます。</p>
              <ul className="mt-5 space-y-2">
                {PRO_POINTS.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2A5CFF]" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-8 text-xs leading-relaxed text-[#8A9199]">
            決済は Stripe が処理します。カード情報がこのアプリに保存されることはありません。
            まず無料で試してから、足りなくなったときに切り替えられます。
            Pro は最初の 7 日間は課金されず、その間に解約しても支払いは発生しません。
          </p>
        </section>

        <div className="mt-20">
          <Rule />
        </div>

        {/* よくある質問 */}
        <section className="pt-16">
          <h2 className="text-xs font-bold tracking-widest text-[#8A9199]">よくある質問</h2>
          <div className="mt-8 space-y-8">
            {FAQ.map((item) => (
              <div key={item.q}>
                <h3 className="text-sm font-black">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#656E77]">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-20">
          <Rule />
        </div>

        {/* 語源から探す（ログイン前に中身を確かめられる唯一の入口） */}
        <section className="pt-16">
          <h2 className="text-xs font-bold tracking-widest text-[#8A9199]">語源から探す</h2>
          <p className="mt-4 text-sm leading-relaxed text-[#656E77]">
            語根ごとに単語をまとめたページを用意しています。ログインしなくても読めるので、
            どんな解説が出るのか先に見てみてください。
          </p>
          {/*
            スマホでの指の当たりを確保する。実測すると高さ 20px しかなく、
            目安（44px）の半分以下だった。X からの流入はほとんどスマホなので、
            押しにくいリンクはそのまま離脱になる。py で当たりだけ広げ、
            見た目の行間は変えない。
          */}
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1">
            {ROOT_LINKS.map((r) => (
              <a
                key={r.slug}
                href={`/root/${r.slug}/`}
                className="inline-flex items-center min-h-11 py-2 text-sm font-bold text-[#1A1C1E] underline decoration-[#C4C9CE] underline-offset-4 hover:decoration-[#1A1C1E]"
              >
                {r.label}
              </a>
            ))}
          </div>
          <p className="mt-4">
            <a
              href="/root/"
              className="inline-flex items-center min-h-11 py-2 text-sm font-bold text-[#2A5CFF] hover:text-[#1A3FCC]"
            >
              語源の索引をすべて見る →
            </a>
            <a
              href="/w/"
              className="ml-6 inline-flex items-center min-h-11 py-2 text-sm font-bold text-[#2A5CFF] hover:text-[#1A3FCC]"
            >
              論文で出会う英単語の一覧 →
            </a>
          </p>
          <p className="mt-8 text-sm leading-relaxed text-[#656E77]">論文で意味が変わる英単語</p>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            {FEATURED_LINKS.map((w) => (
              <a
                key={w}
                href={`/w/${encodeURIComponent(w)}`}
                className="inline-flex items-center min-h-11 py-2 text-sm font-bold text-[#1A1C1E] underline decoration-[#C4C9CE] underline-offset-4 hover:decoration-[#1A1C1E]"
              >
                {w}
              </a>
            ))}
          </div>
          <p>
            <a
              href="/w/#featured"
              className="inline-flex items-center min-h-11 py-2 text-sm font-bold text-[#2A5CFF] hover:text-[#1A3FCC]"
            >
              {featuredWords.length} 語をすべて見る →
            </a>
          </p>
        </section>

        <div className="mt-20">
          <Rule />
        </div>

        {/* メディア掲載 */}
        <section id="media" className="pt-16">
          <h2 className="text-xs font-bold tracking-widest text-[#8A9199]">メディア掲載</h2>
          <ul className="mt-6 space-y-4">
            {MEDIA.map((m) => (
              <li key={m.url} className="text-sm leading-relaxed">
                <span className="text-xs text-[#8A9199]">{m.date}　{m.name}</span>
                <br />
                <a href={m.url} target="_blank" rel="noopener" className="font-bold underline">
                  {m.title}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-20">
          <Rule />
        </div>

        {/* 締め */}
        <section className="pt-16">
          <h2 className="text-2xl font-black tracking-tight">まず1語、引いてみてください。</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#656E77]">
            Google アカウントでログインするだけで始められます。保存した単語はあなただけのもので、
            他のユーザーからは見えません。
          </p>
          <div className="mt-8">
            <LoginButton />
          </div>
        </section>

        {/* 規約・特商法へのリンクは法的に必要なので、押せないと困る。ここも当たりを広げる */}
        <footer className="mt-24 flex flex-wrap items-center gap-x-5 border-t border-[#EDEFF1] pt-4 text-xs text-[#8A9199] [&_a]:inline-flex [&_a]:items-center [&_a]:min-h-11 [&_a]:py-2">
          <span>Cortex Dictionary</span>
          <a href="/legal/terms.html" className="hover:text-[#1A1C1E]">
            利用規約
          </a>
          <a href="/legal/privacy.html" className="hover:text-[#1A1C1E]">
            プライバシーポリシー
          </a>
          <a href="/legal/tokushoho.html" className="hover:text-[#1A1C1E]">
            特定商取引法に基づく表記
          </a>
        </footer>
      </div>
    </div>
  );
};
