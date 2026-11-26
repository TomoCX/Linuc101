/* =======================================================================
   Claudeにコピー（画面の内容を、そのまま貼れる形で書き出す）
   -----------------------------------------------------------------------
   ・いま開いている問題・ノート・単語帳の内容と、答え方の指示をまとめて
     クリップボードへ入れる。Claudeアプリに貼って、最後に質問を書くだけ。
   ・通信は一切しない。APIキーも料金も不要。
   ・おまけとして、アプリ内の教材をその場で検索する窓も付けてある。
   ・名前の「ai」は、APIで答えていた頃の名残（保存済みの設定キーに合わせている）。

   構成
     1. 設定          … 開き方・参照扱い・正解を含めるか
     2. 文面づくり    … 画面ごとの「いまの状況」と「参考資料」
     3. コピー        … クリップボードへの書き込みと通知
     4. アプリ内検索
     5. パネルの表示と組み立て
   ======================================================================= */

/* =======================================================================
   1. 設定
   ======================================================================= */
const AI_KEY     = "linuc101.ai.v1";   // この機能の設定（同期の対象外）
const AI_MAX_CTX = 14000;              // 書き出す文字数の上限

/*
   コピーのあとに開く先。
     browser … https://claude.ai/new
               claude.ai の Universal Links に /new が登録されているため、
               スマホでClaudeアプリが入っていればアプリが開く。無ければブラウザ。
     app     … claude://claude.ai/new（アプリを直接呼ぶ。未インストールだとエラー）
     none    … 開かない
*/
const AI_OPEN_URL = {
  browser: "https://claude.ai/new",
  app: "claude://claude.ai/new"
};

// 指で操作する端末か（スマホ・タブレット）
function aiIsTouch() {
  return !!(window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches);
}

let aiCfg = load(AI_KEY, null) || {};
if ("key" in aiCfg || "effort" in aiCfg) {   // 旧版で保存されたAPIキーは残さない
  delete aiCfg.key;
  delete aiCfg.effort;
  save(AI_KEY, aiCfg);
}
if (aiCfg.assist === undefined)     aiCfg.assist = true;
if (aiCfg.withAnswer === undefined) aiCfg.withAnswer = false;

/*
   実際に使う開き方。
   利用者が選んでいなければ、そのつど端末を見て決める
   （スマホはClaudeを開く／PCはコピーだけ。読み込んだ直後は端末の判定が
     定まらないことがあるので、値を焼き付けずに毎回見る）
*/
function aiOpenMode() {
  return aiCfg.open || (aiIsTouch() ? "browser" : "none");
}

function aiIsOpen() { return document.body.classList.contains("ai-open"); }

/* =======================================================================
   2. 文面づくり
   ======================================================================= */

// 貼り付け先への指示
function aiHeader(hideAnswer) {
  const lines = [
    "あなたは " + examInfo().title + "の学習を助ける家庭教師です。",
    "下の【いまの状況】と【参考資料】をふまえて、いちばん最後の【質問】に日本語で答えてください。",
    "",
    "答え方のきまり:",
    "- 結論を最初の1〜2文で言い、そのあとに理由や補足を書く",
    "- 短くまとめる（目安5〜12行）。長い前置きは書かない",
    "- コマンドやオプションは `ls -l` のように書く",
    "- オプションには「-r（recursive＝再帰的）」のように元の英単語を添えて、覚え方を示す",
    "- 試験で狙われる点（ひっかけ、似たコマンドとの違い）があれば必ず触れる",
    "- 【参考資料】はこの学習アプリが持っている教材です。できるだけこれに沿って答え、",
    "  違うことを言う場合は「教材にはこう書かれていますが」と断ってください"
  ];
  if (hideAnswer) {
    lines.push("- この問題はまだ解答していません。正解は伏せてあります。");
    lines.push("  「答えを教えて」と書かれていないかぎり、答えそのものではなくヒントを出してください");
  }
  return lines.join("\n");
}

// いま画面をいちばん広く占めているノートの節（＝読んでいる節）
function aiVisibleNoteKey() {
  const h = window.innerHeight || document.documentElement.clientHeight;
  let best = null, bestSeen = 0;
  for (const el of document.querySelectorAll("#notesBody .note-sec")) {
    if (el.hidden) continue;
    const r = el.getBoundingClientRect();
    const seen = Math.min(r.bottom, h) - Math.max(r.top, 0);   // 画面に見えている高さ
    if (seen > bestSeen) { bestSeen = seen; best = el; }
  }
  return best ? best.dataset.key : null;
}

// 節キー → ノート本文（長すぎるときは切る）
function aiSectionText(key, limit) {
  const sec = noteByKey(key);
  if (!sec) return "";
  let text = sec.lines.join("\n");
  if (text.length > limit) text = text.slice(0, limit) + "\n…（以下省略）";
  return "### ノート：" + key + "（重要度 " + "★".repeat(noteStars(key)) + "）\n" + text;
}

// コマンド表の該当部分
function aiCommandsText(cmds) {
  if (!cmds.length) return "";
  const out = ["### コマンド表（入力するもの / 覚え方 / 役割）"];
  for (const c of cmds.slice(0, 4)) {
    out.push("- " + c.name + "：" + c.desc + (c.ex ? "　例) " + c.ex : ""));
    for (const r of c.rows.slice(0, 10)) {
      out.push("    " + r.opt + " | " + r.memo + " | " + r.role);
    }
  }
  return out.join("\n");
}

// 文中に出てくる用語の意味（単語帳・用語集から）
function aiGlossText(text, max) {
  const hits = [];
  for (const [term, def] of glossMap) {
    if (term.length < 3) continue;
    if (text.includes(term)) hits.push("- " + term + "：" + def);
    if (hits.length >= max) break;
  }
  return hits.length ? "### 用語の意味\n" + hits.join("\n") : "";
}

// 選択肢の行を、画面と同じ並び・同じ記号で書く（正解を伏せるかどうかを切り替えられる）
function aiChoiceLines(q, perm, picks, hideAnswer) {
  return perm.map((orig, d) => {
    const mark = [];
    if (!hideAnswer && q.answer.includes(orig)) mark.push("正解");
    if (picks && picks.includes(orig)) mark.push("自分が選んだ");
    return "  " + (KEYS[d] || d + 1) + ". " + q.choices[orig] + (mark.length ? "　←" + mark.join("・") : "");
  }).join("\n");
}

const AI_VERDICT = {
  correct: "自力で正解した", assist: "コマンド表やノートを参照して正解した",
  wrong: "不正解だった", skip: "スキップした（未回答）"
};

/*
   画面ごとの文面づくり。どれも次の形を返す（その画面で作れなければ null）。
     label      … パネルに出す短い説明
     now        … 【いまの状況】の行
     ref        … 【参考資料】のかたまり（ノート本文は aiContext が先頭に足す）
     sec        … 関係するノートの節キー（無ければ null）
     hideAnswer … 正解を伏せているか
*/
const AI_CONTEXT = {
  quiz() {
    if (!session) return null;
    const q = currentQuestion();
    const done = answered || curSkipped;
    const hideAnswer = !done && !aiCfg.withAnswer;

    const now = [
      "いま解いている問題です。",
      "主題: " + (CATEGORIES[q.cat] || q.cat) + "　節: " + (q.sec || "未分類"),
      "重要度: " + impStars(q.imp || 2) + "（" + impLabel(q.imp || 2) + "）" +
        "　これまでの成績: " + RANK_LABEL[qRank(q.id)],
      "問題文: " + q.q,
      "選択肢:",
      aiChoiceLines(q, choicePerm(session, session.idx, q.choices.length), session.picked[session.idx], hideAnswer)
    ];
    if (done)                  now.push("結果: " + (AI_VERDICT[session.results[session.idx]] || "判定なし"));
    else if (aiCfg.withAnswer) now.push("結果: まだ解答していません。");
    else                       now.push("結果: まだ解答していません（正解と解説は伏せています）。");
    if (!hideAnswer)           now.push("アプリの解説: " + q.exp);

    return {
      label: "問題 #" + q.id + "（" + (session.idx + 1) + "/" + session.order.length + "）",
      now, sec: q.sec || null, hideAnswer,
      ref: [
        aiCommandsText(findRelatedCommands(q)),
        aiGlossText(q.q + " " + q.choices.join(" ") + (hideAnswer ? "" : " " + q.exp), 8)
      ]
    };
  },

  result() {
    if (!session) return null;
    const t = tally(session);
    const now = [
      "問題を解き終えたところです。",
      "成績: 全" + t.total + "問中、自力正解 " + t.correct + "・参照つき正解 " + t.assist +
        "・不正解 " + t.wrong + "・未回答 " + t.skip
    ];
    const missed = session.order
      .map((id, i) => ({ q: QMAP.get(id), r: session.results[i] }))
      .filter(x => x.r !== "correct");
    if (missed.length) {
      now.push("できなかった問題:");
      for (const m of missed.slice(0, 12)) {
        // まだ解いていない問題（結果が空）は未回答として扱う
        now.push("- #" + m.q.id + "（" + (m.q.sec || "未分類") + "・" + (AI_VERDICT[m.r] || AI_VERDICT.skip) + "）");
        now.push("  " + m.q.q);
        now.push("  正解: " + m.q.answer.map(i => m.q.choices[i]).join(" ／ "));
      }
    }
    return { label: "結果（" + t.correct + "/" + t.total + "）", now, ref: [], sec: null };
  },

  notes() {
    const sec = aiVisibleNoteKey();
    const st = sec && noteStatus(sec);
    return {
      label: sec ? "ノート：" + secTitle(sec) : "暗記ノート",
      now: [
        "暗記ノートを読んでいます。",
        sec ? "いま開いている節: " + sec + (st !== "unseen" ? "（" + NOTE_STATUS_LABEL[st] + "にチェック済み）" : "")
            : "特定の節ではなく一覧を見ています。"
      ],
      ref: [], sec
    };
  },

  cards() {
    const card = cardDeck[cardIdx];
    const now = ["単語帳を使っています。"];
    if (card) now.push("表示中のカード: " + card.term, "意味: " + card.mean, "節: " + card.sec);
    if (cardSec) now.push("絞り込み中の節: " + cardSec);
    return { label: card ? "単語帳：" + card.term : "単語帳", now, ref: [], sec: card ? card.sec : null };
  },

  home() {
    const qs = examQuestions();
    const n = rankCounts(qs.map(q => q.id));
    const now = [
      "学習アプリのホーム画面です。",
      examInfo().title + " の累計: 全" + qs.length + "問中、解いたことがある " + (qs.length - n.untouched) + "問、" +
        "自力正解できた " + (n.solved + n.streak) + "問（うち2回以上つづけて正解 " + n.streak + "問）"
    ];
    const weak = recWeakSections().slice(0, 5);
    if (weak.length) {
      now.push("自力正解できていない問題が残っている節（正解率の低い順）:");
      for (const w of weak) now.push("- " + w.key + "　" + w.ok + "/" + w.total + "問");
    }
    return { label: "ホーム", now, ref: [], sec: null };
  }
};

// いま開いている画面から、【いまの状況】と【参考資料】を組み立てる
function aiContext() {
  const screen = currentScreen();
  const c = (AI_CONTEXT[screen] && AI_CONTEXT[screen]()) || AI_CONTEXT.home();

  const ref = c.sec ? [aiSectionText(c.sec, 4000)].concat(c.ref) : c.ref;
  let body = "## いまの状況\n" + c.now.filter(Boolean).join("\n");
  const refText = ref.filter(Boolean).join("\n\n");
  if (refText) body += "\n\n## 参考資料\n" + refText;
  if (body.length > AI_MAX_CTX) body = body.slice(0, AI_MAX_CTX) + "\n…（省略）";

  return { label: c.label, body, hideAnswer: !!c.hideAnswer, sec: c.sec, screen };
}

/* =======================================================================
   2b. 学習状況のまとめ（分析や出題をClaudeに頼むとき）
   -----------------------------------------------------------------------
   画面の内容ではなく、学習中の試験の記録をまるごと書き出す。
     累計成績（stats）・到達ランク・復習の期限・ノートと単語帳のチェック・
     直近のセッション・自力で正解できていない問題（正解と、直近で選んだ答え）
   ======================================================================= */
const AI_STATE_MAX = 16000;            // 学習状況の文字数の上限（超えたら問題の一覧を減らす）

/*
   パネルで渡す内容の種類。
     screen  … いま開いている画面の内容（従来どおり）
     analyze … 学習状況をまとめて、分析してもらう
     drill   … 学習状況をまとめて、それに合った問題を出してもらう
*/
const AI_KINDS = {
  screen:  { label: null },
  analyze: { label: "学習状況の分析", close: "では、分析をお願いします。" },
  drill:   { label: "学習状況に合わせた出題", close: "では、1問目を出してください。" }
};
let aiKind = "screen";                  // パネルで選んでいる種類（パネルを開くたびに「この画面」に戻す）

function aiIsStateKind(kind) { return kind === "analyze" || kind === "drill"; }

// 解答の回数の合計（自力正解 c・参照つき正解 a・不正解 w、合計 n）
function aiStatSum(ids) {
  const s = { c: 0, a: 0, w: 0 };
  for (const id of ids) { const x = statOf(id); s.c += x.c; s.a += x.a; s.w += x.w; }
  s.n = s.c + s.a + s.w;
  return s;
}
function aiRankLine(n) {
  return "◎" + n.streak + "・○" + n.solved + "・△" + n.stumbled + "・未着手" + n.untouched;
}
function aiRateText(s) {
  return s.n ? "自力の正答率 " + pct(s.c, s.n) + "%（" + s.n + "回）" : "自力の正答率 －";
}
function aiDaysAgo(t) {
  const d = Math.floor(daysSince(t));
  return d === 0 ? "今日" : d + "日前";
}
// 節の名前（全体の節は「00/」ではなく「全体/」と書く）
function aiSecName(key) { return noteThemeLabel(secTheme(key)) + "/" + secTitle(key); }
// 節の重要度とノートのチェック（「★★★・ノート:苦手」）
function aiSecTags(key) {
  const st = noteStatus(key);
  return starMarks(noteStars(key)) + (st !== "unseen" ? "・ノート:" + NOTE_STATUS_LABEL[st] : "");
}

// 出題中で、まだ答えていない問題。正解を書き出さないよう、一覧から外す
function aiOpenQuestionId() {
  if (currentScreen() !== "quiz" || !session || answered || curSkipped) return null;
  return session.order[session.idx];
}

// 直近のセッションで間違えたときに選んだ答え（問題ID → 選んだ選択肢の元の番号）
function aiLastWrongPicks() {
  const m = new Map();
  if (!session) return m;
  session.order.forEach((id, i) => {
    if (session.results[i] === "wrong" && session.picked[i]) m.set(id, session.picked[i]);
  });
  return m;
}

// 自力で正解できていない問題（△ → 一度は正解したが最後は落とした ○ の順。それぞれ落とした回数の多い順）
function aiMissedQuestions() {
  const open = aiOpenQuestionId();
  const key = (q) => (qRank(q.id) === 1 ? 0 : 1) * 1000 - statFails(q.id);
  return examQuestions()
    .filter(q => q.id !== open && statFails(q.id) > 0 &&
                 (qRank(q.id) === 1 || (qRank(q.id) === 2 && qStreak(q.id) === 0)))
    .sort((a, b) => key(a) - key(b));
}

// 学習状況の本文（maxMissed … 書き出す問題の数）
function aiStateBody(maxMissed) {
  const qs = examQuestions();
  const ids = qs.map(q => q.id);
  const n = rankCounts(ids);
  const out = [];

  out.push("## 学習状況（" + new Date().toLocaleDateString("ja-JP") + " 時点・" + examInfo().title + "）");
  out.push("記号: ◎ 2回以上つづけて自力で正解（定着）／○ 自力で正解したことがある／△ 解いたが自力正解はまだ／未着手 まだ解いていない");
  out.push("「参照つき正解」はコマンド表やノートを見ながら正解したもので、自力の正解とは分けて数えています。");
  out.push("復習の期限: 間違えた問題はすぐ、連続で正解するほど 1日→3日→7日→14日→30日 と間隔を空けて、アプリがもう一度出します。");

  out.push("", "### 全体");
  out.push("- 問題 " + qs.length + "問: " + aiRankLine(n));
  const s = aiStatSum(ids);
  out.push("- 累計の解答 " + s.n + "回: 自力正解 " + s.c + "・参照つき正解 " + s.a + "・不正解 " + s.w +
           (s.n ? "（自力の正答率 " + pct(s.c, s.n) + "%）" : ""));
  const due = dueQuestions();
  const d = rankCounts(due.map(q => q.id));
  out.push("- 復習の期限が来た問題: " + (due.length
    ? due.length + "問（△" + d.stumbled + "・○" + d.solved + "・◎" + d.streak + "）" : "なし"));
  const times = ids.map(id => statOf(id).t).filter(Boolean);
  if (times.length) {
    const within = (days) => times.filter(t => daysSince(t) < days).length;
    out.push("- 最後に解いた日: " + aiDaysAgo(Math.max(...times)) +
             "　最後に解いたのが7日以内の問題 " + within(7) + "問・30日以内 " + within(30) + "問");
  }
  const secKeys = NOTE_SECTIONS.filter(x => inExam(x.theme)).map(noteKey);
  const ns = { learned: 0, weak: 0, unseen: 0 };
  for (const k of secKeys) ns[noteStatus(k)]++;
  out.push("- 暗記ノート " + secKeys.length + "節: 覚えた " + ns.learned + "・苦手 " + ns.weak + "・未確認 " + ns.unseen);
  const cards = examCards();
  out.push("- 単語帳 " + cards.length + "枚: 覚えた " + cards.filter(c => cardsLearned[c.id]).length + "枚");

  out.push("", "### 主題（章）ごと");
  for (const [cat, name] of examCategories()) {
    const cids = catQuestions(cat).map(q => q.id);
    out.push("- " + cat + " " + name + ": " + cids.length + "問　" + aiRankLine(rankCounts(cids)) +
             "　" + aiRateText(aiStatSum(cids)));
  }

  // 解いたことがある節は、自力の正答率（解答の回数あたり）の低い順。同じなら △ の多い順
  const mastery = recMasteryByStats();
  const tried = mastery.filter(x => x.answered > 0).map(x => {
    const s = aiStatSum(secQuestionIds(x.key));
    return Object.assign({ sum: s, acc: s.n ? s.c / s.n : 0 }, x);
  }).sort((x, y) => (x.acc - y.acc) || (y.stumbled - x.stumbled));
  if (tried.length) {
    out.push("", "### 節ごと（解いたことがある節。自力の正答率が低い順）");
    for (const x of tried) {
      out.push("- " + aiSecName(x.key) + "（" + aiSecTags(x.key) + "）: " + x.total + "問中 " +
               aiRankLine({ streak: x.streak, solved: x.mastered, stumbled: x.stumbled, untouched: x.untouched }) +
               "　" + aiRateText(x.sum));
    }
  }
  const fresh = mastery.filter(x => x.answered === 0)
    .sort((x, y) => noteStars(y.key) - noteStars(x.key));
  if (fresh.length) {
    out.push("", "### まだ1問も解いていない節（重要度の高い順）");
    for (const x of fresh) out.push("- " + aiSecName(x.key) + "（" + aiSecTags(x.key) + "・" + x.total + "問）");
  }
  const weakNotes = secKeys.filter(k => noteStatus(k) === "weak");
  if (weakNotes.length) {
    out.push("", "### 暗記ノートで「苦手」にした節");
    for (const k of weakNotes) out.push("- " + aiSecName(k));
  }

  const missed = aiMissedQuestions();
  if (missed.length) {
    const picks = aiLastWrongPicks();
    out.push("", "### 自力で正解できていない問題（全 " + missed.length + "問" +
             (missed.length > maxMissed ? "のうち、落とした回数の多い " + maxMissed + "問" : "") + "）");
    for (const q of missed.slice(0, maxMissed)) {
      const st = statOf(q.id);
      out.push("- #" + q.id + "［" + (q.sec ? aiSecName(q.sec) : CATEGORIES[q.cat] || q.cat) + "］" + q.q);
      out.push("  正解: " + q.answer.map(i => q.choices[i]).join(" ／ "));
      if (picks.has(q.id)) out.push("  直近で選んだ答え: " + picks.get(q.id).map(i => q.choices[i]).join(" ／ "));
      out.push("  これまで: " + (qRank(q.id) === 1 ? "△ まだ自力正解なし" : "○ 自力正解はあるが、最後は自力で正解できず") +
               "　不正解 " + st.w + "回・参照つき正解 " + st.a + "回・自力正解 " + st.c + "回" +
               (st.t ? "（前回 " + aiDaysAgo(st.t) + "）" : ""));
    }
  }

  if (session) {
    const t = tally(session);
    out.push("", "### 直近のセッション（" + (session.finished ? "完了" : "途中") + "）");
    out.push("- " + t.total + "問" + (session.planned > t.total ? "（予定 " + session.planned + "問のうち途中で終了）" : "") +
             ": 自力正解 " + t.correct + "・参照つき正解 " + t.assist + "・不正解 " + t.wrong + "・未回答 " + t.skip);
  }
  return out.join("\n");
}

// 長すぎるときは、問題の一覧を減らして収める
function aiStateReport() {
  let text = "";
  for (const max of [15, 10, 5, 0]) {
    text = aiStateBody(max);
    if (text.length <= AI_STATE_MAX) return text;
  }
  return text.slice(0, AI_STATE_MAX) + "\n…（省略）";
}

// 分析・出題を頼むときの指示
function aiStateHeader(kind) {
  const title = examInfo().title;
  const common = [
    "あなたは " + title + "の学習を助ける家庭教師です。",
    "下の【学習状況】は、私が使っている学習アプリ（問題演習・暗記ノート・単語帳）に記録された成績です。"
  ];
  if (kind === "analyze") return common.concat([
    "これをもとに、いまの私の状態を分析してください。",
    "",
    "分析してほしいこと:",
    "1. ひとことで言うと、いまどの段階か（全体の到達度と、合格に向けての位置）",
    "2. 得意な範囲と苦手な範囲（主題・節の単位で、数字を根拠に）",
    "3. 自力で正解できていない問題に共通する傾向（取り違えやすいコマンドやオプション、間違え方のくせ）",
    "4. まだ手を付けていない範囲のうち、試験で重要なもの",
    "5. これからの優先順位と、今日やること・今週やること",
    "   アプリの「期限が来た問題を解く」「章ごと・項目ごとに解く」「暗記ノート」「単語帳」を使う前提で、節の名前を挙げて具体的に",
    "",
    "答え方のきまり:",
    "- 結論を最初に書き、見出しと箇条書きで短くまとめる",
    "- 正答率や問題数を根拠として示す。データから言えないことは推測だと断る",
    "- コマンドやオプションは `ls -l` のように書く",
    "- 【追加の希望】があれば、それを優先する",
    "- 最後に「いまの状態に合った練習問題を出しましょうか？」と聞く"
  ]);
  return common.concat([
    "これをふまえて、いまの私に合った練習問題を出してください。",
    "",
    "出し方:",
    "- 1問ずつ出して、私の答えを待つ。正解は私が答えるまで伏せる",
    "- 私が答えたら、正誤と短い解説（正解の理由と、ほかの選択肢が違う理由）を書いてから次の問題へ進む",
    "- オプションには「-r（recursive＝再帰的）」のように元の英単語を添えて、覚え方を示す",
    "- 全部で10問。私が「終わり」と言ったら途中でも終える",
    "- 終わったら、正解数と、まだ弱いところ、アプリで復習するとよい節をまとめる",
    "",
    "問題の選び方:",
    "- 約6割: △ が多い節、自力の正答率が低い節、暗記ノートで「苦手」にした節",
    "- 約2割: 正解はできているが、まだ ◎ に届いていない節（定着の確認）",
    "- 約2割: まだ1問も解いていない節のうち、重要度（★）の高いもの",
    "- 【自力で正解できていない問題】の問題文はそのまま使わず、同じ知識を別の角度から問う。直近で選んだ答えがあれば、その取り違えを突く",
    "- 正答率が高い範囲は少しひねり、低い範囲は基本から",
    "- 本試験と同じ形式にする: 選択肢は4〜5個で「1つ選べ」「2つ選べ」。ときどきコマンドやオプションを書かせる記述問題もまぜる",
    "- " + title + "の出題範囲から外れない",
    "- 【追加の希望】があれば、それを優先する"
  ]);
}

// 学習状況を渡すときの全文
function aiStateText(kind, question) {
  const q = (question || "").trim();
  const parts = [aiStateHeader(kind).join("\n"), "", aiStateReport(), ""];
  if (q) parts.push("## 追加の希望", q, "");
  parts.push(AI_KINDS[kind].close);
  return parts.join("\n");
}

// 貼り付ける全文を作る（kind を省くと、いま開いている画面の内容）
function aiFullText(question, kind) {
  if (aiIsStateKind(kind)) return aiStateText(kind, question);
  const c = aiContext();
  const q = (question || "").trim();
  return [
    aiHeader(c.hideAnswer),
    "",
    c.body,
    "",
    "## 質問",
    q || "（この下に質問を書いてください）"
  ].join("\n");
}

/* =======================================================================
   3. コピー
   ======================================================================= */

// 同期の方法（execCommand）。file:// や古いiOSでも動き、画面が切り替わる前に書き込みが終わる
function aiCopySync(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.top = "0";
  ta.style.left = "0";
  ta.style.opacity = "0";
  ta.contentEditable = "true";
  document.body.appendChild(ta);

  const range = document.createRange();
  range.selectNodeContents(ta);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  ta.setSelectionRange(0, text.length);     // iOS はこれが必要

  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
  sel.removeAllRanges();
  document.body.removeChild(ta);
  return ok;
}

/*
   クリップボードに書き込む。
   まず同期の方法で確実に入れ、使える環境では新しい方式でも重ねて書き込む（同じ文面なので問題ない）。
   同期が断られ、あとから新しい方式も失敗したときは onFail を呼ぶ。
*/
function aiWriteClipboard(text, onFail) {
  let ok = aiCopySync(text);
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => { if (!ok) onFail(); });
    ok = true;
  }
  return ok;
}

// コピーの結果を画面下に知らせる。失敗したらパネルを開いて、手動で選べるようにする
function aiNotify(ok, n, opening, kind) {
  if (ok) {
    toast("コピーしました（" + n + "文字）　" + (opening ? "Claudeで" : "Claudeに") +
      (aiIsStateKind(kind) ? "貼り付けて、そのまま送ってください" : "貼り付けて、下に質問を書いてください"), "ok");
  } else {
    toast("自動でコピーできませんでした。枠を長押し（PCはドラッグ）して選び、コピーしてください", "ng", 9000);
    openAi(true, kind);
    $("aiPreview").classList.add("is-pickable");
  }
}

/*
   コピーのボタンが押されたときの処理（出題画面のリンク・パネルの2つのボタンで共通）。
   Universal Links は「利用者がリンクを押した」ときしかアプリに渡らないので、
   開くときは既定の遷移を止めず、その前にコピーを済ませる。
*/
function aiCopy(e) {
  const el = e.currentTarget;
  const inPanel = !!el.closest("#aiPanel");            // パネルでは入力した質問も入れる
  // 渡す内容：ボタンに決まっていればそれ（ホームの分析・出題）、パネルなら選んでいる種類、ほかは画面の内容
  const kind = el.dataset.aiKind || (inPanel ? aiKind : "screen");
  // 解答前に画面の内容をコピーしたら、コマンド表と同じく「参照」扱いにする（設定で切れる）。
  // 学習状況には解答前の問題を入れないので対象外
  if (aiCfg.assist && kind === "screen") markReferred();
  const text = aiFullText(inPanel ? $("aiQuestion").value : "", kind);
  const href = el.getAttribute("href");
  const opening = !!href && aiOpenMode() !== "none";

  if (href) {
    // 開き方は押された時点で決める（スマホ：同じタブでアプリへ引き渡す／PC：新しいタブ）
    if (aiIsTouch()) el.removeAttribute("target");
    else { el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener"); }
  }

  const ok = aiWriteClipboard(text, () => aiNotify(false, text.length, false, kind));
  if (!opening || !ok) e.preventDefault();
  aiNotify(ok, text.length, opening && ok, kind);
  if (ok) aiRefresh();
}

// 設定に合わせてリンク先とボタンの文言を入れ替える
function aiApplyOpenLinks() {
  const url = AI_OPEN_URL[aiOpenMode()] || "";
  $("aiHomeHint").textContent = url
    ? "押すと学習状況をコピーしてClaudeを開きます。開いたら貼り付けて送るだけです。"
    : "押すと学習状況がコピーされます。Claudeに貼り付けて送るだけです。";
  for (const id of ["btnAiQuiz", "btnAiCopyOpen", "btnAiAnalyze", "btnAiDrill"]) {
    const el = $(id);
    if (url) el.setAttribute("href", url);
    else { el.removeAttribute("href"); el.removeAttribute("target"); }
  }
  $("btnAiQuiz").textContent = url ? "Claudeにコピーして開く" : "Claudeにコピー";
  $("btnAiCopyOpen").hidden = !url;
  $("btnAiCopy").className = url ? "btn" : "btn btn-primary btn-lg";
  $("btnAiCopy").textContent = url ? "コピーだけ" : "この内容をコピーする";
}

/* =======================================================================
   4. アプリ内検索（コピーせずに調べる）
   ======================================================================= */

function aiTokens(text) {
  return [...new Set(
    text.toLowerCase()
        .replace(/[、。？?！!「」『』（）()\[\]【】,.:;/\\]/g, " ")
        .split(/\s+/)
        .filter(t => t.length >= 2)
  )].slice(0, 8);
}

function aiCountHits(hay, tokens) {
  const h = hay.toLowerCase();
  let n = 0;
  for (const t of tokens) if (h.includes(t)) n++;
  return n;
}

function aiLocalSearch(question) {
  const tokens = aiTokens(question);
  if (!tokens.length) return "<p>検索する語句が読み取れませんでした。コマンド名や用語を入れてみてください。</p>";

  const parts = [];

  const cmds = COMMAND_HELP
    .map(c => ({ c, n: aiCountHits(c.name + " " + c.desc + " " + (c.keys || []).join(" ") +
                                  " " + c.rows.map(r => r.opt + r.memo + r.role).join(" "), tokens) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 2);
  for (const { c } of cmds) {
    parts.push("### " + c.name + "\n" + c.desc + (c.ex ? "\n\n```\n" + c.ex + "\n```" : "") +
      "\n\n| 入力するもの | 覚え方 | 役割 |\n|---|---|---|\n" +
      c.rows.slice(0, 8).map(r => "| `" + r.opt + "` | " + r.memo + " | " + r.role + " |").join("\n"));
  }

  const terms = [...glossMap].filter(([k]) => aiCountHits(k, tokens) > 0).slice(0, 4);
  if (terms.length) {
    parts.push("### 用語\n" + terms.map(([k, v]) => "- **" + k + "**：" + v).join("\n"));
  }

  const secs = NOTE_SECTIONS.filter(s => inExam(s.theme))
    .map(s => ({ s, n: aiCountHits(s.title + " " + s.lines.join(" "), tokens) }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 2);
  for (const { s } of secs) {
    parts.push("### ノート：" + s.title + "\n" + s.lines.slice(0, 20).join("\n") +
               (s.lines.length > 20 ? "\n\n（続きは暗記ノートで）" : ""));
  }

  if (!parts.length) {
    return "<p>「" + esc(question) + "」に当てはまる項目はアプリ内に見つかりませんでした。</p>";
  }
  return aiRenderMd(parts.join("\n\n"));
}

// Markdown を、ノートと同じ見た目で描く（mdToHtml が中でエスケープする）
function aiRenderMd(text) {
  const box = document.createElement("div");
  box.innerHTML = mdToHtml(String(text).split("\n"));
  for (const a of box.querySelectorAll("a[href]")) {
    if (!/^https?:/i.test(a.getAttribute("href"))) a.removeAttribute("href");
  }
  return box.innerHTML;
}

function aiRunLocal() {
  const v = $("aiLocalInput").value.trim();
  $("aiLocalOut").innerHTML = v ? aiLocalSearch(v) : "";
}

/* =======================================================================
   5. パネルの表示と組み立て
   ======================================================================= */

function aiUpdate() {
  const state = aiIsStateKind(aiKind);
  const text = aiFullText($("aiQuestion").value, aiKind);
  $("aiCtxLabel").textContent = state ? AI_KINDS[aiKind].label : aiContext().label;
  $("aiPreview").textContent = text;
  $("aiLen").textContent = text.length + "文字";
  $("aiAssistNote").hidden =
    !(!state && aiCfg.assist && currentScreen() === "quiz" && session && !answered && !curSkipped);
  $("aiLead").innerHTML = state
    ? html`いまの成績をまとめた下の内容をコピーして、Claudeアプリに貼り付けて<b>そのまま送る</b>だけです。`
    : html`下の内容をコピーして、Claudeアプリに貼り付けてください。貼り付けた文章の<b>いちばん下に質問を書く</b>だけで答えてもらえます。`;
  $("aiQpickLbl").textContent = state ? "追加の希望を書き足す（任意。空のままでOK）" : "質問をあらかじめ入れておく（任意）";
  $("aiQuestion").placeholder = state ? "例: 5問だけ ／ 1週間の計画も" : "または、ここに質問を書く（空でもOK）";
}

// 渡す内容の種類を切り替える（種類が変わったら、書きかけの質問は消す）
function aiSetKind(kind) {
  kind = AI_KINDS[kind] ? kind : "screen";
  if (kind !== aiKind) $("aiQuestion").value = "";
  aiKind = kind;
  selectChip("aiKinds", "kind", kind);
  aiUpdate();
  aiRenderSuggest();
}

// 画面に合わせた質問の候補（analyze・drill は学習状況を渡すときの追加の希望）
const AI_SUGGEST = {
  analyze:  ["1週間の学習計画も作って", "試験まであと2週間の前提で", "間違え方のくせをくわしく", "1日30分しか取れない"],
  drill:    ["5問だけ", "20問", "記述（コマンドを書く）問題を多めに", "△ が多い節だけ", "まだ解いていない範囲から"],
  quizDone: ["なぜこの答えになるのか教えて", "ほかの選択肢が違う理由は？", "似たコマンドとの違いは？", "試験ではどう問われる？"],
  quizOpen: ["ヒントをちょうだい", "この問題は何を聞いている？", "関係するコマンドを教えて"],
  result:   ["間違えた問題の共通点は？", "次に何を復習すべき？", "弱点を整理して"],
  notes:    ["この節を3行でまとめて", "覚え方のコツは？", "試験で狙われるのはどこ？", "具体例を出して説明して"],
  cards:    ["この単語をやさしく説明して", "似た用語との違いは？", "具体例を教えて"],
  home:     ["今日は何から勉強すべき？", "弱点の克服プランを作って", "この試験の出題範囲を教えて"]
};

function aiRenderSuggest() {
  const screen = currentScreen();
  const key = aiIsStateKind(aiKind) ? aiKind
    : screen !== "quiz" ? screen : (answered || curSkipped) ? "quizDone" : "quizOpen";
  const list = AI_SUGGEST[key] || AI_SUGGEST.home;
  $("aiSuggest").innerHTML = html`${list.map(s => html`<button class="chip ai-sug">${s}</button>`).map(raw)}`;
}

// パネルを開く（kind を省くと「この画面の内容」で開く）
function openAi(open, kind) {
  document.body.classList.toggle("ai-open", open);
  if (open) aiSetKind(kind || "screen");
}

// 画面や出題内容が変わったときに、リンクと（開いていれば）パネルの中身を取り直す
function aiRefresh() {
  aiApplyOpenLinks();
  if (!aiIsOpen()) return;
  aiUpdate();
  aiRenderSuggest();
}

function aiRenderSettings() {
  $("aiOpen").value = aiOpenMode();
  aiApplyOpenLinks();
  $("aiAssist").checked = aiCfg.assist !== false;
  $("aiWithAnswer").checked = !!aiCfg.withAnswer;
}

function aiSaveCfg() { save(AI_KEY, aiCfg); aiRenderSettings(); aiRefresh(); }

/* ---------------- イベントの登録 ---------------- */
onViewChanged(aiRefresh);

$("aiTab").addEventListener("click", () => openAi(true));
$("btnAiTop").addEventListener("click", () => openAi(!aiIsOpen()));
$("btnAiClose").addEventListener("click", () => openAi(false));
$("aiBackdrop").addEventListener("click", () => openAi(false));
for (const id of ["btnAiQuiz", "btnAiCopyOpen", "btnAiCopy", "btnAiAnalyze", "btnAiDrill"]) {
  $(id).addEventListener("click", aiCopy);
}
bindChips("aiKinds", "kind", aiSetKind);
// ホームの「中身を確かめる」… 学習状況の分析を選んだ状態でパネルを開く（そこで出題にも切り替えられる）
$("btnAiHomePreview").addEventListener("click", () => openAi(true, "analyze"));

$("aiQuestion").addEventListener("input", aiUpdate);
$("aiSuggest").addEventListener("click", (e) => {
  const b = e.target.closest(".ai-sug");
  if (!b) return;
  $("aiQuestion").value = b.textContent;
  aiUpdate();
});

$("btnAiLocal").addEventListener("click", aiRunLocal);
$("aiLocalInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); aiRunLocal(); }
});

$("aiAssist").addEventListener("change", (e) => { aiCfg.assist = e.target.checked; aiSaveCfg(); });
$("aiWithAnswer").addEventListener("change", (e) => { aiCfg.withAnswer = e.target.checked; aiSaveCfg(); });
$("aiOpen").addEventListener("change", (e) => { aiCfg.open = e.target.value; aiSaveCfg(); });

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === "Escape" && aiIsOpen()) { openAi(false); return; }
  if (isTyping(document.activeElement)) return;
  if (e.key === "a" || e.key === "A") { e.preventDefault(); openAi(!aiIsOpen()); }
});

// ノートを読みながらスクロールしたときも、見えている節に追随させる
let aiScrollTimer = null;
window.addEventListener("scroll", () => {
  if (!aiIsOpen()) return;
  clearTimeout(aiScrollTimer);
  aiScrollTimer = setTimeout(aiRefresh, 250);
}, { passive: true });

// 端末の判定が後から変わったとき（スマホ表示への切り替えなど）にも追随させる
if (window.matchMedia) {
  const mq = window.matchMedia("(hover: none) and (pointer: coarse)");
  const onChange = () => { if (!aiCfg.open) aiRenderSettings(); };
  if (mq.addEventListener) mq.addEventListener("change", onChange);
  else if (mq.addListener) mq.addListener(onChange);
}

aiRenderSettings();
