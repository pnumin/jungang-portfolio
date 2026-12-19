# 대학 등록금 대시보드

2025년과 2026년의 대학교·캠퍼스 205곳을 비교하는 정적 웹 대시보드입니다. 설립구분·지역 필터, PDF 뷰어, MP4 플레이어가 포함되어 있습니다.

## GitHub Pages 배포

1. 이 저장소의 `docs` 폴더와 그 안의 파일을 `main` 브랜치에 올립니다. `docs/.nojekyll`과 `docs/media`도 함께 포함합니다.
2. 저장소에서 **Settings → Pages**를 엽니다.
3. **Build and deployment**의 **Source**에서 **Deploy from a branch**를 선택합니다.
4. **Branch**는 `main`, 폴더는 `/docs`를 선택한 뒤 **Save**를 누릅니다. 배포 후 Pages 화면의 **Visit site**에서 주소를 확인할 수 있습니다.

별도 빌드 명령이나 패키지 설치가 필요 없습니다. 공식 절차는 [GitHub Pages 게시 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)에서 확인할 수 있습니다.

## 게시 파일

`docs/index.html`이 시작 페이지입니다. `docs/media`에는 분석 보고서 PDF와 한국어 나레이션이 포함된 MP4를 담았습니다. 브라우저에서 동작하는 필터는 `docs/tuition-data.js`에 포함된 비교 대상 205곳의 학교명, 설립구분, 지역, 두 해 등록금을 사용합니다. Pages에 게시하면 해당 데이터와 PDF·MP4를 방문자가 열 수 있습니다.
