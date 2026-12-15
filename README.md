# 아포피스 트레이딩 랩 — 홍보 홈페이지

트레이딩뷰(TradingView) 알림 → JSON 웹훅 → 증권사 OpenAPI·거래소 API 주문까지 잇는
자동매매 프로그램 구축 및 기술 컨설팅 안내 페이지입니다. 서비스는 1·2·3단계로 나뉘고,
방문자가 카드를 눌러 단계를 고르면 그 단계의 상담 문의 문구가 자동으로 채워집니다.

- 라이브: https://withhyun79-prog.github.io/
- 구성: `index.html` (외부 의존성 없는 단일 파일), `assets/tv-chart.png` (트레이딩뷰 차트 화면 예시, 1600×788), `og-image.png` (링크 공유 미리보기, 1200×630), `promo-shorts.mp4` (59초 홍보영상, 1080×1920)
- 페이지 안 주요 섹션: 작동 구조 · 준비 링크(트레이딩뷰·교보증권·DB증권 OpenAPI·유안타증권) · 59초 홍보영상 · 서비스 3단계 선택 · 진행 절차 · 설계 원칙 · FAQ
- 운영: 랩쳐아포피스 (개인사업자)

본 페이지는 프로그램 개발·기술 컨설팅 안내이며, 투자일임·대리매매·수익률 보장을 제공하지 않습니다.

## 상담 링크 연결 방법

`index.html` 안에서 아래 두 버튼의 `href="#"` 를 실제 주소로 바꾸면 바로 연결됩니다.

```html
<a class="cta-btn" href="#" data-contact="telegram">
<a class="cta-btn alt" href="#" data-contact="openchat">
```
