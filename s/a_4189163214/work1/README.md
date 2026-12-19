# 대학 등록금 대시보드

2025–2026년 공통 학교·캠퍼스 237곳의 등록금을 비교합니다. 설립유형과 지역으로 필터링할 수 있으며, PDF 보고서와 MP4 모션그래픽을 함께 제공합니다.

## 로컬에서 열기

브라우저에서 [대시보드](docs/index.html)를 엽니다. 패키지 설치와 빌드 과정 없이 사용할 수 있습니다.

## GitHub Pages에 게시하기

1. 게시할 GitHub 저장소의 루트에 이 프로젝트의 `docs/` 폴더를 그대로 올립니다. `docs/.nojekyll` 파일까지 함께 포함합니다.
2. 저장소에서 **Settings → Pages**로 이동합니다. **Build and deployment**의 **Source**에서 **Deploy from a branch**를 선택합니다.
3. 파일을 올린 브랜치(예: `main`)와 **/docs**를 선택한 뒤 **Save**를 누릅니다. 게시가 끝나면 같은 설정 화면에 표시된 주소로 사이트를 엽니다.

[GitHub Pages 게시 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 게시 파일

| 경로 | 내용 |
| --- | --- |
| `docs/index.html` | 대시보드 시작 페이지 |
| `docs/dashboard/` | 화면 스타일, 필터, 등록금 데이터, 보고서 미리보기 |
| `docs/media/` | 원본 PDF와 MP4 |

사이트에 필요한 파일은 `docs/`에 들어 있습니다. 원본 Excel과 Word, 작업 산출물 폴더는 Git에서 제외하도록 설정했습니다.
