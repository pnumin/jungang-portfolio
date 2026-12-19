# 대학 등록금 대시보드

2025년과 2026년 일반대학 등록금을 설립구분과 지역으로 비교하는 정적 웹페이지입니다. 브라우저에서 `index.html`을 열면 로컬에서도 사용할 수 있습니다.

## GitHub Pages에 게시

1. `github-pages` 폴더 **안의 항목**을 GitHub 저장소의 `main` 브랜치 최상위에 올립니다. `index.html`, `assets`, 숨김 파일 `.nojekyll`을 함께 포함합니다.
2. 저장소의 **Settings → Pages**로 이동합니다. **Build and deployment**에서 **Deploy from a branch**를 선택하고 `main`과 `/(root)`를 지정한 뒤 저장합니다.
3. 같은 설정 화면에서 게시 주소가 표시되면 접속합니다. 프로젝트 사이트의 주소는 보통 `https://<계정>.github.io/<저장소>/` 형식입니다.

[GitHub Pages 게시 소스 설정 공식 문서](https://docs.github.com/ko/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 파일 구성

| 파일 또는 폴더 | 내용 |
| --- | --- |
| `index.html` | 대시보드 진입 페이지 |
| `assets/css/` | 흑백 디자인과 반응형 화면 스타일 |
| `assets/js/` | 필터, 표, PDF 미리보기 동작 및 비교 데이터 |
| `assets/pdf/`, `assets/video/` | PDF 원본과 MP4 |
| `assets/preview/` | PDF 페이지 이미지와 영상 표지 |
| `assets/data/` | 대시보드에 연결된 2025년과 2026년 원자료 |
| `.nojekyll` | 정적 파일을 그대로 게시하기 위한 GitHub Pages 설정 |

서버 코드나 별도 빌드 없이 작동합니다. PDF, MP4, 엑셀 원자료가 사이트에서 열리므로 게시 전에 공개 범위를 확인하세요.
