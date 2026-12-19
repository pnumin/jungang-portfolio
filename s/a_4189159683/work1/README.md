# 부산 대학 공학계열 등록금 대시보드

부산 소재 대학교의 2025–2026년 공학계열 등록금 대시보드입니다. 전체·사립·공립 필터에 따라 요약, 차트, 학교별 표를 갱신합니다. 공립 필터에는 원자료의 국립대 3곳이 포함됩니다.

## GitHub Pages에 게시

1. GitHub 저장소의 게시할 브랜치에 `docs` 폴더를 구조 그대로 추가합니다.
2. 저장소의 **Settings → Pages → Build and deployment**에서 **Deploy from a branch**를 선택합니다.
3. 게시할 브랜치(예: `main`)와 **/docs**를 선택한 뒤 **Save**를 누릅니다. 배포가 완료되면 같은 설정 화면에서 사이트 주소를 열 수 있습니다.

[GitHub Pages 게시 소스 설정 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 배포 파일

| 경로 | 용도 |
| --- | --- |
| `docs/index.html` | 대시보드 시작 페이지 |
| `docs/assets/` | 스타일, 필터 코드, 분석 데이터, 이미지와 PDF 미리보기 |
| `docs/media/report.pdf` | 시각화 보고서 원본 |
| `docs/media/tuition-motion.mp4` | 웹 게시용 1080p 영상 |
| `docs/.nojekyll` | 정적 파일을 그대로 게시 |

모든 경로는 시작 페이지를 기준으로 상대 경로를 사용합니다. 로컬에서는 `docs/index.html`을 브라우저에서 바로 열 수 있습니다. 저장소의 이전 `index.html`은 새 경로로 연결됩니다. 엑셀과 Word 원자료, 제작용 `output/` 파일은 로컬 작업용이며 게시에 필요한 파일은 `docs/`에 들어 있습니다.
