# 2025~2026년 대학 등록금 대시보드

학교·캠퍼스별 등록금을 설립구분과 지역으로 비교하고, PDF 보고서와 모션그래픽을 볼 수 있는 정적 웹페이지입니다.

## GitHub Pages에 배포

1. 이 폴더 **안의 파일과 폴더**를 GitHub 저장소의 `main` 브랜치 루트에 커밋합니다. `index.html`과 `.nojekyll`이 저장소 최상단에 있어야 합니다.
2. 저장소의 **Settings → Pages**로 이동합니다.
3. **Source**에서 **Deploy from a branch**를 선택하고, **Branch**를 `main`, 폴더를 `/(root)`로 지정해 저장합니다.
4. 배포가 완료되면 Pages 설정의 **Visit site**에서 웹페이지를 엽니다. 프로젝트 사이트의 기본 주소는 `https://<계정명>.github.io/<저장소명>/` 형식입니다.

기존 저장소의 `/docs`를 배포 폴더로 쓰려면 이 폴더 안의 파일 전체를 `docs/`에 넣고, 3단계에서 `/docs`를 선택합니다.

모든 화면과 미디어는 상대 경로를 사용합니다. 설치, 빌드 명령, 서버 코드는 필요하지 않습니다. 로컬에서는 `index.html`을 브라우저로 열어 확인할 수 있습니다.

## 파일 구성

| 위치 | 내용 |
| --- | --- |
| `index.html` | 대시보드 진입점 |
| `assets/styles.css`, `assets/dashboard.js` | 화면 디자인과 필터, 차트, 미디어 동작 |
| `assets/tuition-data.js` | 두 연도의 학교·캠퍼스 등록금 데이터 |
| `assets/media/` | 원본 PDF, MP4, 영상 표지 |
| `assets/report-pages/` | PDF 5쪽 미리보기 |
| `.nojekyll` | 작성된 정적 파일 그대로 배포 |

[GitHub Pages 배포 소스 설정 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

