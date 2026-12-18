/* ATL 온라인 계약 3종 — 공통 데이터 (2026-12-18 기준 · 홈페이지 라이브와 동일)
   · 5대 자산군 · 10전략(A1~A10) · 5개 증권사 × 4대 시장 매트릭스
   · TIER 02 기본 7모듈(공급가 1,000만 / VAT 포함 1,100만) · 추가 단가 · API 유상 추가기능 메뉴판
   · 구글폼 formResponse 백그라운드 전송 URL·entry ID (2026-12-18 viewform 실측) */
(function () {
  'use strict';

  var FORMS = {
    spec: {
      title: '온라인 전략기술서',
      view: 'https://docs.google.com/forms/d/e/1FAIpQLSeLH7PD_NAzpltvyVLykFXldZ28rIQpH2r4mdv16HJNp6skBg/viewform',
      post: 'https://docs.google.com/forms/d/e/1FAIpQLSeLH7PD_NAzpltvyVLykFXldZ28rIQpH2r4mdv16HJNp6skBg/formResponse',
      e: {
        name: 'entry.1766903098', contact: 'entry.1779877248', invoice: 'entry.174608422',
        stage: 'entry.1482416340', brokers: 'entry.2118226391', products: 'entry.1060801379',
        count: 'entry.1575093973',
        d1: 'entry.606948128', d2: 'entry.1329590291', d3: 'entry.162612674',
        d4: 'entry.1846432620', d5: 'entry.726639546', d6: 'entry.395095635', d7: 'entry.233407334',
        addons: 'entry.1554005999', due: 'entry.909705131', pay: 'entry.275750703', etc: 'entry.1139957330'
      },
      opt: {
        stage: {
          '1': '1단계 · 트레이딩뷰 웹훅 연동',
          '2': '2단계 · 전용 API 자동매매',
          '3': '3단계 · 초고속 DMA 직결'
        },
        brokers: ['한국투자증권', '키움증권', '교보증권', 'DB증권', '유안타증권', '바이낸스 · 바이비트', '기타 국내 증권사'],
        products: ['국내주식', '해외주식', '국내파생', '해외파생', '암호화폐(코인거래소)', '기타'],
        count: ['1개 전략', '2개 전략 (전용 API 풀스택 기본 포함)', '3개 전략 (+110만 원~)', '4~5개 전략', '6~9개 전략', '10개 이상 / 맞춤 협의'],
        pay: [
          'A안 · 일시 구축형 (착수 50% + 잔금 50%)',
          'B-1안 · 6개월 구독형 (약정 · 완납 전 라이선스 제한)',
          'B-2안 · 12개월 구독형 (약정 · 완납 전 라이선스 제한)',
          '플랫폼 에스크로 (크몽·위시켓·프리모아)',
          '상담 후 결정'
        ]
      }
    },
    quote: {
      title: '온라인 표준 견적서',
      view: 'https://docs.google.com/forms/d/e/1FAIpQLSctNVECIxdwFdi2rW563WHHuGn_lHU2M2RnX62ghhhlT4mpmw/viewform',
      post: 'https://docs.google.com/forms/d/e/1FAIpQLSctNVECIxdwFdi2rW563WHHuGn_lHU2M2RnX62ghhhlT4mpmw/formResponse',
      e: {
        name: 'entry.1791496511', contact: 'entry.937424114', pay: 'entry.1017989345',
        addons: 'entry.194725645', approve: 'entry.1675610800', etc: 'entry.1318561618'
      },
      opt: {
        pay: [
          'A안 · 일시 구축형 (VAT 포함 1,100만 원 · 공급가 1,000만 원 · 착수 50% + 잔금 50%)',
          'B-1안 · 6개월 구독형 (초기 300만 + 월 150만×6 · 총 1,200만 · VAT 별도 · 6개월 약정)',
          'B-2안 · 12개월 구독형 (초기 300만 + 월 80만×12 · 총 1,260만 · VAT 별도 · 12개월 약정)',
          '수정 견적 요청 (아래 메모에 기재)'
        ],
        addons: {
          none: '추가 옵션 없음 (기본 구성 그대로 진행)',
          strategy: '추가 전략 (1종당 +110만 원~ · VAT 포함)',
          rest: '추가 증권사 — REST (+110만 원 · VAT 포함)',
          ocx: '추가 증권사 — OCX (+165만 원 · VAT 포함)',
          newb: '추가 증권사 — 신규 (+220만 원~ · VAT 포함)',
          onsite: '오프라인 방문·현장 세팅 (수도권 1회 +30만 원 · VAT 별도)',
          rush: '긴급 납기 단축 (표준 납기 50% 단축 시 총액 ×1.3)',
          maint: '월간 정기 유지보수 계약 (TIER 02 월 50~80만 원 · VAT 별도)'
        },
        approve: [
          '위 견적 금액·포함 범위·결제 조건을 확인하였으며 진행에 동의합니다',
          '조건 조율 후 진행 원함 (기타 의견란 기재)'
        ]
      }
    },
    agree: {
      title: '온라인 용역계약서 (NDA 포함)',
      view: 'https://docs.google.com/forms/d/e/1FAIpQLSey55SxjHElVS2Gr-SmPoXnAaj2BvbPFExLxuwsgF7Zl8pwgQ/viewform',
      post: 'https://docs.google.com/forms/d/e/1FAIpQLSey55SxjHElVS2Gr-SmPoXnAaj2BvbPFExLxuwsgF7Zl8pwgQ/formResponse',
      e: {
        name: 'entry.1235219343', reg: 'entry.930629839', addr: 'entry.367434773',
        link: 'entry.1130445930', checks: 'entry.1800684231', final: 'entry.651787754',
        signer: 'entry.2005635862', special: 'entry.1169335578'
      },
      opt: {
        nda: '제6조 비밀유지(NDA) 조건을 확인하고 동의합니다',
        disclaimer: '제7조 투자일임·자문이 아니며 투자 손익 책임이 의뢰인에게 있음을 확인합니다',
        final: '위 제1조~제8조 계약 조건 전체에 동의하며 온라인 전자서명으로 계약을 체결합니다'
      }
    },
    consult: {
      title: '상담 신청',
      view: 'https://docs.google.com/forms/d/e/1FAIpQLSdhk6FnPQh4rtJOGUDhvMO5zlarfizSM8ZGnVa8RiRZ6p7Igw/viewform',
      post: 'https://docs.google.com/forms/d/e/1FAIpQLSdhk6FnPQh4rtJOGUDhvMO5zlarfizSM8ZGnVa8RiRZ6p7Igw/formResponse',
      e: { name: 'entry.752993406', contact: 'entry.415713254', stage: 'entry.454816183', brokers: 'entry.774566840', text: 'entry.813843962' },
      opt: {
        stage: { '1': '1단계 · 트레이딩뷰 연동', '2': '2단계 · 증권사 API 단독 구축', '3': '3단계 · 증권사 DMA 직결', 'undecided': '아직 미정 · 상담 후 결정' }
      }
    }
  };

  /* 5개 증권사 × 4대 시장 — 라이브 홈페이지(index.html, 커밋 9c9cb3c/15da44d) 매트릭스와 동일 */
  var BROKERS = [
    { key: 'hantu', name: '한국투자증권', short: '한투', sub: '4대 시장 REST', kr: true, us: true, kd: true, od: true,
      how: 'REST / WebSocket', howNote: '', formValue: '한국투자증권', addon: 'rest' },
    { key: 'kiwoom', name: '키움증권', short: '키움', sub: '주식 REST · 파생 OCX', kr: true, us: true, kd: true, od: true,
      how: 'REST / WebSocket · OCX', howNote: '주식 REST · 파생 OpenAPI+/W(OCX)', formValue: '키움증권', addon: 'rest' },
    { key: 'db', name: 'DB증권', short: 'DB', sub: '4대 시장 REST', kr: true, us: true, kd: true, od: true,
      how: 'REST / WebSocket', howNote: '', formValue: 'DB증권', addon: 'rest' },
    { key: 'yuanta', name: '유안타증권', short: '유안타', sub: '4대 시장 · 해외주식 미국·대만', kr: true, us: true, kd: true, od: true,
      usNote: '미국·대만', how: 'Windows COM · 표준 DLL', howNote: 'C/C++ · C# · VB', formValue: '유안타증권', addon: 'ocx' },
    { key: 'kyobo', name: '교보증권', short: '교보', sub: '국내주식·파생 + 해외파생 별도', kr: true, us: false, kd: true, od: true,
      odNote: '국제선물부 별도 신청', how: 'OpenAPI · Windows C/C++ 모듈', howNote: '해외파생은 국제선물부 별도 신청', formValue: '교보증권', addon: 'ocx' }
  ];

  /* 5대 자산군 — 국내주식 → 해외주식 → 국내파생 → 해외파생 → 코인거래소 */
  var ASSETS = [
    { key: 'krEq', name: '국내주식', codes: ['A1', 'A2'] },
    { key: 'usEq', name: '해외주식', codes: ['A3', 'A4'] },
    { key: 'kd', name: '국내파생', codes: ['A5', 'A6'] },
    { key: 'od', name: '해외파생', codes: ['A7', 'A8'] },
    { key: 'crypto', name: '코인거래소', codes: ['A9', 'A10'] }
  ];

  /* 10전략 A1~A10 — 라이브 홈페이지 대표 검증 전략 10종과 동일 */
  var STRATEGIES = [
    { code: 'A1', asset: 'krEq', assetName: '국내주식', name: '일목 + 거래량 변동성 돌파',
      sub: '코스피·코스닥 · 일봉 지표 + 장중 신호 · 최대 5종목 · 하락 레짐 현금 대기',
      brokers: '한투 · 키움 · 교보 · DB · 유안타', product: '국내주식' },
    { code: 'A2', asset: 'krEq', assetName: '국내주식', name: '20/55일 신고가 스윙 추세추종',
      sub: '코스피·코스닥 · 일봉 · 수일~수주 보유 · ATR 역가중 분산',
      brokers: '한투 · 키움 · 교보 · DB · 유안타', product: '국내주식' },
    { code: 'A3', asset: 'usEq', assetName: '해외주식', name: '미국 섹터·지수 추세 추종',
      sub: '미국 섹터·지수 ETF/주식(SPY·QQQ·XLK·XLF·XLE) · 정규장 · 최대 5종목',
      brokers: '한투 · 키움 · DB', product: '해외주식' },
    { code: 'A4', asset: 'usEq', assetName: '해외주식', name: '글로벌 ETF 듀얼 모멘텀 로테이션',
      sub: 'QQQ·SPY·SMH·GLD 등 주도 ETF · 6·12개월 복합 모멘텀 · 월 1회 리밸런스',
      brokers: '한투 · 키움 · DB', product: '해외주식' },
    { code: 'A5', asset: 'kd', assetName: '국내파생', name: '지수선물 당일 돌파 ORB + 노이즈 필터',
      sub: '코스피200 지수선물 · 08:45~09:00 레인지 · 당일 청산 · 롱/숏 양방향',
      brokers: '한투 · 키움 · 교보 · DB · 유안타', product: '국내파생' },
    { code: 'A6', asset: 'kd', assetName: '국내파생', name: '코스피200 옵션 조건부 양매수',
      sub: 'KOSPI200 옵션(위클리 포함) · 5중 진입 게이트 · 기계적 청산',
      brokers: '한투 · 키움 · 교보 · DB · 유안타', product: '국내파생' },
    { code: 'A7', asset: 'od', assetName: '해외파생', name: 'CME 지수선물 세션 추세추종',
      sub: 'MNQ(나스닥100 마이크로) · MES(S&P500 마이크로) · 본장 + 야간 세션',
      brokers: '한투 · 키움 · DB · 유안타', product: '해외파생' },
    { code: 'A8', asset: 'od', assetName: '해외파생', name: '원자재·통화 레인지 돌파',
      sub: 'MGC(금) · MCL(원유) · 6E(유로/달러) · 유럽~미국 개장 60분 레인지',
      brokers: '한투 · 키움 · DB · 유안타', product: '해외파생' },
    { code: 'A9', asset: 'crypto', assetName: '코인거래소', name: '코인 선물 일목·돈치안 돌파',
      sub: 'Binance · Bybit USDT-M 무기한 · 4시간~일봉 · 1일 레짐 게이트',
      brokers: 'Binance · Bybit', product: '암호화폐(코인거래소)' },
    { code: 'A10', asset: 'crypto', assetName: '코인거래소', name: '코인 펀딩비 캐리 델타 뉴트럴',
      sub: 'Binance · Bybit USDT-M · 현물 매수 + 선물 1배 숏 · 방향 노출 제거',
      brokers: 'Binance · Bybit', product: '암호화폐(코인거래소)' }
  ];

  /* TIER 02 기본 7모듈 — 공급가 10,000,000 / VAT 포함 11,000,000 */
  var BASE_MODULES = [
    { no: '①', name: '코어 엔진·리스크', sub: '주문 집행 · 포지션 동기화 · 중복 주문 차단 · 일일손실/낙폭 4단계 한도', supply: 3800000, vat: 4180000 },
    { no: '②', name: '기본 전략 2종', sub: 'A1 국내주식 일목+거래량 돌파 · A2 국내주식 20/55일 신고가', supply: 2200000, vat: 2420000 },
    { no: '③', name: '증권사 1곳 연동', sub: '기본 예시 한국투자증권 · 고객 사용 증권사로 교체', supply: 900000, vat: 990000 },
    { no: '④', name: '4탭 통합 UI', sub: '실행 · 전략/옵션 · 주문/체결 · 성과 시뮬레이터', supply: 1000000, vat: 1100000 },
    { no: '⑤', name: '워크포워드·몬테카를로 검증', sub: '구간별 IS/OOS 검증 · 부트스트랩 MDD 분포 · 파산 확률 리포트', supply: 700000, vat: 770000 },
    { no: '⑥', name: '킬스위치·스마트 분할 청산', sub: '2단 비상 킬스위치 · 지정가 분할 청산 · 주문 원장', supply: 600000, vat: 660000 },
    { no: '⑦', name: '알림·실전 전환·1개월 케어', sub: '텔레그램 체결·장애 알림 · 모의→실전 전환 1회 · 무상 하자보수 1개월', supply: 800000, vat: 880000 }
  ];

  /* 추가 단가 — VAT 포함 (공급가 = VAT 포함 ÷ 1.1) */
  var BASE_ADDONS = [
    { id: 'strategy', name: '추가 전략 (3번째부터)', unit: '1종당', supply: 1000000, price: 1100000, from: true },
    { id: 'rest', name: '추가 증권사 — REST 어댑터', unit: '1곳당', sub: '한투 · 키움주식 · DB · 코인', supply: 1000000, price: 1100000 },
    { id: 'ocx', name: '추가 증권사 — OCX/COM 사이드카', unit: '1곳당', sub: '유안타 · 교보 · 키움선물', supply: 1500000, price: 1650000 },
    { id: 'newb', name: '추가 증권사 — 신규 어댑터', unit: '1곳당', sub: 'API 문서 분석 · 인증 · 주문/체결/잔고 전수 테스트', supply: 2000000, price: 2200000, from: true }
  ];

  /* API 유상 추가기능 메뉴판 — 2026-12-18 상현님 확정 · VAT 포함
     formValue = 구글폼 체크박스 선택지 원문(전략기술서 Q9 · 견적서 Q4)과 1:1 일치 */
  var MENU_ADDONS = [
    { id: 'twap', name: '고급 분할주문', sub: 'TWAP / VWAP / 아이스버그', supply: 1000000, price: 1100000, from: false,
      formValue: '고급 분할주문 — TWAP / VWAP / 아이스버그 (+110만 원 · VAT 포함)' },
    { id: 'greeks', name: '그릭스 자동헤지 · 포트폴리오 리밸런싱', sub: '상태머신 · 예외처리 · 시뮬레이션 검증', supply: 1500000, price: 1650000, from: true,
      formValue: '그릭스 자동헤지 · 포트폴리오 리밸런싱 (+165만 원~ · VAT 포함)' },
    { id: 'tickdb', name: '틱 단위 시세 DB 저장 & 리플레이 검증', sub: '틱 시세 저장 · 구간 리플레이 · 검증 리포트', supply: 1000000, price: 1100000, from: false,
      formValue: '틱 단위 시세 DB 저장 & 리플레이 검증 (+110만 원 · VAT 포함)' },
    { id: 'audit', name: '법인 감사 로그', sub: '주문·변경·접근 이력 감사 로그', supply: 500000, price: 550000, from: false,
      formValue: '법인 감사 로그 (+55만 원 · VAT 포함)' },
    { id: 'multiacct', name: '다계좌 분리 라우팅', sub: '계좌별 잔고·킬스위치 분리 · 계좌당 가산', supply: 300000, price: 330000, from: false, count: true, unit: '계좌당',
      formValue: '다계좌 분리 라우팅 (계좌당 +33만 원 · VAT 포함)' },
    { id: 'nightvps', name: '24시간 해외·야간 세션 + VPS 자동복구 세팅', sub: '재부팅 자동복구 · 로그 로테이션 · 장애 알림 (서버 실비 별도)', supply: 400000, price: 440000, from: false, note: '서버 실비 별도',
      formValue: '24시간 해외·야간 세션 + VPS 자동복구 세팅 (+44만 원 · VAT 포함 · 서버 실비 별도)' },
    { id: 'pdfreport', name: '일간·월간 PDF 결산 리포트 자동 발송', sub: '일간·월간 성과·손익 결산 PDF 자동 발송', supply: 300000, price: 330000, from: false,
      formValue: '일간·월간 PDF 결산 리포트 자동 발송 (+33만 원 · VAT 포함)' }
  ];

  /* 기타 옵션 — VAT 별도 */
  var ETC_OPTIONS = [
    { id: 'onsite', name: '오프라인 방문·현장 세팅', sub: '수도권 1회 · 지방 출장 실비 별도', price: 300000 },
    { id: 'rush', name: '긴급 납기', sub: '표준 납기 50% 이하 단축 · 총액 × 1.3', x13: true },
    { id: 'maint', name: '월간 정기 유지보수', sub: 'T1 월 15~30만 · T2 월 50~80만 · T3 월 100~150만 (신규 개발 별도)', text: '월 15~150만 원' }
  ];

  /* 구독형 — VAT 별도 */
  var PLANS = {
    A: { name: 'A안 · 일시 구축형', supply: 10000000, vat: 1000000, total: 11000000, note: 'VAT 포함 · 월 고정비 0원 · 초기 안정화 무상 AS 1개월' },
    B1: { name: 'B-1안 · 6개월 구독형', init: 3000000, monthly: 1500000, months: 6, total: 12000000, note: 'VAT 별도 · 6개월 의무 약정' },
    B2: { name: 'B-2안 · 12개월 구독형', init: 3000000, monthly: 800000, months: 12, total: 12600000, note: 'VAT 별도 · 12개월 의무 약정' }
  };

  function fmt(n) { return (n || 0).toLocaleString('ko-KR'); }
  function won(n) { return fmt(n) + '원'; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function stamp() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  /* viewform prefill URL: list of [entryId, value] pairs */
  function prefill(base, pairs) {
    var q = [];
    pairs.forEach(function (p) {
      if (!p || p[1] === undefined || p[1] === null || p[1] === '') return;
      if (Array.isArray(p[1])) {
        p[1].forEach(function (v) { if (v) q.push(p[0] + '=' + encodeURIComponent(v)); });
      } else {
        q.push(p[0] + '=' + encodeURIComponent(p[1]));
      }
    });
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'usp=pp_url' + (q.length ? '&' + q.join('&') : '');
  }

  /* formResponse 백그라운드 전송 (구글폼 응답 시트·지메일 알림 그대로 작동)
     pairs = [[entryId, value|values], ...] — 체크박스 배열은 같은 entry를 여러 번 append */
  function toParams(pairs) {
    var params = new URLSearchParams();
    pairs.forEach(function (p) {
      if (!p) return;
      var val = p[1];
      if (val === undefined || val === null || val === '') return;
      if (Array.isArray(val)) {
        val.forEach(function (v) {
          if (v !== undefined && v !== null && v !== '') params.append(p[0], String(v));
        });
      } else {
        params.append(p[0], String(val));
      }
    });
    return params;
  }

  function responseUrl(f) {
    if (f.post) return f.post;
    return f.view.replace(/\/viewform(\?.*)?$/, '/formResponse');
  }

  function submit(key, pairs) {
    var f = FORMS[key];
    if (!f) return Promise.reject(new Error('unknown form: ' + key));
    if (typeof fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
    var body = toParams(pairs).toString();
    return fetch(responseUrl(f), {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: body
    });
  }

  window.ATL = {
    FORMS: FORMS, BROKERS: BROKERS, ASSETS: ASSETS, STRATEGIES: STRATEGIES,
    BASE_MODULES: BASE_MODULES, BASE_ADDONS: BASE_ADDONS, MENU_ADDONS: MENU_ADDONS,
    ETC_OPTIONS: ETC_OPTIONS, PLANS: PLANS,
    fmt: fmt, won: won, stamp: stamp, prefill: prefill, toParams: toParams, responseUrl: responseUrl, submit: submit
  };
})();
