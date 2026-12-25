/* 抖音电影切片 & 高清全片片单 · 前端逻辑（无依赖） */
(function () {
  'use strict';

  const D = window.DMB_DATA || { bloggers: [], movies: [] };
  const B = window.DMB_BILI || { users: [] };
  const KEY_MARKS = 'dmb_marks_v1';

  const norm = s => String(s).replace(/[《》\s:：·,，.。!！?？'()（）\-"“”‘’「」]/g, '').toLowerCase();

  // 片单去重（归一化片名）
  function dedupeMovies(list) {
    const seen = new Map(); const kept = [];
    for (const m of list) {
      const k = norm(m.t);
      if (seen.has(k)) { console.warn('[片单] 重复，已忽略:', m.t, '<->', seen.get(k)); continue; }
      seen.set(k, m.t); kept.push(m);
    }
    return kept;
  }
  const MOVIES = dedupeMovies(D.movies || []);
  const BLOGGERS = D.bloggers || [];
  const BILI = B.users || [];

  let marks = new Set();
  try { marks = new Set(JSON.parse(localStorage.getItem(KEY_MARKS) || '[]')); } catch (e) {}
  function saveMarks() { try { localStorage.setItem(KEY_MARKS, JSON.stringify([...marks])); } catch (e) {} }

  const douyinSearch = q => 'https://www.douyin.com/search/' + encodeURIComponent(q);
  const doubanSearch = q => 'https://www.douban.com/search?cat=1002&q=' + encodeURIComponent(q);
  const biliSearch = q => 'https://search.bilibili.com/all?keyword=' + encodeURIComponent(q);
  const biliUser = mid => 'https://space.bilibili.com/' + mid + '/video';
  const biliVideo = bv => 'https://www.bilibili.com/video/' + bv;

  const state = { tab: 'movie', q: '', region: '全部', sat: '全部', genre: '全部', decade: '全部', media: '全部', btype: '全部', btag: '全部', bformat: '全部' };
  let dedupResult = null;
  let dedupInput = '';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const choices = values => ['全部', ...new Set(values)].filter(Boolean);
  const matches = (key, value) => state[key] === '全部' || state[key] === value;
  const genres = m => m.g.split('·');
  const decade = m => `${Math.floor(m.y / 10) * 10}年代`;
  const series = new Set(['中国奇谭', '地球脉动', '蓝色星球2', '我在故宫修文物', '人生一串', '守护解放西', '舌尖上的中国', '我在岛屿读书']);
  const media = m => {
    if (series.has(m.t)) return '系列节目';
    if (genres(m).includes('纪录片')) return '纪录长片';
    return genres(m).includes('动画') ? '动画电影' : '真人电影';
  };
  const select = (key, label, values) => `<label>${label} <select data-filter="${key}">${choices(values).map(value =>
    `<option${state[key] === value ? ' selected' : ''}>${esc(value)}</option>`).join('')}</select></label>`;

  /* ---------- stats ---------- */
  function renderStats() {
    const segmented = BLOGGERS.filter(b => b.format === '原片分段').length;
    const biliItems = BILI.reduce((s, u) => s + u.seasons.reduce((x, se) => x + se.items.length, 0) + (u.recent ? u.recent.length : 0), 0);
    document.getElementById('stats').innerHTML = `
      <div class="stat"><b>${BLOGGERS.length}</b><span>抖音博主</span></div>
      <div class="stat"><b>${segmented}</b><span>原片分段线索</span></div>
      <div class="stat"><b>${MOVIES.length}</b><span>去重片单</span></div>
      <div class="stat"><b>${BILI.length}</b><span>B站 UP 主</span></div>
      <div class="stat"><b>${biliItems}</b><span>B站投稿样本</span></div>`;
  }

  /* ---------- 片单 ---------- */
  function filteredMovies() {
    const q = norm(state.q);
    return MOVIES.filter(m => matches('region', m.r) && matches('sat', m.s || '待评估') &&
      matches('decade', decade(m)) && matches('media', media(m)) &&
      (state.genre === '全部' || genres(m).includes(state.genre)) &&
      (!q || norm([m.t, m.g, m.k, m.c, m.y, m.r, m.release?.by].join(' ')).includes(q)));
  }
  function movieRow(m) {
    const marked = marks.has(m.t);
    return `<div class="card">
      <div class="main">
        <div class="l1"><span>${esc(m.t)}</span><span class="yr">${esc(m.y)}</span>${m.d ? `<span class="db">★${esc(m.d)}</span>` : ''}
          ${m.s ? `<span class="sat s-${esc(m.s)}">${esc(m.s)}饱和</span>` : '<span class="badge">饱和度待评估</span>'}${marked ? '<span class="done">✔ 已做</span>' : ''}</div>
        <div class="l2">${esc(m.r)} · ${esc(media(m))} · ${esc(m.g)} · ${esc(m.k)}</div>
        <div class="l3">${m.c ? `历史渠道参考：${esc(m.c)}` : '全片渠道待核验'}</div>
        ${m.release ? `<div class="l2">分段线索：${esc(m.release.by)} · ${esc(m.release.note)}</div>` : ''}
      </div>
      <div class="ops">
        <button class="primary" data-act="m-full" data-t="${esc(m.t)}">搜全片</button>
        <button data-act="m-jie" data-t="${esc(m.t)}">搜解说</button>
        <button data-act="m-db" data-t="${esc(m.t)}">豆瓣</button>
        <button data-act="m-copy" data-t="${esc(m.t)}">复制</button>
        <button class="ghost" data-act="m-mark" data-t="${esc(m.t)}">${marked ? '取消已做' : '标已做'}</button>
      </div>
    </div>`;
  }
  function movieView() {
    const arr = filteredMovies();
    const chip = (key, val, label, cls) => `<span class="chip ${cls || ''} ${state[key] === val ? 'on' : ''}" data-chip="${key}" data-v="${esc(val)}">${esc(label)}</span>`;
    const regions = choices(MOVIES.map(m => m.r)).map(x => chip('region', x, x)).join('');
    const sats = [['全部', '全部'], ['低', '低饱和'], ['中', '中饱和'], ['高', '高饱和'], ['待评估', '待评估']].map(([v, l]) => chip('sat', v, l)).join('');

    return `<div class="filters">
      <div class="searchrow">
        <input type="text" id="q" placeholder="搜索片名 / 类型 / 卖点 / 渠道 / 年份…" value="${esc(state.q)}">
        <button class="btn" data-act="export">导出 JSON</button>
      </div>
      <div class="chips"><span class="clabel">地区</span>${regions}<span class="clabel" style="margin-left:8px">饱和度</span>${sats}</div>
      <div class="chips">${select('genre', '题材', MOVIES.flatMap(genres).sort())}${select('decade', '年代', MOVIES.map(decade).sort().reverse())}${select('media', '作品形态', MOVIES.map(media))}</div>
      <div class="count">命中 <b>${arr.length}</b> / ${MOVIES.length} 部 · 已做 <b>${marks.size}</b> 部 · 点「标已做」持久保存（存浏览器本地）</div>
    </div>
    <div class="list" id="list">${arr.length ? arr.map(movieRow).join('') : '<div class="empty">没有匹配的影片，换个关键词试试</div>'}</div>
    <div class="dedup">
      <input type="text" id="dedup" placeholder="片名查重：输入片名回车，判断是否已在片单" value="${esc(dedupInput)}">
      <span class="res" id="dedupRes"></span>
    </div>`;
  }

  /* ---------- 博主 ---------- */
  function filteredBloggers() {
    const q = norm(state.q);
    return BLOGGERS.filter(b => matches('btype', b.format) &&
      (!q || norm([b.n, b.s, b.id, b.format].join(' ')).includes(q)));
  }
  const TYPE_CLS = { '原片': 'b-yuanpian', '修复': 'b-xiufu', '解说': 'b-jieshuo', '盘点': 'b-pandian', '官方': 'b-guanfang' };
  function bloggerRow(b) {
    const hasId = !!(b.id && b.id.trim());
    return `<div class="card">
      <div class="main">
        <div class="l1"><span>${esc(b.n)}</span><span class="yr">${esc(b.f)}粉</span><span class="badge ${TYPE_CLS[b.t] || ''}">${esc(b.format)}</span></div>
        <div class="l2">${esc(b.s)}</div>
        <div class="l3">${hasId ? '抖音号：' + esc(b.id) : '抖音号未收录 · 搜昵称直达主页'}</div>
        ${b.source ? `<a href="${esc(b.source)}" target="_blank" rel="noopener noreferrer">榜单来源 ↗</a>` : ''}
      </div>
      <div class="ops">
        <button class="primary" data-act="b-dy" data-n="${esc(b.n)}">${b.profile ? '抖音主页' : '抖音搜账号'}</button>
        ${['原片分段', '单片长视频', '剧集分集', '4K／老片修复'].includes(b.format) ? `<button data-act="b-full" data-n="${esc(b.n)}">站内搜全片</button>` : ''}
        <button data-act="b-copy" data-v="${esc(hasId ? b.id : b.n)}">复制${hasId ? '抖音号' : '昵称'}</button>
      </div>
    </div>`;
  }
  function bloggerView() {
    const arr = filteredBloggers();
    const chip = (key, val, label) => `<span class="chip ${state[key] === val ? 'on' : ''}" data-chip="${key}" data-v="${esc(val)}">${esc(label)}</span>`;
    const types = choices(BLOGGERS.map(b => b.format)).map(v => chip('btype', v, v)).join('');
    return `<div class="filters">
      <div class="searchrow"><input type="text" id="q" placeholder="搜索博主昵称 / 风格备注 / 抖音号…" value="${esc(state.q)}"></div>
      <div class="chips"><span class="clabel">类型</span>${types}</div>
      <div class="count">命中 <b>${arr.length}</b> / ${BLOGGERS.length} 个 · 找 M2电影同类账号，请筛「原片分段」；标签描述投稿形态，不代表每部均完整。</div>
    </div>
    <div class="list" id="list">${arr.length ? arr.map(bloggerRow).join('') : '<div class="empty">没有匹配的博主，换个关键词试试</div>'}</div>`;
  }

  /* ---------- B站 ---------- */
  function bigNote() {
    return `<div class="note">
      <b>B站投稿样本：</b>同一个账号可以有多种投稿形态。合集可能收录不同影片、剧集或预告；时长与标题不足以确认完整性、清晰度或授权。
    </div>`;
  }
  function biliView() {
    const q = norm(state.q);
    const users = BILI.filter(u => {
      if (state.btag !== '全部' && !(u.tags || []).includes(state.btag)) return false;
      if (state.bformat !== '全部' && !u.formats.includes(state.bformat)) return false;
      if (!q) return true;
      const hay = norm([u.name, u.note, ...u.tags, ...u.formats].join(' '));
      if (hay.includes(q)) return true;
      // 搜合集内片名
      return u.seasons.some(se => norm(se.title).includes(q) || se.items.some(it => norm(it.t).includes(q))) ||
        (u.recent || []).some(it => norm(it.t).includes(q));
    });
    const tags = ['全部', ...new Set(BILI.flatMap(u => u.tags || []))];
    const chips = tags.map(t => `<span class="chip ${state.btag === t ? 'on' : ''}" data-chip="btag" data-v="${esc(t)}">${esc(t)}</span>`).join('');
    const cards = users.map(u => biliCard(u, q)).join('');
    return `<div class="filters">
      <div class="searchrow"><input type="text" id="q" placeholder="搜索 UP 主 / 合集名 / 片名（如 黑镜、浴血黑帮、蓝光）…" value="${esc(state.q)}"></div>
      <div class="chips"><span class="clabel">标签</span>${chips}</div>
      <div class="chips">${select('bformat', '投稿形态', BILI.flatMap(u => u.formats))}</div>
      <div class="count">命中 <b>${users.length}</b> / ${BILI.length} 个 UP 主 · 合集与投稿样本，完整性和清晰度以原页为准</div>
    </div>
    <div id="list">${cards || '<div class="empty">没有匹配的 UP 主</div>'}</div>`;
  }
  function itemRow(it) {
    return `<div class="item"><span class="t">${esc(it.t)}</span><span class="min">${it.min ? it.min + '分钟' : ''}</span><span class="play">${it.play ? fmtPlay(it.play) : ''}</span><a class="go" href="${biliVideo(it.bvid)}" target="_blank" rel="noopener noreferrer">观看 ↗</a></div>`;
  }
  function fmtPlay(n) { return n >= 10000 ? (n / 10000).toFixed(1) + 'w' : String(n); }
  function biliCard(u, q) {
    const seasons = u.seasons || [];
    const recent = u.recent || [];
    const totalItems = seasons.reduce((s, se) => s + se.items.length, 0) + recent.length;
    const qn = norm([u.name, u.note, ...u.tags, ...u.formats].join(' ')).includes(q) ? '' : q;
    const seasonsHtml = seasons.map(se => {
      const hit = !qn || norm(se.title).includes(qn) || se.items.some(it => norm(it.t).includes(qn));
      if (!hit) return '';
      const items = se.items.filter(it => !qn || norm(se.title).includes(qn) || norm(it.t).includes(qn));
      return `<details class="season" ${qn && items.length <= 6 ? 'open' : ''}><summary><span class="caret">▸</span>${esc(se.title)} <span class="cnt">${se.total} 条 · 展示 ${items.length}</span></summary><div class="items">${items.map(itemRow).join('')}</div></details>`;
    }).join('');
    const recentMatches = recent.filter(it => !qn || norm(it.t).includes(qn));
    const recentHtml = recentMatches.length ? `<details class="season" ${qn ? 'open' : ''}><summary><span class="caret">▸</span>近期投稿样本<span class="cnt">${recentMatches.length} 条</span></summary><div class="items">${recentMatches.map(itemRow).join('')}</div></details>` : '';
    return `<div class="biliUser${q ? ' biliOpen' : ''}">
      <div class="biliHead" data-act="bili-toggle">
        <span class="arrow">▸</span>
        <span class="nm">${esc(u.name)}</span>
        <span class="fans">${u.fans != null ? fmtPlay(u.fans) + ' 粉' : '—'} · ${u.arcs || 0} 条投稿</span>
        <span class="badge ${TYPE_CLS[u.type] || ''}">${esc(u.type || '原片')}</span>
        <span class="sp"></span>
        <span class="tagline">${(u.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span>
        <a class="go" href="${biliUser(u.mid)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" style="font-size:12px">空间主页 ↗</a>
        <span class="cnt" style="font-size:11.5px;color:var(--dim);margin-left:6px">${seasons.length} 合集 / ${totalItems} 条</span>
      </div>
      <div class="biliBody">
        <div class="biliNote">投稿形态：${esc(u.formats.join(' · '))}</div>
        ${seasonsHtml}${recentHtml}
        ${!seasonsHtml && !recentHtml ? '<div class="empty" style="padding:18px 0">该 UP 主暂无可用合集条目</div>' : ''}
      </div>
    </div>`;
  }

  /* ---------- 渲染 ---------- */
  const view = document.getElementById('view');
  function render() {
    if (state.tab === 'movie') view.innerHTML = movieView();
    else if (state.tab === 'blogger') view.innerHTML = bloggerView();
    else view.innerHTML = bigNote() + biliView();
    bind();
  }
  function bind() {
    const q = document.getElementById('q');
    if (q) q.addEventListener('input', () => {
      state.q = q.value;
      if (state.tab === 'movie') renderListOnly(movieRow, filteredMovies);
      else if (state.tab === 'blogger') renderListOnly(bloggerRow, filteredBloggers);
      else { const pos = q.selectionStart; render(); const q2 = document.getElementById('q'); if (q2) { q2.focus(); q2.setSelectionRange(pos, pos); } }
    });
    const dd = document.getElementById('dedup');
    if (dd) {
      dd.addEventListener('input', () => { dedupInput = dd.value; dedupResult = null; paintDedup(); });
      dd.addEventListener('keydown', e => { if (e.key === 'Enter') { doDedup(); } });
    }
    paintDedup();
  }
  function renderListOnly(rowFn, filterFn) {
    const list = document.getElementById('list');
    if (!list) return;
    const arr = filterFn();
    list.innerHTML = arr.length ? arr.map(rowFn).join('') : `<div class="empty">没有匹配的内容</div>`;
    const cnt = document.querySelector('.count b');
    if (cnt) cnt.textContent = arr.length;
  }
  function paintDedup() {
    const el = document.getElementById('dedupRes');
    if (!el) return;
    if (!dedupResult) { el.className = 'res'; el.textContent = '回车查重'; return; }
    const k = norm(dedupInput);
    const inList = MOVIES.find(m => norm(m.t) === k);
    const inBili = BILI.some(u => u.seasons.some(se => se.items.some(it => norm(it.t).includes(k))) || (u.recent || []).some(it => norm(it.t).includes(k)));
    const markedIt = marks.has(dedupInput.trim());
    el.className = 'res ' + (inList || inBili ? 'bad' : 'ok');
    el.textContent = (inList ? `⚠ 已在片单（${inList.t} ${inList.y}，${inList.s ? inList.s + '饱和' : '饱和度待评估'}）` : '') +
      (inBili ? ' · B站有类似条目' : '') +
      (markedIt ? ' · 已标已做' : '') +
      (!inList && !inBili ? '✔ 不在片单，可作为新选题' : '') +
      (inList || inBili ? ' — 建议换片/' + '错峰' : '');
  }
  function doDedup() {
    const dd = document.getElementById('dedup');
    if (!dd) return;
    dedupInput = dd.value;
    dedupResult = norm(dedupInput) !== '';
    paintDedup();
  }

  /* ---------- 事件 ---------- */
  view.addEventListener('change', e => {
    if (!e.target.dataset.filter) return;
    state[e.target.dataset.filter] = e.target.value;
    if (state.tab === 'movie') renderListOnly(movieRow, filteredMovies);
    else render();
  });

  document.addEventListener('click', e => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      state.tab = tabBtn.dataset.tab; state.q = ''; dedupResult = null;
      document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b === tabBtn));
      render(); return;
    }
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      state[chip.dataset.chip] = chip.dataset.v;
      render(); return;
    }
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    if (act === 'bili-toggle') {
      const box = t.closest('.biliUser'); if (box) box.classList.toggle('biliOpen'); return;
    }
    if (act === 'm-full') window.open(douyinSearch(t.dataset.t + ' 完整版'), '_blank', 'noopener,noreferrer');
    else if (act === 'm-jie') window.open(douyinSearch(t.dataset.t + ' 解说'), '_blank', 'noopener,noreferrer');
    else if (act === 'm-db') window.open(doubanSearch(t.dataset.t), '_blank', 'noopener,noreferrer');
    else if (act === 'm-copy') copy(t.dataset.t);
    else if (act === 'm-mark') {
      const title = t.dataset.t;
      if (marks.has(title)) marks.delete(title); else marks.add(title);
      saveMarks(); render();
    }
    else if (act === 'b-dy') window.open(BLOGGERS.find(b => b.n === t.dataset.n)?.profile || douyinSearch(t.dataset.n), '_blank', 'noopener,noreferrer');
    else if (act === 'b-full') window.open(douyinSearch(t.dataset.n + ' 完整版'), '_blank', 'noopener,noreferrer');
    else if (act === 'b-copy') copy(t.dataset.v);
    else if (act === 'export') exportJSON();
  });

  function copy(txt) {
    try { navigator.clipboard.writeText(txt); } catch (e) {
      const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
  }
  function exportJSON() {
    const payload = {
      exportedAt: new Date().toISOString(), dataUpdatedAt: D.updatedAt,
      bloggers: BLOGGERS, movies: MOVIES.map(m => ({ ...m, marked: marks.has(m.t) })), bili: BILI,
    };
    const json = JSON.stringify(payload, null, 2);
    copy(json);
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'douyin-movie-tools-' + Date.now() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    } catch (e) {}
  }

  renderStats();
  render();
})();
