# 대학 등록금 분석 대시보드

2025년과 2026년 등록금을 설립구분·지역별로 비교할 수 있는 정적 웹사이트입니다. PDF 보고서 미리보기와 원본, 한국어 내레이션이 포함된 MP4를 함께 제공합니다.

## GitHub Pages에 게시

1. GitHub 저장소의 `main` 브랜치에 [`docs/`](docs/) 폴더를 올립니다. 폴더 안의 `.nojekyll` 파일도 포함합니다.
2. 저장소의 **Settings → Pages → Build and deployment**에서 **Deploy from a branch**를 선택합니다.
3. **Branch**를 `main`, 폴더를 `/docs`로 설정하고 **Save**를 누릅니다. 다른 브랜치에 올렸다면 해당 브랜치를 선택합니다.
4. 배포가 완료되면 Pages 설정 화면에 표시된 주소에서 사이트를 엽니다.

별도의 빌드나 패키지 설치 없이 게시할 수 있습니다. 게시에 필요한 파일은 모두 `docs/`에 있으며, 원본 엑셀과 작업용 `output/` 폴더는 올리지 않아도 됩니다. [GitHub Pages 게시 원본 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 파일 위치

| 경로 | 내용 |
| --- | --- |
| [`docs/index.html`](docs/index.html) | 대시보드 시작 페이지. 로컬에서도 브라우저로 열 수 있습니다. |
| `docs/styles.css`, `docs/dashboard.js`, `docs/data.js` | 스타일, 필터·차트 동작, 비교 데이터 |
| `docs/assets/` | 표지 그림, 영상 포스터, 보고서 3쪽 미리보기 |
| `docs/media/` | 원본 PDF와 MP4의 배포용 파일 |
