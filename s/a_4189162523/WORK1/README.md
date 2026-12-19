# 2025–2026 대학등록금 대시보드

같은 대학·캠퍼스의 두 해 등록금을 설립구분과 지역별로 비교합니다. 대시보드에서 등록금 차트, 대학 목록, 시각화 보고서와 모션그래픽을 볼 수 있습니다.

## 로컬에서 열기

브라우저에서 [docs/index.html](docs/index.html)을 엽니다. 페이지와 자료가 모두 `docs/` 안에 있어 별도 설치나 빌드가 필요 없습니다.

## GitHub Pages로 배포

1. 저장소 루트에 `docs/` 폴더를 올립니다. `docs/.nojekyll`도 함께 올립니다.
2. GitHub 저장소의 **Settings → Pages**에서 **Source**를 **Deploy from a branch**로 설정합니다.
3. `docs/`를 올린 브랜치(`main` 등)와 **/docs**를 선택하고 **Save**를 누릅니다.
4. 배포가 완료되면 Pages 화면에서 **Visit site**를 누릅니다. 프로젝트 사이트 주소는 보통 `https://<계정>.github.io/<저장소>/` 형식입니다.

[GitHub Pages 배포 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 배포 파일

- `docs/index.html`은 대시보드 시작 페이지입니다.
- `docs/assets/`에는 스타일, 동작 코드, 데이터, 원본 PDF, MP4가 들어 있습니다.
- `docs/assets/report/`에는 웹에서 넘겨 보는 PDF 6쪽이 들어 있습니다.
- `docs/assets/source/`에는 대시보드에서 내려받을 수 있는 2025·2026년 원자료가 들어 있습니다.
