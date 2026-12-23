/* ATL 홈페이지 내장 수익분석 — 로컬 CSV 전용 (외부 요청 0 · 주문 기능 없음)
 * 계산 코어: assets/pnl-sim-core.js (window.PnlSimCore)
 * 탭: 수익분석 · 누적수익곡선·평가지표
 * T-068: 모든 입력은 공란·미선택에서 시작한다(추천값 없음).
 */
(function () {
  'use strict';
  var root = document.getElementById('atlPnl');
  if (!root || !window.PnlSimCore) return;
  var C = window.PnlSimCore;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* ── 차트 팔레트 (ATL 다크 테마) ───────────────────────────── */
  var COL = {
    pos: '#3ddc97', neg: '#ff6b6b', gold: '#f2d27a', cyan: '#6fd3f2', violet: '#b18cff',
    grid: 'rgba(255,255,255,.08)', axis: '#7d8ba1', zero: '#5b6b82'
  };

  /* ── 숫자·시간 표기 ─────────────────────────────────────────── */
  function fmtNum(v, d) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    var neg = v < 0;
    var s = Math.abs(v).toFixed(d == null ? 0 : d);
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + p.join('.');
  }
  function fmtWon(v, d) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    var s = fmtNum(Math.abs(v), d == null ? 0 : d);
    return (v > 0 ? '+' : (v < 0 ? '-' : '')) + s + '원';
  }
  function fmtCompactWon(v) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    var a = Math.abs(v), sign = v > 0 ? '+' : (v < 0 ? '-' : '');
    if (a >= 100000000) return sign + (a / 100000000).toFixed(1) + '억';
    if (a >= 10000) return sign + fmtNum(Math.round(a / 1000) / 10, 1) + '만';
    return sign + fmtNum(Math.round(a));
  }
  function fmtPct(v, d) {
    if (v === null || v === undefined || !isFinite(v)) return '—';
    return fmtNum(v, d == null ? 1 : d) + '%';
  }
  function fmtRatio(v, d) {
    if (v === null || v === undefined) return '—';
    if (!isFinite(v)) return '∞';
    return fmtNum(v, d == null ? 2 : d);
  }
  function fmtDur(sec) {
    if (sec === null || sec === undefined || !isFinite(sec)) return '—';
    if (sec < 60) return Math.round(sec) + '초';
    if (sec < 3600) return Math.round(sec / 60) + '분';
    return (sec / 3600).toFixed(1) + '시간';
  }
  function fmtDate(ms) {
    if (ms === null || ms === undefined) return '';
    var p = C.kstParts(ms);
    return p.y + '-' + (p.mo < 10 ? '0' : '') + p.mo + '-' + (p.d < 10 ? '0' : '') + p.d;
  }
  function fmtDateTime(ms) {
    if (ms === null || ms === undefined) return '—';
    var p = C.kstParts(ms);
    return fmtDate(ms) + ' ' + (p.h < 10 ? '0' : '') + p.h + ':' + (p.mi < 10 ? '0' : '') + p.mi;
  }

  /* ── 상태 ───────────────────────────────────────────────────── */
  var state = {
    view: 'analytics',
    dataset: null,          /* {name, text, parsed, isSample} */
    oneWay: 'all',
    rollingWindow: null
  };

  function tradesAll() { return state.dataset ? state.dataset.parsed.trades : []; }
  function filteredTrades() { return C.filterTrades(tradesAll(), { oneWay: state.oneWay }); }
  function capitalValue() { var el = $('#sp-capital'); return el ? C.parseNumberInput(el.value) : null; }

  /* ── 탭 ─────────────────────────────────────────────────────── */
  function setView(view) {
    state.view = view;
    $$('[data-view]', root).forEach(function (b) {
      var on = b.getAttribute('data-view') === view;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('#viewAnalytics').hidden = view !== 'analytics';
    $('#viewEquity').hidden = view !== 'equity';
    if (view === 'equity') renderEquityTab(); else renderAnalytics();
  }

  /* ── 샘플(가상 예시) — 버튼을 눌렀을 때만 사용 ────────────────── */
  function clearSampleCapital() {
    var el = $('#sp-capital'), tag = $('#sampleTagCapital');
    if (el && el.dataset.sample === '1') { el.value = ''; delete el.dataset.sample; }
    if (tag) tag.hidden = true;
  }

  function applySampleCapital(on) {
    var el = $('#sp-capital'), tag = $('#sampleTagCapital');
    if (!el) return;
    if (on) {
      el.value = String(C.SAMPLE_VALUES.initialCapital);
      el.dataset.sample = '1';
      if (tag) tag.hidden = false;
    } else if (el.dataset.sample === '1') {
      el.value = ''; delete el.dataset.sample;
      if (tag) tag.hidden = true;
    }
  }

  function toggleSample() {
    if (state.dataset && state.dataset.isSample) {
      state.dataset = null;
      clearSampleCapital();
      renderAll();
      return;
    }
    var csv = C.buildSampleCsv();
    var parsed = C.parseTrades(csv);
    state.dataset = { name: '샘플(가상 예시)', text: csv, parsed: parsed, isSample: true };
    applySampleCapital(true);
    renderAll();
  }

  /* ── 파일 불러오기 ──────────────────────────────────────────── */
  function loadCsvText(name, text, isSample) {
    var parsed = C.parseTrades(text);
    state.dataset = { name: name || 'CSV', text: text, parsed: parsed, isSample: !!isSample };
    if (!isSample) clearSampleCapital();
    renderAll();
  }

  function readFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () { loadCsvText(file.name, String(reader.result || ''), false); };
    reader.onerror = function () { setDataMetaError('파일을 읽지 못했습니다.'); };
    reader.readAsText(file, 'utf-8');
  }

  function setDataMetaError(msg) {
    var el = $('#dataMeta');
    el.innerHTML = '<span class="err">' + esc(msg) + '</span>';
  }

  function downloadText(filename, text, mime) {
    try {
      var blob = new Blob([text], { type: (mime || 'text/csv') + ';charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename; a.style.display = 'none';
      document.body.appendChild(a); a.click();
      setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 400);
    } catch (e) { setDataMetaError('다운로드를 시작하지 못했습니다.'); }
  }

  /* ── 배지 · 메타 ────────────────────────────────────────────── */
  function renderBadges() {
    var d = state.dataset;
    var sb = $('#sampleBadge'), fb = $('#fileBadge'), btn = $('#btnSample');
    if (!d) {
      sb.hidden = true; fb.hidden = true;
      btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('btn-primary');
      return;
    }
    if (d.isSample) {
      sb.hidden = false; sb.textContent = '샘플(가상 예시)';
      fb.hidden = true;
      btn.setAttribute('aria-pressed', 'true'); btn.classList.add('btn-primary');
    } else {
      sb.hidden = true;
      fb.hidden = false; fb.textContent = '📄 ' + d.name;
      btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('btn-primary');
    }
  }

  function renderMeta() {
    var d = state.dataset;
    var el = $('#dataMeta');
    if (!d) {
      el.innerHTML = '<span>데이터 없음 — CSV를 올리거나 <b>샘플(가상 예시)</b> 버튼을 누르면 화면이 채워집니다.</span>';
      return;
    }
    var p = d.parsed;
    var parts = [];
    parts.push('<span>' + (d.isSample ? '<i class="dot-sample"></i>샘플(가상 예시) — 실제 시세 아님' : '<i class="dot-ok"></i>' + esc(d.name)) + '</span>');
    parts.push('<span>전체 행 <b>' + p.rowsTotal + '</b></span>');
    parts.push('<span>거래 <b>' + p.trades.length + '</b>건</span>');
    if (p.skipped) parts.push('<span class="err">건너뜀 ' + p.skipped + '행</span>');
    if (p.warnings && p.warnings.length) parts.push('<span>경고 ' + p.warnings.length + '건</span>');
    var a = C.computeAnalytics(filteredTrades(), { initialCapital: capitalValue() });
    if (a.firstTs !== null && a.lastTs !== null) parts.push('<span>' + fmtDate(a.firstTs) + ' ~ ' + fmtDate(a.lastTs) + '</span>');
    el.innerHTML = parts.join('');
  }

  /* ── 차트 도우미 (순수 SVG) ─────────────────────────────────── */
  function emptyBox(msg) { return '<div class="empty-chart">' + esc(msg) + '</div>'; }
  function svgWrap(w, h, label, inner) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="chart-svg" role="img" aria-label="' + esc(label) + '">' + inner + '</svg>';
  }
  function yGrid(x0, x1, y, ticks, fmt) {
    var out = '';
    for (var i = 0; i < ticks.length; i++) {
      out += '<line x1="' + x0 + '" y1="' + y(ticks[i]) + '" x2="' + x1 + '" y2="' + y(ticks[i]) + '" stroke="' + COL.grid + '" stroke-width="1"/>' +
        '<text x="' + (x0 - 6) + '" y="' + (y(ticks[i]) + 4) + '" text-anchor="end" font-size="10.5" fill="' + COL.axis + '">' + esc(fmt(ticks[i])) + '</text>';
    }
    return out;
  }
  function niceTicks(min, max, n) {
    if (min === max) { min -= 1; max += 1; }
    var out = [];
    for (var i = 0; i <= n; i++) out.push(min + (max - min) * i / n);
    return out;
  }

  function lineChart(opts) {
    var w = opts.w || 800, h = opts.h || 220;
    var padL = opts.padL || 58, padR = 14, padT = 12, padB = 24;
    var vals = opts.values || [];
    if (vals.length < 1) return emptyBox(opts.empty || '표시할 데이터가 없습니다.');
    var all = vals.slice();
    if (opts.includeZero) all.push(0);
    var min = Math.min.apply(null, all), max = Math.max.apply(null, all);
    if (min === max) { min -= 1; max += 1; }
    var span = max - min; min -= span * 0.05; max += span * 0.05;
    var color = opts.color || COL.gold;
    var y = function (v) { return padT + (max - v) / (max - min) * (h - padT - padB); };
    var x = function (i) { return vals.length === 1 ? (padL + (w - padL - padR) / 2) : padL + (w - padL - padR) * i / (vals.length - 1); };
    var inner = '';
    inner += yGrid(padL, w - padR, y, niceTicks(min, max, 4), opts.yfmt || function (v) { return fmtNum(v, 0); });
    if (min < 0 && max > 0) inner += '<line x1="' + padL + '" y1="' + y(0) + '" x2="' + (w - padR) + '" y2="' + y(0) + '" stroke="' + COL.zero + '" stroke-dasharray="4 3" stroke-width="1"/>';
    var pts = vals.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); });
    if (opts.area) {
      inner += '<polygon points="' + padL + ',' + y(Math.max(min, 0)) + ' ' + pts.join(' ') + ' ' + x(vals.length - 1).toFixed(1) + ',' + y(Math.max(min, 0)) + '" fill="' + color + '" fill-opacity="0.14"/>';
    }
    inner += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round"/>';
    if (vals.length <= 60) {
      for (var i = 0; i < vals.length; i++) {
        inner += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(vals[i]).toFixed(1) + '" r="2.2" fill="' + color + '"><title>' + esc((opts.tipPrefix || '') + fmtNum(vals[i], 0)) + '</title></circle>';
      }
    }
    if (opts.labels && opts.labels.length) {
      inner += '<text x="' + padL + '" y="' + (h - 6) + '" font-size="10.5" fill="' + COL.axis + '">' + esc(opts.labels[0]) + '</text>';
      inner += '<text x="' + (w - padR) + '" y="' + (h - 6) + '" text-anchor="end" font-size="10.5" fill="' + COL.axis + '">' + esc(opts.labels[opts.labels.length - 1]) + '</text>';
    }
    return svgWrap(w, h, opts.label || 'chart', inner);
  }

  /* ── 수익분석 렌더 ──────────────────────────────────────────── */
  function kpiCard(label, value, sub, cls) {
    return '<div class="kpi ' + (cls || '') + '"><div class="k-label">' + esc(label) + '</div><div class="k-value num">' + esc(value) + '</div><div class="k-sub">' + esc(sub || '') + '</div></div>';
  }

  function renderKpis(a) {
    var box = $('#kpiGrid');
    if (!a || !a.count) {
      var labels = ['순손익', '승률', 'Profit Factor', '기대값', '손익비', '샤프', '소르티노', '칼마', '회복계수', '최대 낙폭', '최대 연속 승', '최대 연속 패', '평균 보유', '총 비용', '원웨이 실패', '총손익(차감 전)'];
      box.innerHTML = labels.map(function (l) { return kpiCard(l, '—', 'CSV 또는 샘플을 불러오면 표시'); }).join('');
      return;
    }
    var clsNet = a.netPnl > 0 ? 'pos' : (a.netPnl < 0 ? 'neg' : '');
    var cards = [];
    cards.push(kpiCard('순손익', fmtWon(a.netPnl), '거래 ' + a.count + '건', clsNet));
    cards.push(kpiCard('승률', fmtPct(a.winRate === null ? null : a.winRate * 100), '이익 ' + a.wins + ' · 손실 ' + a.losses));
    cards.push(kpiCard('Profit Factor', fmtRatio(a.profitFactor), '총이익 ÷ |총손실|'));
    cards.push(kpiCard('기대값 (건당)', fmtWon(a.expectancy), '거래 1건 평균 순손익'));
    cards.push(kpiCard('손익비 (Payoff)', fmtRatio(a.payoffRatio), '평균 이익 ÷ |평균 손실|'));
    cards.push(kpiCard('샤프', fmtRatio(a.sharpe), a.sharpeBasis === 'daily_annualized' ? '일간 수익률 × √252' : '거래당 평균 ÷ 표준편차'));
    cards.push(kpiCard('소르티노', fmtRatio(a.sortino), '하방 편차 기준'));
    cards.push(kpiCard('칼마', fmtRatio(a.calmar), '연환산 수익률 ÷ 최대 낙폭% · 초기 자본 필요'));
    cards.push(kpiCard('회복계수', fmtRatio(a.recoveryFactor), '순손익 ÷ 최대 낙폭'));
    cards.push(kpiCard('최대 낙폭', fmtWon(-Math.abs(a.maxDrawdown)), (a.maxDrawdownPct === null ? '초기 자본 입력 시 % 표시' : fmtPct(a.maxDrawdownPct) + ' (초기 자본 대비)'), 'neg'));
    cards.push(kpiCard('최대 연속 승', a.maxConsecWins + '회', '연속 이익 거래'));
    cards.push(kpiCard('최대 연속 패', a.maxConsecLosses + '회', '연속 손실 거래'));
    cards.push(kpiCard('평균 보유', fmtDur(a.avgHoldSec), '진입~청산 (기록 있는 거래)'));
    cards.push(kpiCard('총 비용', fmtWon(-Math.abs(a.totalCost)), '수수료+슬리피지+펀딩비'));
    cards.push(kpiCard('원웨이 실패', a.oneWayFailCount + '건', '순손익 ' + fmtWon(a.oneWayFailPnl), a.oneWayFailCount ? 'neg' : ''));
    cards.push(kpiCard('총손익 (차감 전)', fmtWon(a.grossPnl), '비용 전 기록값', a.grossPnl >= 0 ? 'pos' : 'neg'));
    box.innerHTML = cards.join('');
  }

  function renderEquity(a) {
    var el = $('#chartEquity');
    if (!a || !a.count) { el.innerHTML = emptyBox('CSV 또는 샘플을 불러오면 누적 손익 곡선이 그려집니다.'); return; }
    var vals = a.equityCurve.map(function (e) { return e.equity - (a.initialCapital || 0); });
    var first = a.firstTs, last = a.lastTs;
    el.innerHTML = lineChart({
      values: vals, label: '누적 손익 곡선', includeZero: true, area: true, color: a.netPnl >= 0 ? COL.gold : COL.neg,
      yfmt: function (v) { return fmtCompactWon(v); }, tipPrefix: '누적 ',
      labels: first !== null && last !== null ? [fmtDate(first), fmtDate(last)] : null
    });
  }

  function renderUnderwater(a) {
    var el = $('#chartUnderwater');
    if (!a || !a.count) { el.innerHTML = emptyBox('CSV 또는 샘플을 불러오면 낙폭 지속 곡선이 그려집니다.'); return; }
    var vals = a.equityCurve.map(function (e) { return -e.dd; });
    if (Math.min.apply(null, vals) === 0) { el.innerHTML = emptyBox('낙폭 구간이 없습니다 (고점 대비 하락 없음).'); return; }
    var first = a.firstTs, last = a.lastTs;
    el.innerHTML = lineChart({
      values: vals, label: '언더워터 낙폭 곡선', color: COL.neg, area: true, yfmt: function (v) { return fmtCompactWon(v); }, tipPrefix: '낙폭 ',
      labels: first !== null && last !== null ? [fmtDate(first), fmtDate(last)] : null
    });
  }

  function renderMaeMfe(a) {
    var el = $('#chartMaeMfe');
    if (!a || !a.count) { el.innerHTML = emptyBox('MAE·MFE 열이 있는 CSV를 불러오면 산점도가 그려집니다.'); return; }
    var pts = a.maeMfe;
    if (!pts.length) { el.innerHTML = emptyBox('이 CSV에는 mae / mfe 값이 없습니다.'); return; }
    var w = 520, h = 240, padL = 52, padR = 14, padT = 12, padB = 30;
    var xs = pts.map(function (p) { return p.mae; }), ys = pts.map(function (p) { return p.mfe; });
    var minX = Math.min.apply(null, xs.concat([0])), maxX = Math.max.apply(null, xs.concat([0]));
    var minY = Math.min.apply(null, ys.concat([0])), maxY = Math.max.apply(null, ys.concat([0]));
    if (minX === maxX) { minX -= 1; maxX += 1; }
    if (minY === maxY) { minY -= 1; maxY += 1; }
    var px = function (v) { return padL + (v - minX) / (maxX - minX) * (w - padL - padR); };
    var py = function (v) { return padT + (maxY - v) / (maxY - minY) * (h - padT - padB); };
    var inner = yGrid(padL, w - padR, py, niceTicks(minY, maxY, 4), function (v) { return fmtCompactWon(v); });
    inner += '<line x1="' + px(0) + '" y1="' + padT + '" x2="' + px(0) + '" y2="' + (h - padB) + '" stroke="' + COL.zero + '" stroke-dasharray="4 3"/>';
    inner += '<line x1="' + padL + '" y1="' + py(0) + '" x2="' + (w - padR) + '" y2="' + py(0) + '" stroke="' + COL.zero + '" stroke-dasharray="4 3"/>';
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      inner += '<circle cx="' + px(p.mae).toFixed(1) + '" cy="' + py(p.mfe).toFixed(1) + '" r="4" fill="' + (p.win ? COL.pos : COL.neg) + '" fill-opacity="0.8">' +
        '<title>' + esc(p.symbol + ' · MAE ' + fmtNum(p.mae, 0) + ' · MFE ' + fmtNum(p.mfe, 0) + ' · 순손익 ' + fmtNum(p.netPnl, 0)) + '</title></circle>';
    }
    inner += '<text x="' + (w - padR) + '" y="' + (h - 6) + '" text-anchor="end" font-size="10.5" fill="' + COL.axis + '">MAE (최대 역행) →</text>';
    inner += '<text x="' + padL + '" y="' + (padT + 10) + '" font-size="10.5" fill="' + COL.axis + '">↑ MFE (최대 유리)</text>';
    el.innerHTML = svgWrap(w, h, 'MAE MFE 산점도', inner);
  }

  function renderHist(a) {
    var el = $('#chartHist');
    if (!a || !a.count) { el.innerHTML = emptyBox('CSV 또는 샘플을 불러오면 수익 분포가 그려집니다.'); return; }
    var bins = a.histogram;
    if (!bins.length) { el.innerHTML = emptyBox('분포를 그릴 거래가 없습니다.'); return; }
    var w = 420, h = 240, padL = 46, padR = 12, padT = 12, padB = 28;
    var maxC = Math.max.apply(null, bins.map(function (b) { return b.count; })) || 1;
    var bw = (w - padL - padR) / bins.length;
    var inner = '';
    for (var i = 0; i <= 3; i++) {
      var gy = padT + (h - padT - padB) * i / 3;
      inner += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (w - padR) + '" y2="' + gy + '" stroke="' + COL.grid + '"/>';
      inner += '<text x="' + (padL - 6) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10.5" fill="' + COL.axis + '">' + Math.round(maxC * (1 - i / 3)) + '</text>';
    }
    for (var k = 0; k < bins.length; k++) {
      var b = bins[k];
      var bh = b.count / maxC * (h - padT - padB);
      var x = padL + k * bw + 1;
      var col = (b.lo + b.hi) / 2 >= 0 ? COL.pos : COL.neg;
      inner += '<rect x="' + x.toFixed(1) + '" y="' + (h - padB - bh).toFixed(1) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" fill="' + col + '" fill-opacity="0.82"><title>' + esc(fmtNum(b.lo, 0) + ' ~ ' + fmtNum(b.hi, 0) + ' · ' + b.count + '건') + '</title></rect>';
    }
    inner += '<text x="' + padL + '" y="' + (h - 6) + '" font-size="10.5" fill="' + COL.axis + '">' + esc(fmtCompactWon(bins[0].lo)) + '</text>';
    inner += '<text x="' + (w - padR) + '" y="' + (h - 6) + '" text-anchor="end" font-size="10.5" fill="' + COL.axis + '">' + esc(fmtCompactWon(bins[bins.length - 1].hi)) + '</text>';
    el.innerHTML = svgWrap(w, h, '수익 분포 히스토그램', inner);
  }

  function heatStyle(pnl, maxAbs) {
    if (!pnl) return 'background:rgba(255,255,255,.04);color:#7d8ba1';
    var t = Math.min(1, Math.abs(pnl) / (maxAbs || 1));
    var a = (0.16 + 0.58 * t).toFixed(2);
    return pnl > 0 ? 'background:rgba(61,220,151,' + a + ');color:#eef3fa'
      : 'background:rgba(255,107,107,' + a + ');color:#eef3fa';
  }

  function renderHeat(a) {
    var elH = $('#heatHour'), elD = $('#heatDow'), elS = $('#heatSession');
    if (!a || !a.count) {
      elH.innerHTML = emptyBox('시간대별 손익 히트맵 — 진입 시각(KST)이 있는 CSV가 필요합니다.');
      elD.innerHTML = ''; elS.innerHTML = '';
      return;
    }
    var hm = a.heatmap;
    var maxAbs = 0;
    hm.hour.forEach(function (h) { if (Math.abs(h.pnl) > maxAbs) maxAbs = Math.abs(h.pnl); });
    hm.dow.forEach(function (d) { if (Math.abs(d.pnl) > maxAbs) maxAbs = Math.abs(d.pnl); });
    hm.session.forEach(function (s) { if (Math.abs(s.pnl) > maxAbs) maxAbs = Math.abs(s.pnl); });

    var htmlH = '<div class="heat-title">시간대별 (KST 진입 시각 · 24시간)</div><div class="scroll-x"><div class="hm-grid hm-24">';
    hm.hour.forEach(function (h) {
      htmlH += '<div class="hm-cell" style="' + heatStyle(h.pnl, maxAbs) + '" title="' + h.hour + '시 · 순손익 ' + esc(fmtNum(h.pnl, 0)) + '원 · ' + h.count + '건 · 승률 ' + (h.count ? Math.round(h.winRate * 100) + '%' : '—') + '">' +
        '<b>' + (h.hour < 10 ? '0' : '') + h.hour + '</b>' +
        '<span class="hm-pnl">' + (h.count ? esc(fmtCompactWon(h.pnl)) : '·') + '</span>' +
        '<small>' + (h.count ? h.count + '건' : '') + '</small></div>';
    });
    htmlH += '</div></div>';
    elH.innerHTML = htmlH;

    var htmlD = '<div class="heat-title">요일별 (KST · 월~일)</div><div class="hm-grid hm-7">';
    hm.dow.forEach(function (d) {
      htmlD += '<div class="hm-cell" style="' + heatStyle(d.pnl, maxAbs) + '" title="' + d.label + '요일 · 순손익 ' + esc(fmtNum(d.pnl, 0)) + '원 · ' + d.count + '건">' +
        '<b>' + d.label + '</b><span class="hm-pnl">' + (d.count ? esc(fmtCompactWon(d.pnl)) : '·') + '</span><small>' + (d.count ? d.count + '건' : '') + '</small></div>';
    });
    htmlD += '</div>';
    elD.innerHTML = htmlD;

    var htmlS = '<div class="heat-title">세션별 (KST 시각 기준)</div><div class="hm-session">';
    var maxS = 1;
    hm.session.forEach(function (s) { if (Math.abs(s.pnl) > maxS) maxS = Math.abs(s.pnl); });
    hm.session.forEach(function (s) {
      var pctBar = Math.abs(s.pnl) / maxS * 50;
      var left = s.pnl >= 0 ? 50 : 50 - pctBar;
      htmlS += '<div class="hm-srow"><b>' + esc(s.short) + ' <small style="color:#7d8ba1;font-weight:600">' + esc(s.label.split(' ')[1] || '') + '</small></b>' +
        '<div class="hm-strack"><div class="hm-sbar" style="margin-left:' + left.toFixed(1) + '%;width:' + pctBar.toFixed(1) + '%;background:' + (s.pnl >= 0 ? COL.pos : COL.neg) + '"></div></div>' +
        '<div class="hm-snumbers"><b>' + esc(fmtCompactWon(s.pnl)) + '</b><span>' + s.count + '건 · 승률 ' + (s.count ? Math.round(s.winRate * 100) + '%' : '—') + '</span></div></div>';
    });
    htmlS += '</div>';
    elS.innerHTML = htmlS;
  }

  function renderRolling(a) {
    var winEl = $('#chartRollWin'), shEl = $('#chartRollSharpe');
    if (!a || !a.count) { winEl.innerHTML = emptyBox('롤링 승률 — CSV를 불러오면 표시됩니다.'); shEl.innerHTML = emptyBox('롤링 샤프 — CSV를 불러오면 표시됩니다.'); return; }
    if (!state.rollingWindow) {
      winEl.innerHTML = emptyBox('롤링 표시 창(10·20·30·50거래)을 선택하면 그려집니다.');
      shEl.innerHTML = emptyBox('롤링 표시 창을 선택하면 그려집니다.');
      return;
    }
    if (!a.rolling.length) { var m = '거래 수(' + a.count + ')가 표시 창보다 적어 롤링 표시를 그릴 수 없습니다.'; winEl.innerHTML = emptyBox(m); shEl.innerHTML = emptyBox(m); return; }
    winEl.innerHTML = lineChart({
      values: a.rolling.map(function (r) { return r.winRate * 100; }), w: 520, h: 190, color: COL.cyan, area: true,
      yfmt: function (v) { return fmtNum(v, 0) + '%'; }, label: '롤링 승률', tipPrefix: '승률 '
    });
    shEl.innerHTML = lineChart({
      values: a.rolling.map(function (r) { return r.sharpe === null ? 0 : r.sharpe; }), w: 520, h: 190, color: COL.violet, includeZero: true,
      yfmt: function (v) { return fmtNum(v, 2); }, label: '롤링 샤프', tipPrefix: '샤프 '
    });
  }

  function renderCosts(a) {
    var el = $('#costBreakdown');
    if (!a || !a.count) { el.innerHTML = emptyBox('CSV 또는 샘플을 불러오면 비용 3중 분해가 표시됩니다.'); return; }
    var rows = [
      { k: '수수료', v: a.commission, c: COL.gold },
      { k: '슬리피지', v: a.slippage, c: COL.cyan },
      { k: '펀딩비', v: a.funding, c: COL.violet }
    ];
    var maxV = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.v); })) || 1;
    var tot = a.totalCost || 0;
    var html = '';
    rows.forEach(function (r) {
      var wPct = Math.min(100, Math.abs(r.v) / maxV * 100);
      html += '<div class="cost-row"><b>' + r.k + '</b><div class="cost-track"><div class="cost-fill" style="width:' + wPct.toFixed(1) + '%;background:' + r.c + '"></div></div>' +
        '<div class="num" style="text-align:right">' + esc(fmtWon(-Math.abs(r.v))) + '<small style="color:#7d8ba1"> · ' + (tot > 0 ? Math.round(Math.abs(r.v) / tot * 100) + '%' : '—') + '</small></div></div>';
    });
    html += '<div class="cost-sum"><span>총손익(차감 전) <b>' + esc(fmtWon(a.grossPnl)) + '</b></span><span>− 총 비용 <b>' + esc(fmtWon(-Math.abs(tot))) + '</b></span><span>= 순손익 <b>' + esc(fmtWon(a.netPnl)) + '</b></span>' +
      '<span>원웨이 실패 <b>' + a.oneWayFailCount + '건</b> (' + esc(fmtWon(a.oneWayFailPnl)) + ')</span></div>';
    if (!tot) html += '<p class="card-sub" style="margin-top:8px">비용 기록값이 모두 0입니다 — CSV의 수수료·슬리피지·펀딩비 열을 확인하세요.</p>';
    el.innerHTML = html;
  }

  function renderTable(a) {
    var list = filteredTrades();
    var head = '<tr><th>#</th><th>종목</th><th>방향</th><th>진입 (KST)</th><th>청산 (KST)</th><th class="num">수량</th><th class="num">순손익</th><th class="num">수수료</th><th class="num">슬리피지</th><th class="num">펀딩비</th><th class="num">MAE</th><th class="num">MFE</th><th>원웨이</th><th>메모</th></tr>';
    $('#detailTable thead').innerHTML = head;
    var body = '';
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      var cls = t.netPnl > 0 ? 'win' : (t.netPnl < 0 ? 'loss' : '');
      body += '<tr class="' + cls + '"><td>' + (i + 1) + '</td><td>' + esc(t.symbol) + '</td><td>' + esc(t.side || '—') + '</td><td>' + esc(fmtDateTime(t.entryTs)) + '</td><td>' + esc(fmtDateTime(t.exitTs)) + '</td>' +
        '<td class="num">' + (t.qty === null ? '—' : fmtNum(t.qty, 0)) + '</td><td class="num net">' + esc(fmtWon(t.netPnl, 0)) + '</td>' +
        '<td class="num">' + (t.commission === null ? '—' : fmtNum(t.commission, 0)) + '</td><td class="num">' + (t.slippage === null ? '—' : fmtNum(t.slippage, 0)) + '</td><td class="num">' + (t.funding === null ? '—' : fmtNum(t.funding, 0)) + '</td>' +
        '<td class="num">' + (t.mae === null ? '—' : fmtNum(t.mae, 0)) + '</td><td class="num">' + (t.mfe === null ? '—' : fmtNum(t.mfe, 0)) + '</td>' +
        '<td>' + (t.oneWayFail ? '<span class="flag-fail">원웨이 실패</span>' : '—') + '</td><td>' + esc(t.note || '') + '</td></tr>';
    }
    if (!list.length) body = '<tr><td colspan="14" style="text-align:center;color:#7d8ba1">표시할 거래가 없습니다.</td></tr>';
    $('#detailTable tbody').innerHTML = body;
    $('#detailCount').textContent = '표시 ' + list.length + ' / 전체 ' + tradesAll().length + '건';
    $('#detailTitle').textContent = state.oneWay === 'only' ? '(원웨이 실패만)' : (state.oneWay === 'exclude' ? '(원웨이 실패 제외)' : '');
  }

  function renderAnalytics() {
    var list = filteredTrades();
    var a = C.computeAnalytics(list, { initialCapital: capitalValue(), rollingWindow: state.rollingWindow });
    renderKpis(a); renderEquity(a); renderUnderwater(a); renderMaeMfe(a); renderHist(a); renderHeat(a); renderRolling(a); renderCosts(a); renderTable(a);
    $$('#filterOneWay .chip', root).forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-ow') === state.oneWay); });
  }

  /* ── 누적수익곡선 · 평가지표 (전용 탭) ─────────────────────────── */
  var EQUITY_KPI_LABELS = ['순손익', '총 수익률', '최대 낙폭 (MDD)', '승률', '손익비 (Payoff)', 'Profit Factor',
    '샤프', '소르티노', '칼마', '기대값 (건당)', '회복계수', '최대 연속 승 / 패'];

  function renderEquityTab(a) {
    var list = filteredTrades();
    var capital = capitalValue();
    a = a || C.computeAnalytics(list, { initialCapital: capital, rollingWindow: state.rollingWindow });
    var kpiEl = $('#equityKpiGrid');
    var chartEl = $('#chartEquityMain');
    var ddEl = $('#chartEquityDd');
    var riskEl = $('#equityRiskList');
    var capLegend = $('#equityCapitalLegend');
    if (!a || !a.count) {
      chartEl.innerHTML = emptyBox('CSV 또는 샘플을 불러오면 누적 수익곡선과 평가 지표가 함께 표시됩니다.');
      $('#equitySummary').innerHTML = '';
      ddEl.innerHTML = emptyBox('CSV 또는 샘플을 불러오면 낙폭 지속 곡선이 그려집니다.');
      riskEl.innerHTML = '';
      capLegend.hidden = true;
      kpiEl.innerHTML = EQUITY_KPI_LABELS.map(function (l) { return kpiCard(l, '—', 'CSV 또는 샘플을 불러오면 표시'); }).join('');
      return;
    }
    var hasCap = capital !== null && capital > 0;
    var curveVals = a.equityCurve.map(function (e) { return e.equity; });
    var vals = hasCap ? [capital].concat(curveVals) : [0].concat(curveVals);
    var first = a.firstTs, last = a.lastTs;
    var fmtEq = function (v) { return hasCap ? (fmtNum(v, 0) + '원') : fmtWon(v); };
    chartEl.innerHTML = lineChart({
      values: vals, label: '누적 수익곡선', includeZero: !hasCap, area: true,
      color: a.netPnl >= 0 ? COL.gold : COL.neg, w: 800, h: 220,
      yfmt: function (v) { return fmtCompactWon(v); },
      tipPrefix: hasCap ? '자산 ' : '누적 ',
      labels: first !== null && last !== null ? [fmtDate(first), fmtDate(last)] : null
    });
    capLegend.hidden = !hasCap;

    var peak = Math.max.apply(null, vals), low = Math.min.apply(null, vals);
    var endEq = vals[vals.length - 1];
    var clsNet = a.netPnl > 0 ? 'pos' : (a.netPnl < 0 ? 'neg' : '');
    var bits = [];
    if (hasCap) {
      bits.push('<span>초기 자본 <b>' + esc(fmtNum(capital, 0) + '원') + '</b></span>');
      bits.push('<span>평가 자산 <b class="' + clsNet + '">' + esc(fmtNum(endEq, 0) + '원') + '</b></span>');
      bits.push('<span>총 수익률 <b class="' + clsNet + '">' + esc(fmtPct(a.totalReturnPct)) + '</b></span>');
    } else {
      bits.push('<span>누적 순손익 <b class="' + clsNet + '">' + esc(fmtWon(a.netPnl)) + '</b></span>');
      bits.push('<span>초기 자본을 입력하면 자산 곡선·총 수익률·% 낙폭이 표시됩니다.</span>');
    }
    bits.push('<span>최고 <b>' + esc(fmtEq(peak)) + '</b> · 최저 <b>' + esc(fmtEq(low)) + '</b></span>');
    bits.push('<span>최대 낙폭 <b class="neg">' + esc(fmtWon(-Math.abs(a.maxDrawdown))) + '</b>' + (a.maxDrawdownPct === null ? '' : ' (' + esc(fmtPct(a.maxDrawdownPct)) + ')') + '</span>');
    bits.push('<span>거래 <b>' + a.count + '건</b>' + (first !== null ? ' · ' + esc(fmtDate(first)) + ' ~ ' + esc(fmtDate(last)) : '') + '</span>');
    $('#equitySummary').innerHTML = bits.join('');

    var retCls = a.totalReturnPct === null ? '' : (a.totalReturnPct > 0 ? 'pos' : (a.totalReturnPct < 0 ? 'neg' : ''));
    var cards = [];
    cards.push(kpiCard('순손익', fmtWon(a.netPnl), '거래 ' + a.count + '건 · 총손익 ' + fmtWon(a.grossPnl), clsNet));
    cards.push(kpiCard('총 수익률', a.totalReturnPct === null ? '—' : fmtPct(a.totalReturnPct), a.totalReturnPct === null ? '초기 자본 입력 시 표시' : '초기 자본 대비', retCls));
    cards.push(kpiCard('최대 낙폭 (MDD)', fmtWon(-Math.abs(a.maxDrawdown)), a.maxDrawdownPct === null ? '초기 자본 입력 시 % 표시' : fmtPct(a.maxDrawdownPct) + ' (초기 자본 대비)', 'neg'));
    cards.push(kpiCard('승률', fmtPct(a.winRate === null ? null : a.winRate * 100), '이익 ' + a.wins + ' · 손실 ' + a.losses));
    cards.push(kpiCard('손익비 (Payoff)', fmtRatio(a.payoffRatio), '평균 이익 ÷ |평균 손실|'));
    cards.push(kpiCard('Profit Factor', fmtRatio(a.profitFactor), '총이익 ÷ |총손실|'));
    cards.push(kpiCard('샤프', fmtRatio(a.sharpe), a.sharpeBasis === 'daily_annualized' ? '일간 수익률 × √252' : '거래당 평균 ÷ 표준편차'));
    cards.push(kpiCard('소르티노', fmtRatio(a.sortino), '하방 편차 기준'));
    cards.push(kpiCard('칼마', fmtRatio(a.calmar), '연환산 수익률 ÷ 최대 낙폭% · 초기 자본 필요'));
    cards.push(kpiCard('기대값 (건당)', fmtWon(a.expectancy), '거래 1건 평균 순손익'));
    cards.push(kpiCard('회복계수', fmtRatio(a.recoveryFactor), '순손익 ÷ 최대 낙폭'));
    cards.push(kpiCard('최대 연속 승 / 패', a.maxConsecWins + ' / ' + a.maxConsecLosses + '회', '연속 이익 / 연속 손실'));
    kpiEl.innerHTML = cards.join('');

    var ddVals = a.equityCurve.map(function (e) { return -e.dd; });
    if (Math.min.apply(null, ddVals) === 0) {
      ddEl.innerHTML = emptyBox('낙폭 구간이 없습니다 (고점 대비 하락 없음).');
    } else {
      ddEl.innerHTML = lineChart({
        values: ddVals, label: '낙폭 지속 곡선', color: COL.neg, area: true, w: 520, h: 200,
        yfmt: function (v) { return fmtCompactWon(v); }, tipPrefix: '낙폭 ',
        labels: first !== null && last !== null ? [fmtDate(first), fmtDate(last)] : null
      });
    }
    function box(l, v, sub) { return '<div class="ss-box"><div class="l">' + esc(l) + '</div><div class="v">' + esc(v) + '</div><div class="k-sub">' + esc(sub || '') + '</div></div>'; }
    riskEl.innerHTML = box('최대 낙폭 (MDD)', fmtWon(-Math.abs(a.maxDrawdown)), a.maxDrawdownPct === null ? '초기 자본 입력 시 % 표시' : fmtPct(a.maxDrawdownPct) + ' (초기 자본 대비)') +
      box('최대 연속 손실', a.maxConsecLosses + '회', '최대 연속 승 ' + a.maxConsecWins + '회') +
      box('회복계수', fmtRatio(a.recoveryFactor), '순손익 ÷ 최대 낙폭') +
      box('기대값 (건당)', fmtWon(a.expectancy), '거래 1건 평균 순손익');
  }

  /* ── 이벤트 연결 ────────────────────────────────────────────── */
  $$('[data-view]', root).forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
  $('#btnEquityToAnalytics').addEventListener('click', function () { setView('analytics'); });

  $('#btnPick').addEventListener('click', function (ev) { ev.stopPropagation(); $('#fileInput').click(); });
  $('#fileInput').addEventListener('change', function (ev) { var f = ev.target.files && ev.target.files[0]; if (f) readFile(f); ev.target.value = ''; });
  $('#dropzone').addEventListener('click', function (ev) { if (ev.target.closest('button')) return; $('#fileInput').click(); });
  $('#dropzone').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); $('#fileInput').click(); } });
  ['dragover', 'dragenter'].forEach(function (evt) {
    $('#dropzone').addEventListener(evt, function (ev) { ev.preventDefault(); $('#dropzone').classList.add('over'); });
  });
  ['dragleave', 'drop'].forEach(function (evt) {
    $('#dropzone').addEventListener(evt, function (ev) { ev.preventDefault(); $('#dropzone').classList.remove('over'); });
  });
  $('#dropzone').addEventListener('drop', function (ev) {
    var f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    if (f) readFile(f);
  });
  $('#btnSample').addEventListener('click', function (ev) { ev.stopPropagation(); toggleSample(); });
  $('#btnTemplate').addEventListener('click', function (ev) { ev.stopPropagation(); downloadText('pnl_template.csv', C.buildTemplateCsv()); });

  $('#btnExport').addEventListener('click', function () {
    var list = filteredTrades();
    if (!list.length) { setDataMetaError('내보낼 거래가 없습니다.'); return; }
    var headers = ['entry_ts_kst', 'exit_ts_kst', 'symbol', 'side', 'qty', 'entry_price', 'exit_price', 'gross_pnl', 'commission', 'slippage', 'funding', 'net_pnl', 'mae', 'mfe', 'one_way_fail', 'note'];
    var rows = list.map(function (t) {
      return {
        entry_ts_kst: C.fmtKstDateTime(t.entryTs), exit_ts_kst: C.fmtKstDateTime(t.exitTs), symbol: t.symbol, side: t.side,
        qty: t.qty === null ? '' : t.qty, entry_price: t.entryPrice === null ? '' : t.entryPrice, exit_price: t.exitPrice === null ? '' : t.exitPrice,
        gross_pnl: t.grossPnl === null ? '' : t.grossPnl, commission: t.commission === null ? '' : t.commission,
        slippage: t.slippage === null ? '' : t.slippage, funding: t.funding === null ? '' : t.funding, net_pnl: t.netPnl,
        mae: t.mae === null ? '' : t.mae, mfe: t.mfe === null ? '' : t.mfe, one_way_fail: t.oneWayFail ? '1' : '0', note: t.note || ''
      };
    });
    downloadText('pnl_filtered.csv', C.toCsvText(headers, rows));
  });

  $$('#filterOneWay .chip', root).forEach(function (b) {
    b.addEventListener('click', function () { state.oneWay = b.getAttribute('data-ow'); renderAll(); });
  });
  $('#rollingWindow').addEventListener('change', function (ev) {
    state.rollingWindow = ev.target.value ? Number(ev.target.value) : null;
    renderAnalytics();
  });
  $('#sp-capital').addEventListener('input', function () {
    renderMeta();
    renderAnalytics();
    renderEquityTab();
  });

  function renderAll() {
    renderBadges();
    renderMeta();
    renderAnalytics();
    renderEquityTab();
  }

  /* 공개 진단 핸들(검증 스크립트 · 개발용) */
  window.ATLPnl = {
    state: function () {
      return {
        view: state.view, oneWay: state.oneWay, rollingWindow: state.rollingWindow,
        hasData: tradesAll().length > 0,
        isSample: !!(state.dataset && state.dataset.isSample),
        initialCapital: ($('#sp-capital') || {}).value || '',
        kpis: $$('#kpiGrid .kpi', root).length,
        equityKpis: $$('#equityKpiGrid .kpi', root).length,
        analyticsChart: !!$('#chartEquity svg'),
        equityChart: !!$('#chartEquityMain svg'),
        equityDd: !!$('#chartEquityDd svg')
      };
    },
    loadCsvText: loadCsvText,
    setView: setView
  };

  /* 초기 상태: 데이터 없음 · 모든 입력 공란·미선택(T-068) */
  renderAll();
})();
