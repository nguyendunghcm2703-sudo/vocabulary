(function () {
  'use strict';
  // build.js thay chuỗi này khi deploy; chạy trực tiếp từ src/ thì hiện "dev"
  var APP_VERSION = '__APP_VERSION__';
  if (APP_VERSION.indexOf('__') === 0) APP_VERSION = 'dev';

  /* ================= Cấu hình dễ chỉnh ================= */
  var DAY = 86400000;
  var INTERVALS = [0, 1, 2, 4, 8, 16, 32];       // ngày giữa các lần ôn theo hộp 0..6
  var DAILY_GOAL = 100;                          // điểm mục tiêu mỗi ngày
  var T_PICK = 6, T_TYPE_VI = 12, T_TYPE_EN = 8; // giây cho mỗi câu Reflex (sẽ tự co giãn theo kết quả)
  var N_FILL = 10, N_BUILD = 8, N_MATCH = 5, N_REFLEX = 10;
  var RATES = { f: 1.15, n: 0.95, s: 0.75, v: 0.55 };
  var KEY = 'vocab_v1';

  /* ================= Chuỗi giao diện theo mode ================= */
  var I18N = {
    en: {
      tab_cards: 'Cards', tab_practice: 'Practice', tab_words: 'Words', settings: 'Settings',
      new_word: 'New word', review_card: 'Review', show_answer: 'Show answer', got_it: 'Got it', forgot: 'Forgot', know: 'I knew it',
      done_title: 'All done for now', done_sub: 'You studied {0} cards today.', none_title: 'Nothing due', none_sub: 'No cards to study right now.',
      more_new: 'Learn {0} more new words', no_more: 'No more new words yet.',
      search: 'Search words', f_all: 'All', f_new: 'New', f_learning: 'Learning', f_known: 'Known', f_star: '★ Hard',
      words_count: '{0} words', words_more: 'Showing the first 150. Search to narrow down.',
      new_per_day: 'New words per day', points_today: 'Points today',
      practice_title: 'Practice', practice_sub: 'Strengthen the words you have met', reflex_due: 'Reflex: words to review', lessons: 'Lessons',
      locked_reflex: 'Learn at least 4 words in Cards first',
      brand_sub: '3000 words', learned: 'Words learned', today: 'Today', start: 'Start!',
      tagline: 'Learn words the way you use them 💬',
      voice: 'Voice', speed: 'Default speed', s_f: 'Fast', s_n: 'Normal', s_s: 'Slow', s_v: 'V. slow',
      review: 'Review', review_today: 'Review today', due_n: '{0} words to review', due_none: 'Nothing to review yet',
      levels: 'Levels', soon: 'Coming soon',
      reflex_strip: 'Reflex', reflex_sub: 'hear once, answer fast',
      backup: 'Back up progress', restore: 'Restore progress', version: 'Version {0}',
      no_voice: 'No English voice found on this device. Text still works.',
      back: 'Back', next: 'Next', prev: 'Previous', check: 'Check', again: 'Try again', done: 'Done', go_on: 'Continue', finish: 'Finish', lesson: 'Back to lesson',
      step_dialogue: 'Listen to a dialogue', step_dialogue_s: '{0} short lines',
      step_cards: 'Phrase cards', step_cards_s: '{0} phrases with sound',
      step_fill: 'Fill the gap', step_fill_s: '{0} sentences',
      step_build: 'Build the sentence', step_build_s: '{0} sentences',
      step_match: 'Memory match', step_match_s: 'Flip cards and hear the words',
      step_reflex: 'Reflex', step_reflex_s: 'Pick fast, then type',
      locked: 'Finish the cards, the gaps and the sentences first',
      play_all: '▶ Play all', listen: '🔊 Listen', show_meaning: 'Show meaning',
      correct: 'Correct!', wrong: 'Not quite', answer: 'Answer: {0}', time_up: "Time's up",
      fill_title: 'Fill the gap', build_title: 'Build the sentence', build_hint: 'Tap the words in the right order',
      match_title: 'Memory match', phrase_of: 'Phrase {0} of {1} · {2} words', turns: '{0} turns', order_title: 'Put the words in order',
      reflex_title: 'Reflex', stage_pick: 'Pick it fast', stage_type_en: 'Type the missing word', stage_type_vi: 'Type the English phrase',
      pick_prompt_en: 'Which phrase uses the word described?', pick_prompt_vi: 'Choose the English phrase',
      streak: 'Streak {0}', score: 'Score {0}', typehere: 'Type here…',
      result_title: 'Great work!', r_correct: 'Correct', r_score: 'Score', r_streak: 'Best streak', r_turns: 'Turns', r_min: 'Minimum', r_best: 'Best',
      nothing_due: 'Nothing to review yet. Learn some cards first.',
      load_fail: 'Could not load the lessons. Check your connection and reload.',
      update_msg: 'A new version is available', update: 'Update',
      restored: 'Progress restored', bad_file: 'That file is not a valid backup', exported: 'Backup saved'
    },
    vi: {
      tab_cards: 'Thẻ', tab_practice: 'Luyện', tab_words: 'Từ', settings: 'Cài đặt',
      new_word: 'Từ mới', review_card: 'Ôn tập', show_answer: 'Xem đáp án', got_it: 'Đã hiểu', forgot: 'Quên', know: 'Nhớ rồi',
      done_title: 'Xong rồi', done_sub: 'Hôm nay bạn đã học {0} thẻ.', none_title: 'Chưa có thẻ', none_sub: 'Hiện chưa có thẻ nào cần học.',
      more_new: 'Học thêm {0} từ mới', no_more: 'Chưa có thêm từ mới.',
      search: 'Tìm từ', f_all: 'Tất cả', f_new: 'Mới', f_learning: 'Đang học', f_known: 'Đã nhớ', f_star: '★ Khó',
      words_count: '{0} từ', words_more: 'Đang hiện 150 từ đầu. Hãy tìm kiếm để thu hẹp.',
      new_per_day: 'Từ mới mỗi ngày', points_today: 'Điểm hôm nay',
      practice_title: 'Luyện tập', practice_sub: 'Củng cố các từ bạn đã gặp', reflex_due: 'Phản xạ: từ cần ôn', lessons: 'Bài học',
      locked_reflex: 'Hãy học ít nhất 4 từ ở tab Thẻ trước',
      brand_sub: '3000 từ', learned: 'Từ đã học', today: 'Hôm nay', start: 'Bắt đầu!',
      tagline: 'Học từ qua cách dùng thật 💬',
      voice: 'Giọng đọc', speed: 'Tốc độ mặc định', s_f: 'Nhanh', s_n: 'Vừa', s_s: 'Chậm', s_v: 'Rất chậm',
      review: 'Ôn tập', review_today: 'Ôn hôm nay', due_n: '{0} từ cần ôn', due_none: 'Chưa có gì cần ôn',
      levels: 'Các cấp', soon: 'Sắp có',
      reflex_strip: 'Phản xạ', reflex_sub: 'nghe một lần, trả lời nhanh',
      backup: 'Sao lưu tiến độ', restore: 'Nhập tiến độ', version: 'Phiên bản {0}',
      no_voice: 'Máy này chưa có giọng tiếng Anh. Vẫn học được bằng chữ.',
      back: 'Quay lại', next: 'Tiếp', prev: 'Trước', check: 'Kiểm tra', again: 'Thử lại', done: 'Xong', go_on: 'Tiếp tục', finish: 'Kết thúc', lesson: 'Về bài học',
      step_dialogue: 'Nghe hội thoại', step_dialogue_s: '{0} câu ngắn',
      step_cards: 'Thẻ cụm từ', step_cards_s: '{0} cụm có âm thanh',
      step_fill: 'Điền chỗ trống', step_fill_s: '{0} câu',
      step_build: 'Ghép câu', step_build_s: '{0} câu',
      step_match: 'Lật thẻ', step_match_s: 'Lật thẻ và nghe từng từ',
      step_reflex: 'Phản xạ', step_reflex_s: 'Chọn nhanh, rồi gõ',
      locked: 'Hãy xong thẻ, điền chỗ trống và ghép câu trước',
      play_all: '▶ Nghe cả đoạn', listen: '🔊 Nghe', show_meaning: 'Xem nghĩa',
      correct: 'Đúng rồi!', wrong: 'Chưa đúng', answer: 'Đáp án: {0}', time_up: 'Hết giờ',
      fill_title: 'Điền chỗ trống', build_title: 'Ghép câu', build_hint: 'Chạm các từ theo đúng thứ tự',
      match_title: 'Lật thẻ', phrase_of: 'Cụm {0}/{1} · {2} từ', turns: '{0} lượt', order_title: 'Sắp xếp các từ theo đúng thứ tự',
      reflex_title: 'Phản xạ', stage_pick: 'Chọn thật nhanh', stage_type_en: 'Gõ từ còn thiếu', stage_type_vi: 'Gõ cụm tiếng Anh',
      pick_prompt_en: 'Cụm nào dùng từ được mô tả?', pick_prompt_vi: 'Chọn cụm tiếng Anh',
      streak: 'Chuỗi {0}', score: 'Điểm {0}', typehere: 'Gõ vào đây…',
      result_title: 'Làm tốt lắm!', r_correct: 'Đúng', r_score: 'Điểm', r_streak: 'Chuỗi dài nhất', r_turns: 'Số lượt', r_min: 'Tối thiểu', r_best: 'Cao nhất',
      nothing_due: 'Chưa có gì cần ôn. Hãy học vài thẻ trước.',
      load_fail: 'Không tải được bài học. Hãy kiểm tra mạng rồi tải lại.',
      update_msg: 'Có phiên bản mới', update: 'Cập nhật',
      restored: 'Đã nhập tiến độ', bad_file: 'File không đúng định dạng sao lưu', exported: 'Đã lưu file sao lưu'
    }
  };

  /* ================= Tiện ích ================= */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function norm(s) {
    return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function dayKey() { return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10); }
  function t(k) {
    var s = (I18N[S.mode] || I18N.en)[k];
    if (s == null) s = I18N.en[k] || k;
    for (var i = 1; i < arguments.length; i++) s = s.split('{' + (i - 1) + '}').join(arguments[i]);
    return s;
  }

  /* ================= Lưu trữ ================= */
  function defaults() {
    return { mode: 'en', voice: '', speed: 'n', npd: 5, nw: { d: '', n: 0 }, star: {}, prog: {}, les: {}, today: { d: '', score: 0 }, best: {}, adj: { p: 1, t: 1 } };
  }
  function load() {
    var d = defaults(), o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; }
    if (o && typeof o === 'object') {
      Object.keys(d).forEach(function (k) { if (o[k] != null && typeof o[k] === typeof d[k]) d[k] = o[k]; });
    }
    if (d.mode !== 'vi') d.mode = 'en';
    if (!RATES[d.speed]) d.speed = 'n';
    return d;
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* bỏ qua */ } }

  function todayScore() {
    if (S.today.d !== dayKey()) { S.today = { d: dayKey(), score: 0 }; }
    return S.today.score;
  }
  function addScore(n) { todayScore(); S.today.score += Math.max(0, Math.round(n)); save(); }

  /* ================= Lặp lại ngắt quãng (hộp Leitner) ================= */
  function lessonOf(id) { return String(id).replace(/-\d+$/, ''); }
  function touch(id) { // lần đầu thấy cụm: hẹn ôn sau 1 ngày
    if (!S.prog[id]) { S.prog[id] = { box: 0, due: Date.now() + DAY, seen: 1 }; save(); }
  }
  function rec(id, ok) {
    var p = S.prog[id] || { box: 0, due: 0, seen: 0 };
    p.seen++;
    p.box = ok ? Math.min(p.box + 1, INTERVALS.length - 1) : 0;
    p.due = Date.now() + INTERVALS[p.box] * DAY;
    S.prog[id] = p; save();
  }
  function dueIds() {
    var now = Date.now();
    return Object.keys(S.prog).filter(function (id) { var p = S.prog[id]; return p.seen > 0 && p.due <= now; });
  }
  function learnedTotal() { return Object.keys(S.prog).filter(function (id) { return S.prog[id].box >= 1; }).length; }
  function learnedIn(lid) { return Object.keys(S.prog).filter(function (id) { return lessonOf(id) === lid && S.prog[id].box >= 1; }).length; }
  function lessonDone(lid, key) { return !!(S.les[lid] && S.les[lid][key]); }
  function markLesson(lid, key) { S.les[lid] = S.les[lid] || {}; S.les[lid][key] = true; save(); }
  function reflexOpen(lid) { return learnedIn(lid) >= 4; }
  function newToday() { if (S.nw.d !== dayKey()) S.nw = { d: dayKey(), n: 0 }; return S.nw.n; }

  /* ================= Giọng đọc ================= */
  var syn = window.speechSynthesis || null;
  var spkId = 0;
  function enVoices() {
    if (!syn) return [];
    var vs = [];
    try { vs = syn.getVoices() || []; } catch (e) { vs = []; }
    return vs.filter(function (v) { return /^en[-_]/i.test(v.lang); });
  }
  function voiceLabel(v) {
    var m = { 'en-GB': 'UK', 'en-US': 'US', 'en-AU': 'AU', 'en-IN': 'IN', 'en-IE': 'IE', 'en-ZA': 'ZA' };
    var l = String(v.lang).replace('_', '-');
    return v.name + ' (' + (m[l] || l) + ')';
  }
  function currentVoice() {
    var vs = enVoices(), i;
    if (!vs.length) return null;
    for (i = 0; i < vs.length; i++) if (vs[i].name === S.voice) return vs[i];
    for (i = 0; i < vs.length; i++) if (/daniel/i.test(vs[i].name)) return vs[i];
    for (i = 0; i < vs.length; i++) if (/^en[-_]GB/i.test(vs[i].lang)) return vs[i];
    for (i = 0; i < vs.length; i++) if (/^en[-_]US/i.test(vs[i].lang)) return vs[i];
    return vs[0];
  }
  function stopSpeech() { spkId++; if (syn) { try { syn.cancel(); } catch (e) { /* bỏ qua */ } } }
  function speak(text, done) {
    var id = ++spkId, fin = false, wd;
    function end() { if (fin) return; fin = true; clearTimeout(wd); if (id === spkId && done) done(); }
    if (!syn || !window.SpeechSynthesisUtterance) { setTimeout(end, 0); return; }
    try {
      syn.cancel();
      var u = new window.SpeechSynthesisUtterance(text), v = currentVoice(), r = RATES[S.speed] || 0.95;
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
      u.rate = r;
      u.onend = end; u.onerror = end;
      wd = setTimeout(end, 2500 + text.length * 150 / r);
      syn.speak(u);
    } catch (e) { end(); }
  }

  /* ================= Dữ liệu bài học ================= */
  var IDX = null, LES = {};
  function fetchJSON(url) {
    var local = function (e) { var d = window.LESSONS_DATA; if (d && d[url]) return d[url]; throw e; };
    try { return fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(local); }
    catch (e) { return Promise.resolve().then(function () { return local(e); }); }
  }
  function loadLesson(id) {
    if (LES[id]) return Promise.resolve(LES[id]);
    return fetchJSON('lessons/' + id + '.json').then(function (L) { LES[id] = L; return L; });
  }
  function itemById(id) {
    var L = LES[lessonOf(id)];
    if (!L) return null;
    for (var i = 0; i < L.items.length; i++) if (L.items[i].id === id) return L.items[i];
    return null;
  }
  function allLessonMetas() {
    var out = [];
    (IDX ? IDX.levels : []).forEach(function (lv) { lv.lessons.forEach(function (m) { out.push(m); }); });
    return out;
  }
  function pickN(a, n) { return shuffle(a).slice(0, n); }
  function wordRe(w) { return new RegExp('(^|[^A-Za-z])(' + escRe(w) + ')(?=[^A-Za-z]|$)', 'i'); }
  function hl(text, word) { // tô màu từ chính trong cụm
    var m = wordRe(word).exec(text);
    if (!m) return esc(text);
    var a = m.index + m[1].length, b = a + m[2].length;
    return esc(text.slice(0, a)) + '<mark>' + esc(text.slice(a, b)) + '</mark>' + esc(text.slice(b));
  }
  function gapOf(it) { // câu có chỗ trống
    var m = wordRe(it.word).exec(it.ex);
    var a = m.index + m[1].length;
    return { before: it.ex.slice(0, a), form: m[2], after: it.ex.slice(a + m[2].length) };
  }
  function cap(s, yes) { return yes ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function meaningHTML(it) {
    if (S.mode === 'vi') {
      return '<div class="meaning"><b>' + esc(it.vi) + '</b><small>' + esc(it.exVi) + '</small><small>' + esc(it.def) + '</small></div>';
    }
    return '<div class="meaning"><b>' + esc(it.def) + '</b></div>';
  }
  function hintOf(it) { return S.mode === 'vi' ? it.exVi : it.def; }

  /* ================= Điều khiển màn hình ================= */
  var app = $('#app');
  var cur = null, raf = 0, timers = [];
  function later(fn, ms) { var tok = cur; var h = setTimeout(function () { if (cur === tok) fn(); }, ms); timers.push(h); return h; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  function go(name, p) {
    clearTimers(); stopSpeech();
    cur = Object.assign({ name: name }, p || {});
    render();
    window.scrollTo(0, 0);
  }
  function render() {
    var f = { study: studyHTML, practice: practiceHTML, words: wordsHTML, settings: settingsHTML, lesson: lessonHTML, dialogue: dialogueHTML, fill: fillHTML, build: buildHTML, match: matchHTML, reflex: reflexHTML, result: resultHTML }[cur.name];
    app.innerHTML = f();
    if (cur.name === 'reflex' && cur.q && !cur.q.done) afterReflexRender();
  }
  var toastTimer;
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }
  function barHTML(pct, right) {
    return '<div class="bar"><button class="x" data-act="exit" aria-label="Close">✕</button><div class="prog"><i style="width:' + Math.round(pct) + '%"></i></div><span class="cnt">' + esc(right) + '</span></div>';
  }

  /* ================= Khung chung: đầu trang và thanh tab ================= */
  function headerHTML() {
    return '<header class="top"><div class="brand">Vocabulary</div><div class="seg mini" role="group" aria-label="Mode">' +
      '<button data-act="mode" data-m="en" aria-pressed="' + (S.mode === 'en') + '">EN-EN</button><button data-act="mode" data-m="vi" aria-pressed="' + (S.mode === 'vi') + '">VI-EN</button></div>' +
      '<button class="gear" data-act="settings" aria-label="' + esc(t('settings')) + '">⚙︎</button></header>';
  }
  function tabsHTML(on) {
    var T = [['study', 'tab_cards'], ['practice', 'tab_practice'], ['words', 'tab_words']];
    return '<nav class="tabs">' + T.map(function (x) {
      return '<button data-act="tab" data-t="' + x[0] + '"' + (on === x[0] ? ' aria-current="page"' : '') + '>' + esc(t(x[1])) + '</button>';
    }).join('') + '</nav>';
  }
  function backHTML(it) {
    var h = '<p class="phr">' + hl(it.phrase, it.word) + ' <button class="hear sm" data-act="sayp" aria-label="Play">🔊</button></p>';
    if (S.mode === 'vi') h += '<p class="vi">' + esc(it.vi) + '</p>';
    h += '<p class="def">' + esc(it.def) + '</p>';
    h += '<p class="ex">' + hl(it.ex, it.word) + ' <button class="hear sm" data-act="sayx" aria-label="Play">🔊</button></p>';
    if (S.mode === 'vi') h += '<p class="exvi">' + esc(it.exVi) + '</p>';
    return h;
  }

  /* ================= Tab Thẻ: phiên học bằng flashcard ================= */
  function openStudy(extra) {
    var quota = Math.max(0, S.npd - newToday()) + (extra || 0);
    var due = shuffle(dueIds()).slice(0, 40), lids = {}, fresh = [];
    due.forEach(function (id) { lids[lessonOf(id)] = 1; });
    return Promise.all(Object.keys(lids).map(loadLesson)).then(function () {
      var chain = Promise.resolve();
      allLessonMetas().forEach(function (m) {
        chain = chain.then(function () {
          if (fresh.length >= quota) return null;
          return loadLesson(m.id).then(function (L) {
            L.items.forEach(function (it) { if (fresh.length < quota && !S.prog[it.id]) fresh.push(it); });
          });
        });
      });
      return chain;
    }).then(function () {
      var q = due.map(itemById).filter(Boolean).map(function (it) { return { it: it, isNew: false }; })
        .concat(fresh.map(function (it) { return { it: it, isNew: true }; }));
      if (!q.length && extra) { toast(t('no_more')); return; }
      go('study', { q: q, i: 0, flip: false, done: 0 });
      frontSpeak();
    }).catch(function () {
      if (cur) toast(t('load_fail')); else app.innerHTML = '<p class="note">' + esc(t('load_fail')) + '</p>';
    });
  }
  function frontSpeak() {
    var c = cur && cur.name === 'study' && cur.q[cur.i];
    if (!c) return;
    if (c.isNew) speak(c.it.word, function () { speak(c.it.phrase); }); else speak(c.it.word);
  }
  function studyHTML() {
    var n = cur.q.length, h = headerHTML();
    if (cur.i >= n) {
      h += '<section class="empty"><div class="bigmark">✓</div><h2 class="title">' + esc(t(cur.done ? 'done_title' : 'none_title')) + '</h2><p class="sub">' +
        esc(cur.done ? t('done_sub', cur.done) : t('none_sub')) + '</p>' +
        '<button class="btn" data-act="more">' + esc(t('more_new', 5)) + '</button><button class="btn alt" data-act="tab" data-t="practice">' + esc(t('tab_practice')) + '</button></section>';
      return h + tabsHTML('study');
    }
    var c = cur.q[cur.i], it = c.it, back = c.isNew || cur.flip, on = !!S.star[it.id];
    h += '<div class="sprog"><div class="prog"><i style="width:' + Math.round(cur.i / n * 100) + '%"></i></div><span class="cnt">' + (cur.i + 1) + '/' + n + '</span></div>';
    h += '<article class="wcard"><div class="wtag"><span>' + esc(t(c.isNew ? 'new_word' : 'review_card')) + '</span>' +
      '<button class="star' + (on ? ' on' : '') + '" data-act="star" aria-label="Hard">' + (on ? '★' : '☆') + '</button></div>';
    h += '<div class="word">' + esc(it.word) + '</div><button class="hear" data-act="sayw">' + esc(t('listen')) + '</button>';
    if (back) h += '<div class="rule"></div>' + backHTML(it);
    h += '</article>';
    if (!back) h += '<button class="btn" data-act="flip">' + esc(t('show_answer')) + '</button>';
    else if (c.isNew) h += '<button class="btn" data-act="learnnew">' + esc(t('got_it')) + '</button>';
    else h += '<div class="btns2"><button class="btn alt no" data-act="forgot">' + esc(t('forgot')) + '</button><button class="btn" data-act="know">' + esc(t('know')) + '</button></div>';
    return h + tabsHTML('study');
  }
  function studyNext() {
    cur.i++; cur.flip = false; render(); window.scrollTo(0, 0); frontSpeak();
  }

  /* ================= Tab Luyện ================= */
  function practiceHTML() {
    var due = dueIds().length, h = headerHTML();
    h += '<h2 class="title">' + esc(t('practice_title')) + '</h2><p class="sub">' + esc(t('practice_sub')) + '</p>';
    h += '<button class="tile' + (due ? ' hot' : '') + '" data-act="review"><span class="tx"><b>' + esc(t('reflex_due')) + '</b><span>' + esc(due ? t('due_n', due) : t('due_none')) +
      '</span></span><span class="badge">' + due + '</span></button>';
    h += '<div class="sec">' + esc(t('lessons')) + '</div>';
    (IDX ? IDX.levels : []).forEach(function (lv) {
      h += '<div class="lvl"><span>' + esc(lv.id) + '</span><small>' + esc(lv.name[S.mode] || lv.name.en) + '</small></div>';
      if (!lv.lessons.length) { h += '<p class="note">' + esc(t('soon')) + '</p>'; return; }
      lv.lessons.forEach(function (m) {
        h += '<button class="tile" data-act="open" data-id="' + esc(m.id) + '"><span class="tx"><b>' + esc(m.title[S.mode] || m.title.en) + '</b><span>' +
          esc(m.desc[S.mode] || m.desc.en) + '</span></span><span class="end">' + learnedIn(m.id) + '/' + m.count + '</span></button>';
      });
    });
    return h + tabsHTML('practice');
  }
  function lessonMeta(id) { var r = null; allLessonMetas().forEach(function (m) { if (m.id === id) r = m; }); return r; }
  function stepTile(act, title, sub, done, locked) {
    return '<button class="tile" data-act="' + act + '"><span class="tx"><b>' + esc(title) + '</b><span>' + esc(locked ? t('locked_reflex') : sub) +
      '</span></span>' + (done ? '<span class="tick">✓</span>' : '<span class="end">' + (locked ? '🔒' : '›') + '</span>') + '</button>';
  }
  function lessonHTML() {
    var L = cur.L, m = lessonMeta(L.id), n = L.items.length;
    var h = '<div class="bar"><button class="x" data-act="tab" data-t="practice" aria-label="Back">←</button><span class="cnt">' + esc(L.level) + '</span></div>';
    h += '<h2 class="title">' + esc(m.title[S.mode] || m.title.en) + '</h2><p class="sub">' + esc(m.desc[S.mode] || m.desc.en) + ' · ' + learnedIn(L.id) + '/' + n + '</p><div class="steps">';
    h += stepTile('dialogue', t('step_dialogue'), t('step_dialogue_s', L.dialogue.length), lessonDone(L.id, 'dialogue'));
    h += stepTile('fill', t('step_fill'), t('step_fill_s', N_FILL), lessonDone(L.id, 'fill'));
    h += stepTile('build', t('step_build'), t('step_build_s', N_BUILD), lessonDone(L.id, 'build'));
    h += stepTile('match', t('step_match'), t('step_match_s'), lessonDone(L.id, 'match'));
    h += stepTile('reflex', t('step_reflex'), t('step_reflex_s'), !!(S.best[L.id]), !reflexOpen(L.id));
    return h + '</div>';
  }

  /* ================= Tab Từ ================= */
  function wstatus(id) { var p = S.prog[id]; if (!p) return 'new'; return p.box >= 3 ? 'known' : 'learning'; }
  function allItems() {
    var a = [];
    allLessonMetas().forEach(function (m) { if (LES[m.id]) LES[m.id].items.forEach(function (it) { a.push(it); }); });
    return a;
  }
  function wlistHTML() {
    var q = String(cur.qs || '').toLowerCase().trim();
    var out = allItems().filter(function (it) {
      if (cur.f === 'star') { if (!S.star[it.id]) return false; }
      else if (cur.f !== 'all' && wstatus(it.id) !== cur.f) return false;
      return !q || (it.word + ' ' + it.phrase + ' ' + it.vi).toLowerCase().indexOf(q) >= 0;
    });
    var h = '<p class="note">' + esc(t('words_count', out.length)) + '</p>';
    out.slice(0, 150).forEach(function (it) {
      var open = cur.open === it.id, id = esc(it.id);
      h += '<div class="wrow' + (open ? ' open' : '') + '"><button class="whead" data-act="wopen" data-id="' + id + '"><span class="dot ' + wstatus(it.id) + '"></span><b>' + esc(it.word) +
        '</b><span class="wp">' + esc(it.phrase) + '</span>' + (S.star[it.id] ? '<span class="st">★</span>' : '') + '</button>';
      if (open) h += '<div class="wbody">' + backHTML(it) + '<button class="hear" data-act="wstar" data-id="' + id + '">' + (S.star[it.id] ? '★' : '☆') + ' ' + esc(t('f_star').replace('★ ', '')) + '</button></div>';
      h += '</div>';
    });
    if (out.length > 150) h += '<p class="note">' + esc(t('words_more')) + '</p>';
    return h;
  }
  function wordsHTML() {
    var h = headerHTML();
    h += '<input id="wq" class="search" type="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="' + esc(t('search')) + '" value="' + esc(cur.qs) + '">';
    h += '<div class="filters">';
    ['all', 'new', 'learning', 'known', 'star'].forEach(function (f) {
      h += '<button data-act="wf" data-f="' + f + '" aria-pressed="' + (cur.f === f) + '">' + esc(t('f_' + (f === 'all' ? 'all' : f))) + '</button>';
    });
    h += '</div><div id="wlist">' + wlistHTML() + '</div>';
    return h + tabsHTML('words');
  }
  function openWords() {
    return Promise.all(allLessonMetas().map(function (m) { return loadLesson(m.id); })).then(function () {
      go('words', { f: 'all', qs: '', open: null });
    }).catch(function () { toast(t('load_fail')); });
  }

  /* ================= Cài đặt ================= */
  function settingsHTML() {
    var h = '<div class="bar"><button class="x" data-act="tab" data-t="study" aria-label="Back">←</button><span class="cnt">' + esc(t('settings')) + '</span></div>';
    var vs = enVoices(), cv = currentVoice();
    h += '<div class="row"><label for="voice">' + esc(t('voice')) + '</label><select id="voice"' + (vs.length ? '' : ' disabled') + '>';
    if (!vs.length) h += '<option>—</option>';
    vs.forEach(function (v) { h += '<option value="' + esc(v.name) + '"' + (cv && cv.name === v.name ? ' selected' : '') + '>' + esc(voiceLabel(v)) + '</option>'; });
    h += '</select><button class="sq" data-act="test" aria-label="Play">▶</button></div>';
    if (!vs.length) h += '<p class="note">' + esc(t('no_voice')) + '</p>';
    h += '<div class="sec">' + esc(t('speed')) + '</div><div class="speeds">';
    ['f', 'n', 's', 'v'].forEach(function (k) { h += '<button data-act="speed" data-k="' + k + '" aria-pressed="' + (S.speed === k) + '">' + esc(t('s_' + k)) + '</button>'; });
    h += '</div><div class="sec">' + esc(t('new_per_day')) + '</div><div class="speeds five">';
    [3, 5, 10, 15, 20].forEach(function (k) { h += '<button data-act="npd" data-k="' + k + '" aria-pressed="' + (S.npd === k) + '">' + k + '</button>'; });
    h += '</div><div class="sec">' + esc(t('learned')) + '</div><p class="big">' + learnedTotal() + ' <small>/ 3000</small></p><p class="note">' + esc(t('points_today')) + ': ' + todayScore() + '</p>';
    h += '<div class="foot"><button class="link" data-act="export">' + esc(t('backup')) + '</button><button class="link" data-act="import">' + esc(t('restore')) + '</button></div>';
    return h + '<p class="note">' + esc(t('version', APP_VERSION)) + '</p>';
  }

  /* ================= Hội thoại ================= */
  function dialogueHTML() {
    var L = cur.L;
    var h = '<div class="bar"><button class="x" data-act="exit" aria-label="Close">✕</button><div class="prog"><i style="width:0%"></i></div></div>';
    h += '<h2 class="title">' + esc(t('step_dialogue')) + '</h2><p class="sub"></p>';
    L.dialogue.forEach(function (d, i) {
      h += '<button class="line' + (i % 2 ? ' b' : '') + (cur.on === i ? ' on' : '') + '" data-act="dline" data-i="' + i + '"><span class="who">' + (i % 2 ? 'B' : 'A') + '</span><span class="t">' + esc(d.en) +
        (S.mode === 'vi' ? '<small>' + esc(d.vi) + '</small>' : '') + '</span></button>';
    });
    h += '<button class="btn alt" data-act="dplay">' + esc(t('play_all')) + '</button><button class="btn" data-act="ddone">' + esc(t('done')) + '</button>';
    return h;
  }
  function playDialogue(i) {
    var L = cur.L;
    if (i >= L.dialogue.length) { cur.on = -1; render(); return; }
    cur.on = i; render();
    speak(L.dialogue[i].en, function () { if (cur && cur.name === 'dialogue') playDialogue(i + 1); });
  }

  /* ================= Điền chỗ trống ================= */
  function buildFill(L) {
    return pickN(L.items, N_FILL).map(function (it) {
      var g = gapOf(it), start = g.before.trim() === '';
      var others = shuffle(L.items.filter(function (x) { return x.id !== it.id && x.word.toLowerCase() !== g.form.toLowerCase(); })).slice(0, 3).map(function (x) { return x.word; });
      var opts = shuffle([g.form.toLowerCase()].concat(others)).map(function (w) { return cap(w, start); });
      return { it: it, g: g, opts: opts, ans: cap(g.form.toLowerCase(), start), res: null };
    });
  }
  function fillHTML() {
    var Q = cur.qs[cur.i], n = cur.qs.length;
    var h = barHTML(cur.i / n * 100, (cur.i + 1) + '/' + n);
    h += '<h2 class="title">' + esc(t('fill_title')) + '</h2>';
    h += '<p class="q">' + esc(Q.g.before) + '<span class="gap">' + (Q.res ? esc(Q.ans) : '&nbsp;&nbsp;&nbsp;') + '</span>' + esc(Q.g.after) + '</p>';
    h += '<p class="hint">' + esc(hintOf(Q.it)) + '</p><div class="opts">';
    Q.opts.forEach(function (o, k) {
      var cls = 'opt';
      if (Q.res) { if (o === Q.ans) cls += ' ok'; else if (o === Q.res.pick) cls += ' no'; }
      h += '<button class="' + cls + '" data-act="fopt" data-k="' + k + '"' + (Q.res ? ' disabled' : '') + '>' + esc(o) + '</button>';
    });
    h += '</div>';
    if (Q.res) {
      h += '<div class="fb ' + (Q.res.ok ? 'ok' : 'no') + '">' + esc(Q.res.ok ? t('correct') : t('wrong')) + '<small>' + esc(Q.it.ex) + '</small></div>' +
        '<button class="btn" data-act="fnext">' + esc(cur.i === n - 1 ? t('finish') : t('next')) + '</button>';
    }
    return h;
  }

  /* ================= Ghép câu ================= */
  function buildBuild(L) {
    return pickN(L.items, N_BUILD).map(function (it) {
      var toks = it.ex.split(/\s+/);
      return { it: it, toks: toks, order: shuffle(toks.map(function (_, i) { return i; })), placed: [], res: null };
    });
  }
  function buildHTML() {
    var Q = cur.qs[cur.i], n = cur.qs.length;
    var h = barHTML(cur.i / n * 100, (cur.i + 1) + '/' + n);
    h += '<h2 class="title">' + esc(t('build_title')) + '</h2><p class="hint">' + esc(hintOf(Q.it)) + '</p>';
    h += '<div class="slot' + (cur.bad ? ' bad' : '') + '">';
    Q.placed.forEach(function (ti, k) { h += '<button class="chip" data-act="bunput" data-k="' + k + '"' + (Q.res ? ' disabled' : '') + '>' + esc(Q.toks[ti]) + '</button>'; });
    h += '</div><div class="tray">';
    Q.order.forEach(function (ti) { h += '<button class="chip' + (Q.placed.indexOf(ti) >= 0 ? ' used' : '') + '" data-act="bput" data-t="' + ti + '"' + (Q.res ? ' disabled' : '') + '>' + esc(Q.toks[ti]) + '</button>'; });
    h += '</div>';
    if (Q.res) {
      h += '<div class="fb ' + (Q.res.ok ? 'ok' : 'no') + '">' + esc(Q.res.ok ? t('correct') : t('wrong')) + '<small>' + esc(Q.it.ex) + '</small></div>' +
        '<button class="btn" data-act="bnext">' + esc(cur.i === n - 1 ? t('finish') : t('next')) + '</button>';
    } else if (!Q.placed.length) h += '<p class="note" style="text-align:center">' + esc(t('build_hint')) + '</p>';
    return h;
  }
  function buildCheck() {
    var Q = cur.qs[cur.i];
    if (Q.placed.length !== Q.toks.length) return;
    var got = Q.placed.map(function (i) { return Q.toks[i].toLowerCase(); }).join(' ');
    var ok = got === Q.it.ex.toLowerCase();
    if (!ok && cur.tries < 1) {
      cur.tries++; cur.bad = true; render();
      later(function () { cur.bad = false; Q.placed = []; render(); }, 600);
      return;
    }
    Q.res = { ok: ok && cur.tries === 0 };
    Q.placed = Q.toks.map(function (_, i) { return i; }).sort(function (a, b) { return a - b; });
    rec(Q.it.id, Q.res.ok);
    if (Q.res.ok) { cur.ok++; addScore(8); }
    render();
    speak(Q.it.ex);
  }

  /* ================= Lật thẻ ================= */
  function setupMatchPhrase(cur) {
    var it = cur.items[cur.pi], words = it.phrase.split(/\s+/);
    cur.words = words;
    cur.cards = shuffle(words.concat(words).map(function (w, i) { return { w: w, i: i }; })).map(function (c) { return { w: c.w, st: 'down' }; });
    cur.first = -1; cur.lock = false; cur.phase = 'flip'; cur.placed = []; cur.order = shuffle(words.map(function (_, i) { return i; }));
    if (words.length > 1 && cur.order.join() === words.map(function (_, i) { return i; }).join()) cur.order.reverse();
    cur.shown = false;
  }
  function matchHTML() {
    var n = cur.items.length, it = cur.items[cur.pi], words = cur.words;
    var h = barHTML(cur.pi / n * 100, t('turns', cur.turns));
    h += '<h2 class="title">' + esc(t('match_title')) + '</h2><p class="sub">' + esc(t('phrase_of', cur.pi + 1, n, words.length)) + '</p>';
    if (cur.phase === 'flip') {
      h += '<div class="mm" style="grid-template-columns:repeat(' + words.length + ',1fr)">';
      cur.cards.forEach(function (c, i) {
        var cls = 'mc' + (c.st === 'up' ? ' up' : c.st === 'done' ? ' done' : '');
        h += '<button class="' + cls + '" data-act="mcard" data-i="' + i + '"' + (c.st === 'down' ? '' : ' disabled') + '>' + (c.st === 'down' ? '?' : esc(c.w)) + '</button>';
      });
      h += '</div>';
    } else {
      h += '<p class="hint">' + esc(t('order_title')) + '</p><div class="slot' + (cur.bad ? ' bad' : '') + '">';
      cur.placed.forEach(function (wi, k) { h += '<button class="chip" data-act="mput_" data-k="' + k + '"' + (cur.shown ? ' disabled' : '') + '>' + esc(words[wi]) + '</button>'; });
      h += '</div><div class="tray">';
      cur.order.forEach(function (wi) { h += '<button class="chip' + (cur.placed.indexOf(wi) >= 0 ? ' used' : '') + '" data-act="mput" data-w="' + wi + '"' + (cur.shown ? ' disabled' : '') + '>' + esc(words[wi]) + '</button>'; });
      h += '</div>';
      if (cur.shown) {
        h += '<div class="fb ok">' + esc(t('correct')) + '<small>' + esc(it.phrase) + '</small></div>' + meaningHTML(it) +
          '<button class="btn" data-act="mnext">' + esc(cur.pi === n - 1 ? t('finish') : t('next')) + '</button>';
      }
    }
    return h;
  }
  function flipCard(i) {
    if (cur.lock || cur.phase !== 'flip' || cur.cards[i].st !== 'down') return;
    cur.cards[i].st = 'up';
    speak(cur.cards[i].w);
    if (cur.first < 0) { cur.first = i; render(); return; }
    var a = cur.first, b = i;
    cur.first = -1; cur.turns++;
    if (cur.cards[a].w === cur.cards[b].w) {
      cur.cards[a].st = 'done'; cur.cards[b].st = 'done';
      render();
      if (cur.cards.every(function (c) { return c.st === 'done'; })) later(function () { cur.phase = 'order'; render(); }, 700);
    } else {
      cur.lock = true; render();
      later(function () { cur.cards[a].st = 'down'; cur.cards[b].st = 'down'; cur.lock = false; render(); }, 900);
    }
  }
  function matchOrderCheck() {
    if (cur.placed.length !== cur.words.length) return;
    var ok = cur.placed.every(function (wi, k) { return cur.words[wi] === cur.words[k]; });
    if (ok) { cur.shown = true; render(); speak(cur.items[cur.pi].phrase); return; }
    cur.bad = true; render();
    later(function () { cur.bad = false; cur.placed = []; render(); }, 600);
  }

  /* ================= Reflex ================= */
  function reflexQuestions(items) {
    var pool = items.slice().sort(function (a, b) {
      var pa = S.prog[a.id] ? S.prog[a.id].box : 0, pb = S.prog[b.id] ? S.prog[b.id].box : 0;
      return pa - pb || Math.random() - 0.5;
    }).slice(0, N_REFLEX);
    pool = shuffle(pool);
    var half = Math.ceil(pool.length / 2);
    return pool.map(function (it, i) {
      var L = LES[lessonOf(it.id)], q = { it: it, type: i < half ? 'pick' : 'type', done: false };
      if (q.type === 'pick') {
        var others = shuffle(L.items.filter(function (x) { return x.id !== it.id; })).slice(0, 3).map(function (x) { return x.phrase; });
        q.opts = shuffle([it.phrase].concat(others)); q.ans = it.phrase;
      } else if (S.mode === 'vi') q.ans = it.phrase;
      else { q.g = gapOf(it); q.ans = q.g.form; }
      return q;
    });
  }
  function reflexSecs(q) {
    var base = q.type === 'pick' ? T_PICK : (S.mode === 'vi' ? T_TYPE_VI : T_TYPE_EN);
    return base * (q.type === 'pick' ? S.adj.p : S.adj.t);
  }
  function reflexHTML() {
    var q = cur.q, n = cur.qs.length, it = q.it;
    var h = barHTML(cur.i / n * 100, t('score', cur.score) + (cur.streak > 1 ? ' · ' + t('streak', cur.streak) : ''));
    h += '<span class="stage">' + esc(q.type === 'pick' ? t('stage_pick') : t(S.mode === 'vi' ? 'stage_type_vi' : 'stage_type_en')) + '</span>';
    h += '<div class="timer"><i></i></div>';
    if (q.type === 'pick') {
      h += '<p class="hint">' + esc(t(S.mode === 'vi' ? 'pick_prompt_vi' : 'pick_prompt_en')) + '</p><p class="q">' + esc(S.mode === 'vi' ? it.vi : it.def) + '</p><div class="opts one">';
      q.opts.forEach(function (o, k) {
        var cls = 'opt';
        if (q.done) { if (o === q.ans) cls += ' ok'; else if (q.given === o) cls += ' no'; }
        h += '<button class="' + cls + '" data-act="ropt" data-k="' + k + '"' + (q.done ? ' disabled' : '') + '>' + esc(o) + '</button>';
      });
      h += '</div>';
    } else {
      if (S.mode === 'vi') h += '<p class="q">' + esc(it.vi) + '</p>';
      else h += '<p class="q">' + esc(q.g.before) + '<span class="gap">' + (q.done ? esc(q.ans) : '&nbsp;&nbsp;&nbsp;') + '</span>' + esc(q.g.after) + '</p><p class="hint">' + esc(it.def) + '</p>';
      h += '<input class="tin" id="tin" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="' + esc(t('typehere')) + '"' + (q.done ? ' disabled value="' + esc(q.given || '') + '"' : '') + '>';
      if (!q.done) h += '<button class="btn" data-act="rcheck">' + esc(t('check')) + '</button>';
    }
    if (q.done) {
      h += '<div class="fb ' + (q.ok ? 'ok' : 'no') + '">' + esc(q.ok ? t('correct') : (q.timeout ? t('time_up') : t('wrong'))) + (q.ok ? '' : '<small>' + esc(t('answer', q.ans)) + '</small>') + '<small>' + esc(it.ex) + '</small></div>';
      if (!q.ok) h += '<button class="btn" data-act="rnext">' + esc(cur.i === n - 1 ? t('finish') : t('next')) + '</button>';
    }
    return h;
  }
  function afterReflexRender() {
    var q = cur.q;
    if (q.type === 'type') { var el = $('#tin'); if (el) try { el.focus(); } catch (e) { /* bỏ qua */ } }
    if (!q.t0) startTimer();
  }
  function startTimer() {
    var q = cur.q, secs = reflexSecs(q), tok = cur;
    q.t0 = performance.now(); q.secs = secs;
    (function tick() {
      if (cur !== tok || cur.q !== q || q.done) return;
      var f = 1 - (performance.now() - q.t0) / (secs * 1000), bar = $('.timer'), fill = $('.timer i');
      if (f <= 0) { if (fill) fill.style.transform = 'scaleX(0)'; reflexAnswer(false, '', true); return; }
      if (fill) fill.style.transform = 'scaleX(' + f.toFixed(3) + ')';
      if (bar) bar.classList.toggle('low', f < 0.3);
      raf = requestAnimationFrame(tick);
    })();
  }
  function reflexAnswer(ok, given, timeout) {
    var q = cur.q;
    if (q.done) return;
    q.done = true; q.ok = ok; q.given = given; q.timeout = !!timeout;
    var left = Math.max(0, 1 - (performance.now() - q.t0) / (q.secs * 1000));
    var key = q.type === 'pick' ? 'p' : 't';
    if (ok) {
      cur.correct++; cur.streak++; cur.maxStreak = Math.max(cur.maxStreak, cur.streak);
      cur.score += 10 + Math.round(5 * left);
      if (left > 0.5) S.adj[key] = Math.max(0.6, S.adj[key] * 0.92);
    } else {
      cur.streak = 0;
      S.adj[key] = Math.min(1.5, S.adj[key] * 1.08);
    }
    rec(q.it.id, ok);
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    render();
    speak(q.it.phrase);
    if (ok) later(function () { reflexNext(); }, 900);
  }
  function reflexNext() {
    if (cur.i >= cur.qs.length - 1) { finishReflex(); return; }
    cur.i++; cur.q = cur.qs[cur.i]; render();
  }
  function finishReflex() {
    var key = cur.lid || 'review';
    addScore(cur.score);
    var prev = S.best[key] || 0;
    S.best[key] = Math.max(prev, cur.score); save();
    stopSpeech();
    go('result', {
      kind: 'reflex', title: t('reflex_title'), back: cur.back, lid: cur.lid, again: cur.again,
      stats: [[cur.correct + '/' + cur.qs.length, t('r_correct')], [cur.score, t('r_score')], [cur.maxStreak, t('r_streak')]],
      best: S.best[key], stars: cur.correct / cur.qs.length >= 0.9 ? 3 : cur.correct / cur.qs.length >= 0.6 ? 2 : 1
    });
  }
  function startReflexWith(items, lid, back, again) {
    var qs = reflexQuestions(items);
    if (!qs.length) { toast(t('nothing_due')); return; }
    go('reflex', { qs: qs, i: 0, q: qs[0], score: 0, correct: 0, streak: 0, maxStreak: 0, lid: lid, back: back, again: again });
  }
  function startReflex(lid) {
    loadLesson(lid).then(function (L) {
      startReflexWith(L.items, lid, 'lesson', function () { startReflex(lid); });
    }).catch(function () { toast(t('load_fail')); });
  }
  function startReview() {
    var ids = dueIds();
    if (!ids.length) { toast(t('nothing_due')); return; }
    var lids = {};
    ids.forEach(function (id) { lids[lessonOf(id)] = 1; });
    Promise.all(Object.keys(lids).map(loadLesson)).then(function () {
      var items = ids.map(itemById).filter(Boolean);
      startReflexWith(items, null, 'practice', startReview);
    }).catch(function () { toast(t('load_fail')); });
  }

  /* ================= Kết quả ================= */
  function resultHTML() {
    var h = '<h2 class="title" style="text-align:center;margin-top:24px">' + esc(t('result_title')) + '</h2><div class="stars">' + '⭐'.repeat(cur.stars) + '<span style="opacity:.25">' + '⭐'.repeat(3 - cur.stars) + '</span></div>';
    h += '<div class="stats">' + cur.stats.map(function (s) { return '<div><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>'; }).join('') + '</div>';
    if (cur.best != null) h += '<p class="note" style="text-align:center">' + esc(t('r_best')) + ': ' + esc(cur.best) + '</p>';
    if (cur.again) h += '<button class="btn" data-act="again">' + esc(t('again')) + '</button>';
    h += '<button class="btn alt" data-act="' + (cur.back === 'lesson' ? 'lessonback' : 'practice') + '">' + esc(cur.back === 'lesson' ? t('lesson') : t('back')) + '</button>';
    return h;
  }
  function finishSimple(kind, title, stats, stars, again) {
    stopSpeech();
    go('result', { kind: kind, title: title, back: 'lesson', lid: cur.L.id, stats: stats, stars: stars, again: again });
  }

  /* ================= Mở bài và bắt đầu từng phần ================= */
  function openLesson(id) {
    loadLesson(id).then(function (L) { go('lesson', { L: L }); }).catch(function () { toast(t('load_fail')); });
  }
  function backToLesson() { var L = cur.L || LES[cur.lid]; if (L) go('lesson', { L: L }); else go('practice'); }
  function startFill() {
    var L = cur.L; go('fill', { L: L, qs: buildFill(L), i: 0, ok: 0 });
  }
  function startBuild() {
    var L = cur.L; go('build', { L: L, qs: buildBuild(L), i: 0, ok: 0, tries: 0, bad: false });
  }
  function startMatch() {
    var L = cur.L;
    var pool = L.items.filter(function (it) { var n = it.phrase.split(/\s+/); return n.length >= 3 && n.length <= 4; });
    var st = { L: L, items: pickN(pool, N_MATCH), pi: 0, turns: 0, ideal: 0 };
    st.ideal = st.items.reduce(function (s, it) { return s + it.phrase.split(/\s+/).length; }, 0);
    setupMatchPhrase(st);
    go('match', st);
  }

  /* ================= Sao lưu ================= */
  function exportData() {
    var blob = new Blob([JSON.stringify({ app: 'vocabulary', version: 1, exportedAt: new Date().toISOString(), data: S }, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'vocabulary-progress-' + dayKey() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    toast(t('exported'));
  }
  function importData(file) {
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var o = JSON.parse(rd.result), d = o && o.data;
        if (!o || o.app !== 'vocabulary' || !d || typeof d.prog !== 'object') throw new Error('format');
        Object.keys(d.prog).forEach(function (id) {
          var p = d.prog[id];
          if (!p || typeof p.box !== 'number' || typeof p.due !== 'number') return;
          var q = S.prog[id];
          if (!q || (p.seen || 0) > (q.seen || 0)) S.prog[id] = { box: p.box, due: p.due, seen: p.seen || 1 };
        });
        Object.keys(d.les || {}).forEach(function (id) { Object.keys(d.les[id] || {}).forEach(function (k) { if (d.les[id][k] === true) markLesson(id, k); }); });
        Object.keys(d.star || {}).forEach(function (k) { if (d.star[k]) S.star[k] = 1; });
        Object.keys(d.best || {}).forEach(function (k) { if (typeof d.best[k] === 'number') S.best[k] = Math.max(S.best[k] || 0, d.best[k]); });
        save(); toast(t('restored')); openStudy();
      } catch (e) { toast(t('bad_file')); }
    };
    rd.readAsText(file);
  }

  /* ================= Sự kiện ================= */
  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    var a = el.getAttribute('data-act'), Q, k;
    switch (a) {
      case 'mode': S.mode = el.getAttribute('data-m') === 'vi' ? 'vi' : 'en'; save(); render(); break;
      case 'speed': S.speed = el.getAttribute('data-k'); save(); render(); break;
      case 'npd': S.npd = Number(el.getAttribute('data-k')) || 5; save(); render(); break;
      case 'test': speak('Hello! Have a nice day.'); break;
      case 'settings': go('settings'); break;
      case 'tab':
        k = el.getAttribute('data-t');
        if (k === 'study') openStudy(); else if (k === 'words') openWords(); else go('practice');
        break;
      case 'review': startReview(); break;
      case 'open': openLesson(el.getAttribute('data-id')); break;
      case 'export': exportData(); break;
      case 'import': $('#importFile').click(); break;
      case 'practice': go('practice'); break;
      case 'more': openStudy(5); break;
      case 'sayw': speak(cur.q[cur.i].it.word); break;
      case 'sayp': speak((cur.q ? cur.q[cur.i].it : itemById(cur.open)).phrase); break;
      case 'sayx': speak((cur.q ? cur.q[cur.i].it : itemById(cur.open)).ex); break;
      case 'star': {
        var sid = cur.q[cur.i].it.id;
        if (S.star[sid]) delete S.star[sid]; else S.star[sid] = 1;
        save(); render(); break;
      }
      case 'flip': cur.flip = true; render(); speak(cur.q[cur.i].it.phrase); break;
      case 'learnnew': {
        var nid = cur.q[cur.i].it.id;
        S.prog[nid] = { box: 1, due: Date.now() + DAY, seen: 1 };
        newToday(); S.nw.n++; cur.done++; addScore(5); save(); studyNext(); break;
      }
      case 'know': {
        var kc = cur.q[cur.i];
        if (kc.again) { S.prog[kc.it.id].due = Date.now() + DAY; save(); } else rec(kc.it.id, true);
        cur.done++; addScore(3); studyNext(); break;
      }
      case 'forgot': {
        var fc = cur.q[cur.i];
        if (!fc.again) { rec(fc.it.id, false); cur.q.push({ it: fc.it, isNew: false, again: true }); }
        else { S.prog[fc.it.id].due = Date.now() + DAY; save(); }
        studyNext(); break;
      }
      case 'wf': cur.f = el.getAttribute('data-f'); cur.open = null; render(); break;
      case 'wopen': {
        var wid = el.getAttribute('data-id');
        cur.open = cur.open === wid ? null : wid;
        $('#wlist').innerHTML = wlistHTML();
        if (cur.open) speak(itemById(wid).word);
        break;
      }
      case 'wstar': {
        var xid = el.getAttribute('data-id');
        if (S.star[xid]) delete S.star[xid]; else S.star[xid] = 1;
        save(); $('#wlist').innerHTML = wlistHTML(); break;
      }
      case 'exit': if (cur.name === 'reflex' && cur.back === 'practice') go('practice'); else backToLesson(); break;
      case 'lessonback': backToLesson(); break;
      case 'again': if (cur.again) cur.again(); break;
      case 'dialogue': go('dialogue', { L: cur.L, on: -1 }); break;
      case 'dline': stopSpeech(); cur.on = Number(el.getAttribute('data-i')); render(); speak(cur.L.dialogue[cur.on].en); break;
      case 'dplay': playDialogue(0); break;
      case 'ddone': markLesson(cur.L.id, 'dialogue'); backToLesson(); break;
      case 'fill': startFill(); break;
      case 'fopt':
        Q = cur.qs[cur.i]; if (Q.res) break;
        k = Number(el.getAttribute('data-k'));
        Q.res = { ok: Q.opts[k] === Q.ans, pick: Q.opts[k] };
        rec(Q.it.id, Q.res.ok);
        if (Q.res.ok) { cur.ok++; addScore(5); }
        render(); speak(Q.it.ex);
        break;
      case 'fnext':
        if (cur.i < cur.qs.length - 1) { cur.i++; render(); window.scrollTo(0, 0); }
        else { markLesson(cur.L.id, 'fill'); finishSimple('fill', t('fill_title'), [[cur.ok + '/' + cur.qs.length, t('r_correct')]], cur.ok / cur.qs.length >= 0.9 ? 3 : cur.ok / cur.qs.length >= 0.6 ? 2 : 1, function () { startFill(); }); }
        break;
      case 'build': startBuild(); break;
      case 'bput': Q = cur.qs[cur.i]; if (Q.res || cur.bad) break; Q.placed.push(Number(el.getAttribute('data-t'))); render(); buildCheck(); break;
      case 'bunput': Q = cur.qs[cur.i]; if (Q.res || cur.bad) break; Q.placed.splice(Number(el.getAttribute('data-k')), 1); render(); break;
      case 'bnext':
        if (cur.i < cur.qs.length - 1) { cur.i++; cur.tries = 0; render(); window.scrollTo(0, 0); }
        else { markLesson(cur.L.id, 'build'); finishSimple('build', t('build_title'), [[cur.ok + '/' + cur.qs.length, t('r_correct')]], cur.ok / cur.qs.length >= 0.9 ? 3 : cur.ok / cur.qs.length >= 0.6 ? 2 : 1, function () { startBuild(); }); }
        break;
      case 'match': startMatch(); break;
      case 'mcard': flipCard(Number(el.getAttribute('data-i'))); break;
      case 'mput': if (cur.shown || cur.bad) break; cur.placed.push(Number(el.getAttribute('data-w'))); render(); matchOrderCheck(); break;
      case 'mput_': if (cur.shown || cur.bad) break; cur.placed.splice(Number(el.getAttribute('data-k')), 1); render(); break;
      case 'mnext':
        if (cur.pi < cur.items.length - 1) { cur.pi++; setupMatchPhrase(cur); render(); window.scrollTo(0, 0); }
        else {
          var extra = cur.turns - cur.ideal, stars = extra <= 3 ? 3 : extra <= 8 ? 2 : 1;
          markLesson(cur.L.id, 'match'); addScore(10 + stars * 5);
          finishSimple('match', t('match_title'), [[cur.turns, t('r_turns')], [cur.ideal, t('r_min')]], stars, function () { startMatch(); });
        }
        break;
      case 'reflex':
        if (!reflexOpen(cur.L.id)) { toast(t('locked_reflex')); break; }
        startReflex(cur.L.id); break;
      case 'ropt': Q = cur.q; if (Q.done) break; k = Number(el.getAttribute('data-k')); reflexAnswer(Q.opts[k] === Q.ans, Q.opts[k], false); break;
      case 'rcheck': submitTyped(); break;
      case 'rnext': reflexNext(); break;
    }
  });
  function submitTyped() {
    var q = cur.q, el = $('#tin');
    if (!q || q.done || !el) return;
    var v = el.value;
    reflexAnswer(norm(v) === norm(q.ans), v, false);
  }
  app.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && cur && cur.name === 'reflex' && e.target.id === 'tin') { e.preventDefault(); submitTyped(); }
  });
  app.addEventListener('input', function (e) {
    if (e.target.id === 'wq' && cur && cur.name === 'words') { cur.qs = e.target.value; cur.open = null; $('#wlist').innerHTML = wlistHTML(); }
  });
  app.addEventListener('change', function (e) {
    if (e.target.id === 'voice') { S.voice = e.target.value; save(); }
  });
  $('#importFile').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (f) importData(f); e.target.value = '';
  });
  if (syn) { try { syn.onvoiceschanged = function () { if (cur && cur.name === 'settings') render(); }; } catch (e) { /* bỏ qua */ } }

  /* ================= Cập nhật phiên bản app (service worker) ================= */
  var swReg = null, updating = false;
  function showUpdateBar(worker) {
    if ($('#updateBar')) return;
    var bar = document.createElement('div');
    bar.id = 'updateBar'; bar.setAttribute('role', 'alert');
    bar.innerHTML = '<span>' + esc(t('update_msg')) + '</span><button class="btn" type="button">' + esc(t('update')) + '</button>';
    bar.querySelector('button').addEventListener('click', function () { updating = true; worker.postMessage({ type: 'SKIP_WAITING' }); });
    document.body.appendChild(bar);
  }
  function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      swReg = reg;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing; if (!w) return;
        w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdateBar(w); });
      });
      setInterval(function () { reg.update().catch(function () {}); }, 2 * 3600 * 1000);
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (updating) location.reload(); });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && swReg) swReg.update().catch(function () {}); });
  window.addEventListener('load', initServiceWorker);

  /* ================= Khởi động ================= */
  fetchJSON('lessons/index.json').then(function (j) { IDX = j; }, function (e) {
    app.innerHTML = '<p class="note">' + esc(t('load_fail')) + '</p><p class="note">' + esc(String(e && e.message || e)) + '</p>';
    throw e;
  }).then(function () { return openStudy(); }).catch(function () { /* đã hiện thông báo */ });
})();
