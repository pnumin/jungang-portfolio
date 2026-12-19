# 대학 등록금 대시보드

2025년과 2026년 대학 등록금을 학교 종류와 지역으로 비교하는 정적 웹사이트입니다. 루트의 `index.html`에는 대시보드와 데이터, PDF, MP4가 모두 들어 있습니다. 별도 빌드나 패키지 설치 없이 실행됩니다.

## dashboard1에 게시

`hs69290/dashboard1`은 현재 `main` 브랜치의 루트에서 게시합니다. 이 폴더의 `index.html` 하나를 저장소의 `main` 브랜치 루트에 추가합니다. Pages의 **/ (root)** 설정을 그대로 사용합니다.

배포가 끝나면 [대시보드 주소](https://hs69290.github.io/dashboard1/)에서 확인합니다.

## 파일을 나눠서 게시하는 경우

1. GitHub 저장소의 기본 브랜치 루트에 이 폴더 안의 `docs/`와 `README.md`를 올립니다. 저장소 루트에서 `docs/index.html` 경로로 열 수 있게 배치합니다.
2. 저장소의 **Settings → Pages**로 이동합니다. **Build and deployment**에서 **Deploy from a branch**를 선택합니다.
3. 파일을 올린 브랜치(예를 들어 `main`)와 **/docs**를 선택한 뒤 **Save**를 누릅니다.
4. 게시가 끝나면 **Settings → Pages**에 표시되는 사이트 주소를 엽니다. 프로젝트 사이트의 기본 주소 형태는 `https://<계정>.github.io/<저장소>/`입니다.

설정 화면은 [GitHub Pages 게시 소스 공식 가이드](https://docs.github.com/ko/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)에서 확인할 수 있습니다.

## 로컬 미리보기

`index.html` 또는 `docs/index.html`을 브라우저에서 열 수 있습니다. 분리형의 PDF와 MP4는 `docs/assets/`에 있고, PDF 미리보기 이미지는 `docs/report-pages/`에 있습니다.

## 게시되는 자료

`docs/tuition-data.js`에는 대시보드에 필요한 학교·캠퍼스명, 학교 종류, 지역, 등록금이 들어 있습니다. 원본 엑셀과 Word 파일은 이 폴더에 포함되어 있지 않습니다. `docs/.nojekyll`은 정적 파일을 그대로 게시하기 위한 파일입니다.
