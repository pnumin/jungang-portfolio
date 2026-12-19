# 대학 등록금 대시보드

2025–2026년 대학 등록금 자료를 설립유형과 지역으로 비교하는 정적 웹페이지입니다. `index.html`을 브라우저에서 열면 로컬에서도 사용할 수 있습니다.

## GitHub Pages에 게시

1. GitHub 저장소의 `main` 브랜치 루트에 **이 폴더 안의 파일과 하위 폴더**를 그대로 올립니다. `index.html`과 숨김 파일 `.nojekyll`이 저장소 최상위에 있어야 합니다.
2. 저장소의 **Settings → Pages**에서 **Source**를 **Deploy from a branch**로 선택합니다. **Branch**는 `main`, 폴더는 `/(root)`로 선택한 뒤 **Save**를 누릅니다.
3. 배포가 완료되면 Pages 설정에 표시된 주소를 엽니다. 일반 프로젝트 저장소의 주소 형식은 `https://<계정>.github.io/<저장소>/`입니다. [GitHub Pages 게시 설정 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

| 파일 | 역할 |
| --- | --- |
| `index.html` | 대시보드 진입 페이지 |
| `dashboard/` | 스타일, 필터 코드, 등록금 데이터, PDF 페이지 미리보기 |
| `media/` | PDF 보고서 원본 및 MP4 영상 |
| `DESIGN.md` | 대시보드에 적용한 디자인 기준 |
| `.nojekyll` | 정적 파일을 그대로 게시하도록 지정 |

필터 데이터는 브라우저에서 불러오는 `dashboard/tuition-data.js`에 들어 있습니다. 게시할 때 이 데이터와 PDF·MP4는 웹에서 열 수 있게 됩니다.
