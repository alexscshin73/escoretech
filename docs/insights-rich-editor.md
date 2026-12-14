# Insights rich editor

12TMMS 홈페이지의 `dist/rich-editor.js`, `dist/rich-content.js`와 편집기 스타일을 재사용했습니다. 신규 패키지 의존성은 없습니다.

- `public/editor/`: 원본 편집기, Insights 이미지 URL 및 최대 20개 이미지 지원으로 조정.
- `app/admin/RichEditor.tsx`, `RichEditor.css`: React 연결, 인증된 파일 업로드, 사진 삭제 및 캡션/서식 저장.
- `lib/insights/rich-text.ts`: 서버에서 허용된 문서 노드·속성·링크만 보존.
- `app/components/insights/RichBody.tsx`: 미리보기와 공개 본문에서 안전하게 서식 렌더링. 기존 일반 텍스트 본문도 지원.

원본 편집기는 브라우저 `document.execCommand`를 사용합니다. 브라우저 변경 시 편집 동작을 재검증해야 합니다. 관리자 본문은 최대 12,000자입니다.

검증: ESLint, Next.js 빌드/TypeScript, Insights 테스트 9개 통과. Firefox에서 표 삽입, 사진 업로드, 캡션, 저장/재편집, 미리보기 및 390px 모바일 너비 검증 통과. 운영 사이트에는 배포하지 않았습니다.

## 관리자 작성 흐름

로그인 또는 인증된 상태로 관리자 화면을 열면 새 글 작성 화면으로 진입합니다. 게시물 목록에서 기존 글을 수정·삭제할 수 있습니다. URL 이름은 비우면 자동 생성되며, 기본 게시일은 멕시코시티 날짜입니다.

- 임시저장: 방문자에게 공개하지 않고 저장.
- 등록 / 수정 등록: 공개 상태로 저장. 미래 게시일은 해당 날짜부터 노출.
- 미리보기: 작성 중인 값을 실시간 표시하며 공개 상세와 `InsightArticleContent`를 공유. 화면 폭에 따라 줄바꿈은 달라질 수 있음.
- 공개 페이지: 저장된 결과를 새 탭에서 확인.
- 삭제: 확인 후 삭제.

검증: 브라우저에서 신규 작성, 자동 URL, 임시저장, 공개 등록, 비로그인 공개 열람, 수정 반영, 삭제 후 404, 모바일 너비 및 스페인어 Novedades 제목 확인.
