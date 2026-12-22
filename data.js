// 力の種類あての問題を作る（ブラウザと node の両方で使う）。
// 中身は、千葉県教育委員会「やる気アップ 理科」中学1年 力の働き（解答）・茨城県教育研修センターの学習指導案・大阪府教育委員会の確認プリント（解答）（下の SRC。2026-11-17 に読んだ）で確かめたことだけ。
// 1問は、身のまわりの場面を見て、はたらいた力（重力・弾性の力・摩擦の力・磁力・電気の力）を選ぶ。正解したら2段目「この力のとくちょうは？」を選ぶ。
// 力の大きさの計算（ばねののび・圧力）は扱わない（てこのつりあい teko-tsuriai と重ねない）。
// 選び肢は、ほかの4つから選ぶ（やさしいは2つ、ふつう・むずかしいは3つ）。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回しの並びは最後に足すだけにする（並べ替え・削除をすると過去の日の問題が変わる）。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];
  const NEW_FROM = "2026-11-26"; // この日から今日の5問・上級に出す種類（g_clip・j_ukasu・g_omori）

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    chiba: ["千葉県教育委員会「やる気アップ 理科」中学1年 身近な物理現象（力の働き）（解答つき）", "https://www.pref.chiba.lg.jp/kyouiku/shidou/gakuryoku/yaruki/rika/documents/04r01.pdf"],
    ibk: ["茨城県教育研修センター 中学1年理科「力のはたらき」の学習指導案", "https://www.center.ibk.ed.jp/wysiwyg/file/download/1/3866"],
    osaka: ["大阪府教育委員会「中学1年理科 力と圧力」確認プリント（解答）", "https://www.pref.osaka.lg.jp/documents/25642/tikara_kakunin_kai_01.pdf"],
  };

  // 答えになる5つ（千葉県のプリントの言い方）
  const CLASSES = ["重力", "弾性の力", "摩擦の力", "磁力", "電気の力"];

  // 2段目「この力のとくちょうは？」の3つ
  const GROUPS = {
    hik: { name: "引っぱるだけ", sub: "地球（月面では月）の中心に向かって" },
    ryo: { name: "引き合うことも、反発することもある", sub: "磁石・静電気" },
    sak: { name: "変化に逆らう", sub: "もとにもどろうとする・運動をさまたげる" },
  };
  // 力のもと（「なぜ」に出す）
  const CATS = { chikyu: "地球（月面では月）", hen: "変形した物体", men: "ふれあっている面と面の間", jishaku: "磁石", seiden: "こすり合わせた物体（静電気）" };
  // 答えごとの決まり。2段目・もと・決め手はこの表で決まる（qa/run.mjs が別に持った表でも確かめる）
  const RULE = {
    "重力": { grp: "hik", cat: "chikyu", key: "地球は、その中心に向かって、地球上のすべての物体を引っぱっています。この力が重力です。" },
    "弾性の力": { grp: "sak", cat: "hen", key: "変形した物体がもとにもどろうとする性質を弾性といい、そのときの力を弾性の力といいます。" },
    "摩擦の力": { grp: "sak", cat: "men", key: "物体のふれあっている面と面の間で、物体の運動をさまたげるようにはたらく力が摩擦の力です。" },
    "磁力": { grp: "ryo", cat: "jishaku", key: "磁石は鉄を引きよせます。N極とS極は引き合い、同じ極どうしは反発します。この力が磁力です。" },
    "電気の力": { grp: "ryo", cat: "seiden", key: "物体どうしをこすり合わせると静電気が生じ、たがいに反発したり、引き合ったりします。これが電気の力です。" },
  };

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = ["理科室で", "理科の授業で", "実験ノートで", "家で", "テスト勉強で"];
  // 問いの前につく言い方（どれでも答えは同じ）
  const PRE = ["ある実験。", "理科室で。", "身のまわりで。", "こんな場面。", "観察したこと。"];

  // どれかを当てる問題。ans：答え、sit：言い方。選び肢は、ほかの4つから（やさしいは2つ、ふつう・むずかしいは3つ）
  function which(ans, sit) {
    const near = CLASSES.filter((c) => c !== ans);
    return (R, lv) => {
      const si = ri(R, 0, sit.length - 1), mi = ri(R, 0, MEDIA.length - 1);
      const n = lv === 0 ? 2 : 3, ds = pickN(R, near, n);
      const q = /？$/.test(sit[si]) ? sit[si] : sit[si] + "　はたらいた力は？"; // 「？」で終わる言い方は、どの力を問うかを自分で書いたもの（2026-11-26 から）
      return { type: "act", media: MEDIA[mi], q, opts: shuffle(R, [ans, ...ds]), ans, rev: false, v: `${si}:${mi}` };
    };
  }
  // 1つの種類を作る。grp・cat・key は答えの決まり RULE から。clue は手がかりの文（PRE と組む）
  function K(id, lv, ans, name, src, look, why, clue) {
    const r = RULE[ans];
    return { id, lv, grp: r.grp, cat: r.cat, ans, name, src, look, key: r.key, why, make: which(ans, clue.flatMap((c) => PRE.map((p) => p + c))) };
  }

  const KINDS = [
    // ---- やさしい ----
    K("g_ringo", 0, "重力", "りんごが落ちる", ["chiba"], "地球が引っぱる力です。",
      "地球は、その中心に向かってすべての物体を引っぱっています（千葉県のプリント）。りんごが落ちるのはこの力のためです。",
      ["木の枝からはなれたりんごが、地面へ落ちていった。", "手をはなしたボールが、床へ落ちていった。"]),
    K("d_bane", 0, "弾性の力", "のばしたばねが引きもどす", ["chiba", "osaka"], "のびたばねやゴムが、もとにもどろうとしています。",
      "変形したばねやゴムは、もとにもどろうとします（千葉県のプリント）。手でのばしたばねやゴムひもが手を引きもどすのはこの力です。",
      ["手でのばしたばねが、手を引きもどした。", "手でのばしたゴムひもが、手を引きもどした。"]),
    K("m_hon", 0, "摩擦の力", "すべらせた本が止まる", ["chiba"], "ふれあっている面と面の間の力です。",
      "ふれあっている面と面の間で、運動をさまたげるようにはたらく力です（千葉県のプリント）。すべる本や消しゴムがやがて止まるのは、この力のためです。",
      ["床の上をすべらせた本が、だんだんおそくなって止まった。", "机の上をすべらせた消しゴムが、だんだんおそくなって止まった。"]),
    K("j_clip", 0, "磁力", "磁石がクリップを引きよせる", ["chiba"], "鉄を引きよせる力です。",
      "磁石は鉄でできた物を引きよせます（千葉県のプリント）。この力を磁力といいます。",
      ["磁石を近づけると、鉄のクリップが引きよせられた。", "磁石を近づけると、鉄のくぎが引きよせられた。"]),
    K("e_kosuru", 0, "電気の力", "こすり合わせたあと引き合う", ["chiba"], "こすり合わせると生じるものに注目。",
      "物体どうしをこすり合わせると静電気が生じ、引き合ったり反発したりします（千葉県のプリント）。これが電気の力です。",
      ["2つの物体をこすり合わせたあと近づけると、たがいに引き合った。", "ティッシュでこすったストローに、ティッシュが引きよせられた。"]),
    // ---- ふつう ----
    K("g_jump", 1, "重力", "ジャンプしても引きもどされる", ["ibk", "chiba"], "地面に向かって引きもどす力です。",
      "地球はすべての物体を中心に向かって引っぱっているので、ジャンプしても地面へもどります（千葉県のプリント・茨城県の指導案）。",
      ["真上にジャンプしても、すぐに地面へ引きもどされた。", "真上に投げ上げたボールが、やがて下へ落ちてきた。"]),
    K("d_hassha", 1, "弾性の力", "ゴムの発射台で球を飛ばす", ["ibk", "chiba"], "引いたゴムやつぶしたスポンジが、もとの形にもどろうとします。",
      "引きのばしたゴムやおしつぶしたスポンジは、もとの形にもどろうとします。ゴムの発射台は、この力で球を飛ばします（茨城県の指導案・千葉県のプリント）。",
      ["ゴムを引いてからはなすと、ゴムの発射台から球が飛んだ。", "おしつぶしたスポンジが、もとの形にもどろうとして手をおし返した。"]),
    K("m_kasane", 1, "摩擦の力", "重ねた本がはなれない", ["ibk", "chiba"], "ページとページがふれあっています。",
      "ページを交互に重ねると、ふれあう面がとても多くなり、面と面の間の力で引っぱってもはなれにくくなります（茨城県の指導案）。",
      ["2冊の本のページを1枚ずつ交互に重ねた。両側から引っぱっても、なかなかはなれない。"]),
    K("j_kyoku", 1, "磁力", "磁石の極どうしが引き合う・反発する", ["chiba"], "N極とS極に注目。",
      "N極とS極は引き合い、同じ極どうしは反発します（千葉県のプリント）。この力が磁力です。",
      ["2つの磁石のN極どうしを近づけると、おし返された。", "2つの磁石のN極とS極を近づけると、引き合った。"]),
    K("e_kami", 1, "電気の力", "こすった下じきに髪の毛", ["chiba"], "こすったことで生じたものです。",
      "物体をこすり合わせると静電気が生じ、引き合う力がはたらきます（千葉県のプリント）。髪の毛が下じきに引きよせられます。",
      ["下じきで髪の毛をこすってから持ち上げると、髪の毛が下じきに引きよせられた。"]),
    // ---- むずかしい ----
    K("g_tsuki", 2, "重力", "月面では6分の1", ["chiba", "ibk"], "質量は変わりません。変わるのは何でしょう。",
      "質量は場所で変わりませんが、物体が引かれる力（重力）は場所で変わり、月面では月が引く力で地球の約6分の1になります（茨城県の指導案・千葉県のプリント）。",
      ["質量12kgの物体を月面ではかると、引かれる力が地球の6分の1になった。質量は12kgのまま。"]),
    K("d_nobi", 2, "弾性の力", "のびと力が比例する", ["osaka", "chiba"], "のびたばねがもとにもどろうとする力です。",
      "ばねののびは加えた力の大きさに比例します（フックの法則。大阪府の確認プリント）。のびたばねは弾性でもとにもどろうとします。",
      ["ばねにおもりをつるすと、のびに比例した大きさで、ばねがおもりを上へ引きもどした。"]),
    K("m_hon2", 2, "摩擦の力", "面と面の間で運動をさまたげる", ["chiba"], "どこではたらく力でしょう。",
      "物体のふれあっている面と面の間で、運動をさまたげるようにはたらく力が摩擦の力です（千葉県のプリント）。",
      ["床に置いた重い箱を横におしても動かなかった。箱と床のふれあう面で、動きをさまたげる力がはたらいた。"]),
    K("j_meiro", 2, "磁力", "さわらずに鉄の玉を動かす", ["ibk", "chiba"], "下から何を動かしたでしょう。",
      "磁石は、ふれていない鉄の玉も引きよせます。さわらずに迷路を進ませるのはこの力です（茨城県の指導案・千葉県のプリント）。",
      ["板の下から磁石を動かすと、板の上の鉄の玉が、さわらなくても動いた。"]),
    K("e_hanpatsu", 2, "電気の力", "こすったストローどうしが反発", ["chiba"], "同じものでこすった2本です。",
      "こすり合わせて静電気をおびた物体どうしは、反発することもあります（千葉県のプリント）。これも電気の力です。",
      ["同じティッシュでこすった2本のストローを近づけると、たがいにはなれていった。"]),
    // ---- むずかしい（2026-11-26 から。同じ場面に力がいくつもはたらき、問いの向きで答えが決まる。目立つ言葉だけでは当たらない）----
    { ...K("g_clip", 2, "重力", "磁石で浮かせたクリップを下へ引く", ["chiba"], "磁石が引くのは斜め上。下へ引くのは別の力です。",
      "磁石で浮かせたクリップには、斜め上向きの磁石が引く力のほかに、下向きの重力もはたらいています（千葉県のプリント 応用問題②）。",
      ["糸をつけた鉄のクリップを、磁石で空中に浮かせた。クリップを下向きに引く力は？"]), from: NEW_FROM },
    { ...K("j_ukasu", 2, "磁力", "浮いたクリップを斜め上へ引く", ["chiba"], "クリップは鉄。上にあるものに注目。",
      "糸をつけたクリップが空中に浮くのは、斜め上向きに磁石がクリップを引く力がはたらくからです（千葉県のプリント 応用問題②）。",
      ["糸をつけた鉄のクリップを、磁石で空中に浮かせた。クリップを斜め上向きに引く力は？"]), from: NEW_FROM },
    { ...K("g_omori", 2, "重力", "ばねにつるしたおもりを下へ引く", ["chiba"], "ばねではなく、おもりを下へ引く力です。",
      "ばねにつるしたおもりには下向きの重力がはたらき、その力でばねがのびます（千葉県のプリント 応用問題①）。",
      ["ばねにおもりをつるすと、ばねがのびた。おもりを下向きに引く力は？"]), from: NEW_FROM },
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  // date を渡すと、その日に出せる種類だけ（from より前の日は足す前と同じ並び＝過去の日の問題が変わらない）
  const kindsOf = (lv, date) => KINDS.filter((k) => k.lv === lv && (!date || !k.from || date >= k.from)).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "g_ringo|2026-11-18:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = BY[kind];
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv);
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, cat: k.cat, src: k.src.map((s) => SRC[s]), ...p };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 2026-12-24 から：上級の種類は前の日と重ならないよう回して選ぶ（2026-12-22 上級が前の日と同じ種類 63%。5種類から3つをでたらめに選ぶと6割重なる）。
  // 足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほかから選ぶ。過去の日の問題は変えない
  const HARD_ROT_FROM = "2026-12-24";
  const hardWin = (date) => hardPick(date, kindsOf(2, date), kindsOf(1, date), 3);
  // 今日の5問（やさしい2・ふつう2・むずかしい1）。種類は重ねない
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0, date), 2), n = pickN(R, kindsOf(1, date), 2), h = pickN(R, date >= HARD_ROT_FROM ? kindsOf(2, date).filter((x) => !hardWin(date).includes(x)) : kindsOf(2, date), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  // 上級の3問（むずかしい中心・今日の5問のむずかしいとは別の種類）
  function hardTags(date) {
    if (date >= HARD_ROT_FROM) return hardWin(date).map((id, i) => `${id}|${date}:h${i}`);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2, date).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }

  const CKS = { NEW_FROM, KINDS, BY, GROUPS, CATS, RULE, LV, SRC, CLASSES, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = CKS; else root.CKS = CKS;
})(typeof self !== "undefined" ? self : this);
