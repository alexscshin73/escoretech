# 새소식 편집기 개발 안내

확인 날짜: 2026-12-15 (America/Mexico_City).

편집기를 포함한 최신 개발 기준은 [새소식 개발문서](insights-development.md), 관리자 사용법은 [관리자 운영 안내](insights-admin.md)에서 관리한다. 이전의 미배포 표기·초기 테스트 개수·작성 진입 흐름을 현재 상태로 사용하지 않는다.

일반 본문은 기존 구조화 편집기와 RichBody를 사용한다. 전체 HTML은 bodyHtml에 저장하며 기존 일반 글쓰기 도구막대와 HtmlDocumentEditor로 일반 보기에서 직접 수정하고 HtmlDocument로 미리보기·공개 표시한다. 작성 스크립트는 실행하지 않는다. 상세 지원 범위·파일 위치·제한·검증 명령은 위 문서를 따른다.
