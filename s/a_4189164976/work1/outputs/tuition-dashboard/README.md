
# 2025–2026 대학 등록금 대시보드

설립 구분과 지역별로 237곳의 평균 등록금을 비교하는 정적 웹페이지입니다. PDF 보고서와 한국어 내레이션이 있는 MP4 영상이 포함되어 있습니다.

## GitHub Pages 배포

1. ZIP을 풀고 안에 있는 파일과 `assets` 폴더를 저장소 루트에 올립니다. `index.html`과 `.nojekyll`은 같은 위치에 둡니다.
2. 저장소의 **Settings → Pages**에서 **Deploy from a branch**를 선택합니다.
3. 브랜치는 `main`, 폴더는 `/(root)`를 선택하고 저장합니다. 기본 브랜치 이름이 다르면 업로드한 브랜치를 선택합니다.
4. 배포가 완료되면 **Settings → Pages → Visit site**에서 주소를 열 수 있습니다.

[GitHub Pages 공식 배포 가이드](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 파일 구성

| 파일 및 폴더 | 용도 |
| --- | --- |
| `index.html` | 대시보드 시작 페이지 |
| `styles.css`, `dashboard.js` | 스타일, 차트, 필터와 PDF 페이지 이동 |
| `assets/tuition-data.js` | 필터 계산용으로 가공한 학교·캠퍼스 데이터 |
| `assets/report.pdf`, `assets/report-page-*.jpg` | PDF 원본과 페이지별 미리보기 |
| `assets/motion.mp4`, `assets/poster.jpg` | 모션그래픽과 영상 표지 |
| `.nojekyll` | 정적 파일을 그대로 게시하는 GitHub Pages 설정 |

`index.html`을 브라우저에서 열면 배포 전에도 대시보드와 미디어를 확인할 수 있습니다. 스타일과 미디어는 상대 경로를 사용하므로 저장소 이름이 포함된 주소에서도 동작합니다.

