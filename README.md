# S.CoreTech 홈페이지

회사소개·KIWI 솔루션·구축사례·새소식·문의를 제공하는 한국어/스페인어/영어 홈페이지입니다. Next.js App Router 기반이며 새소식 관리, HTML 편집, 이미지 업로드, 로컬 번역 엔진 연동을 포함합니다.

- [현재 상태](docs/current-state.md): 작업과 전체 요약의 기준
- [개발팀 인수인계](docs/developer-handover.md): 저장소, 환경, 운영, 배포·복구, 인수 체크리스트
- [메뉴별 개발문서](docs/development-index.md): 회사소개·솔루션·구축사례·새소식
- [운영 절차](docs/local-production.md) · [관리자 사용법](docs/insights-admin.md)

## 개발 시작

Node.js 22와 npm을 사용합니다. 잠금 파일을 유지하고 `npm ci`로 설치합니다.

```bash
npm ci
cp .env.example .env.local
node scripts/insights-setup.mjs
npm run dev -- --hostname 127.0.0.1 --port 3001
```

`.env.local`이 이미 있다면 덮어쓰지 않습니다. LAN 접속 시 사이트 URL과 관리자 Origin을 접속 주소에 맞춥니다. 개발 데이터는 `.data/insights`에 두고 운영 데이터 디렉터리를 연결하지 않습니다. 생성된 관리자 인증정보와 환경 비밀값은 별도의 안전한 경로로 전달합니다.

## 검증 및 빌드

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start -- --hostname 127.0.0.1 --port 3100
```

`npm test`는 새소식·HTML·번역·복구·문의·초기화·스냅샷·라우터 검사를 실행합니다. 브라우저 검사는 `scripts/*browser-test.mjs`와 `scripts/language-navigation-test.mjs`를 사용하며 별도의 Playwright 실행 환경이 필요합니다. 운영 서버와 동일한 소스 디렉터리에서 빌드하지 않습니다.

## 소스 구조

| 경로 | 책임 |
| --- | --- |
| `app/` | 페이지, 공통 컴포넌트, 관리자 UI, API |
| `app/data/`, `app/i18n/` | 메뉴 콘텐츠와 언어 상태 |
| `lib/insights/`, `lib/contact/` | 새소식 저장·보안·번역·문의 전송 |
| `public/` | 공개 이미지와 에디터 자산 |
| `scripts/operations/` | 서비스 템플릿, 백업·검증, Cloudflare 라우터 |
| `scripts/backup/` | API 없는 정적 대체 화면 |
| `tests/` | 회귀 테스트 |
| `docs/` | 최종 개발 기준과 운영 인수인계 |

## 배포 원칙

운영은 로컬 Node 서버와 Cloudflare Tunnel/Worker, 읽기 전용 Pages 백업으로 구성됩니다. 기본 Vercel 배포 구조가 아닙니다. 코드 릴리스와 `shared/insights` 운영 데이터를 분리합니다. GitHub `main` 병합은 배포와 같은 뜻이 아니며 Cloudflare 기존 빌드 설정을 먼저 확인해야 합니다.

`npm run build:backup`은 공개 게시물과 필요한 이미지의 읽기 전용 스냅샷을 `.backup-build/out`에 생성합니다. 관리자·API·실시간 번역을 제공하지 않으며 작성 원문을 표시합니다. 해당 산출물의 생성과 운영 백업 URL 교체는 별개입니다.

비밀값, `.env.local`, `.data`, 업로드 원본, 인증 DB, 로그, 빌드 산출물은 Git에 넣지 않습니다. 문서에는 현재 반영·검증된 결과만 유지합니다.
