# 2025–2026 대학 등록금 대시보드

GitHub Pages에 배포할 정적 웹사이트입니다. 별도 빌드나 서버 설정 없이 HTML, CSS, JavaScript, MP4와 다운로드 파일을 제공합니다.

## GitHub Pages에 올리기

1. GitHub 저장소의 `main` 브랜치 루트에 이 폴더의 **내용물**을 올립니다. 저장소를 열었을 때 `index.html`, `.nojekyll`, `assets/`, `media/`, `downloads/`가 바로 보여야 합니다.
2. 저장소에서 **Settings → Pages → Build and deployment**로 이동합니다.
3. **Source**에 **Deploy from a branch**, **Branch**에 **main**, 폴더에 **/(root)**를 선택하고 **Save**를 누릅니다.
4. 게시가 끝나면 Pages 설정 화면에서 표시되는 주소를 엽니다. 일반 프로젝트 저장소의 기본 주소는 `https://<계정>.github.io/<저장소>/`입니다.

GitHub Pages에 게시하면 사이트와 다운로드 자료가 공개 사이트 방문자에게 제공됩니다. 사용 중인 저장소 계정의 Pages 설정은 저장소에서 확인할 수 있습니다.

[GitHub Pages 배포 설정 공식 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 파일 구성

| 경로 | 용도 |
| --- | --- |
| `index.html` | 대시보드 시작 페이지 |
| `.nojekyll` | 정적 파일 그대로 게시 |
| `assets/` | 디자인, 대시보드 동작, 가공 데이터, 영상 이미지 |
| `media/` | 웹 재생용 MP4 |
| `downloads/` | 2025·2026년 원자료와 시각화 PDF |

`index.html`을 브라우저에서 직접 열어 미리 볼 수 있습니다. 파일을 옮길 때는 폴더 구조를 함께 유지합니다. MP4는 웹 업로드 한도에 맞춘 배포용 사본입니다.
