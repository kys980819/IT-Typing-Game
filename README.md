# IT 타이핑 마스터

IT 용어로 영타를 연습하고 개발자 용어를 배워보세요!

## 기술 스택

- **Next.js 14** - App Router 기반
- **TypeScript** - 엄격 모드 활성화
- **CSS 모듈/전역 CSS** - 커스텀 스타일 (Tailwind 미사용)

## 시작하기

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 결과를 확인하세요.

### 빌드

```bash
npm run build
```

### 프로덕션 실행

```bash
npm start
```

## 기능

- 🎯 IT 용어 타이핑 연습
- 📊 실시간 정확도 및 속도 측정
- 🏆 점수 시스템
- 📈 진행률 표시
- 🎮 게임 컨트롤 (시작, 일시정지, 리셋)
- 📱 반응형 디자인

## 프로젝트 구조

```
src/
├── app/                 # Next.js App Router
│   ├── globals.css     # 전역 스타일
│   ├── layout.tsx      # 루트 레이아웃
│   └── page.tsx        # 메인 페이지
├── components/         # React 컴포넌트
│   ├── Controls.tsx    # 게임 컨트롤
│   ├── InputArea.tsx   # 입력 영역
│   ├── ProgressBar.tsx # 진행률 바
│   ├── Stats.tsx       # 통계
│   ├── WordDisplay.tsx # 단어 표시
│   └── WordList.tsx    # 단어 목록
└── data/
    └── itWords.ts      # IT 용어 데이터

## 기타

- `next.config.js`: `reactStrictMode`, `compress`, `poweredByHeader` 설정 적용
- `tsconfig.json`: 타깃 ES2020, `lib` 최신화, 경로 별칭 `@/*` 사용
- 테스트 페이지: `src/app/test/page.tsx`에서 Tailwind 의존 제거, 전역 CSS와 인라인 스타일로 단순화
```

## 라이선스

MIT


