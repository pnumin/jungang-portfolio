# 2025~2026 대학 등록금 대시보드

`docs/`에 설립유형·지역별 등록금 비교 화면과 PDF 보고서, MP4 모션그래픽이 들어 있습니다.

## GitHub Pages에 게시

1. `docs/` 폴더를 GitHub 저장소의 최상위에 추가하고 기본 브랜치에 푸시합니다. `docs/.nojekyll`도 함께 추가합니다.
2. 저장소에서 **Settings → Pages → Build and deployment**로 이동합니다.
3. **Source**에서 **Deploy from a branch**를 선택합니다. 기본 브랜치와 **/docs**를 선택한 뒤 **Save**를 누릅니다.
4. 배포가 완료되면 **Settings → Pages**에 표시되는 주소를 엽니다.

[GitHub Pages 게시 소스 설정](https://docs.github.com/ko/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 로컬에서 열기

`docs/index.html`을 브라우저에서 엽니다. 배포할 때는 HTML, CSS, 자바스크립트와 `media/` 폴더의 상대 경로를 유지합니다.

| 경로 | 내용 |
| --- | --- |
| `docs/index.html` | 대시보드 진입 페이지 |
| `docs/style.css`, `docs/app.js` | 디자인, 필터, PDF·MP4 전환 |
| `docs/data.js` | 지역·설립유형별 집계 데이터 |
| `docs/media/tuition-report.pdf` | PDF 분석 보고서 |
| `docs/media/tuition-motion.mp4` | 한국어 내레이션이 포함된 모션그래픽 |
| `docs/.nojekyll` | 정적 파일을 그대로 게시하는 설정 |
