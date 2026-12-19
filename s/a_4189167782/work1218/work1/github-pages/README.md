# 2025–2026 대학 등록금 대시보드

설립유형과 지역별로 등록금을 비교하는 정적 웹사이트입니다. 대시보드에서 PDF 보고서와 한국어 내레이션이 담긴 MP4 영상을 볼 수 있습니다.

## GitHub Pages 배포

1. 이 폴더의 **내용 전체**를 GitHub 저장소의 `main` 브랜치 최상위에 올립니다. 저장소 최상위에 `index.html`, `.nojekyll`, `assets/`가 있어야 합니다.
2. 저장소에서 **Settings → Pages**로 이동합니다. **Source**에서 **Deploy from a branch**를 선택하고, 브랜치는 `main`, 폴더는 `/(root)`로 설정한 뒤 **Save**를 누릅니다.
3. 배포가 끝나면 **Settings → Pages**에 표시되는 주소로 접속합니다. 일반적인 프로젝트 주소는 `https://<계정명>.github.io/<저장소명>/` 형식입니다.

별도 빌드 명령은 필요 없습니다. `index.html`은 스타일, 데이터, PDF, MP4를 같은 폴더 구조의 상대경로로 불러옵니다. 로컬에서는 `index.html`을 브라우저로 열어 확인할 수 있습니다. [GitHub Pages 배포 설정 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 구성

| 경로 | 내용 |
| --- | --- |
| `index.html`, `style.css`, `dashboard.js` | 페이지, 스타일, 검색 및 필터 |
| `assets/data.js` | 2025년과 2026년 공통 학교·캠퍼스 237곳의 비교 데이터 |
| `assets/report-1.png`–`report-4.png` | PDF의 페이지별 미리보기 |
| `assets/video-poster.jpg` | 영상 표지 |
| `assets/media/` | PDF와 MP4 원본 |
| `.nojekyll` | GitHub Pages 정적 파일 게시 설정 |
