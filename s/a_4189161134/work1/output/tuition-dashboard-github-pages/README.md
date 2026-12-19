# 대학등록금 대시보드

2025년과 2026년의 등록금을 두 해에 공통으로 있는 학교·캠퍼스 237건을 기준으로 비교합니다. 설립유형·지역·학교 범위별 필터와 학교별 상세 표, PDF 보고서, 한국어 내레이션 영상을 제공합니다.

## GitHub Pages에 올리기

1. GitHub에서 이 대시보드 전용 저장소를 만듭니다.
2. 배포 ZIP을 풀어 나온 파일과 `assets` 폴더를 저장소의 **최상위**에 올립니다. 저장소의 **Code → Add file → Upload files**에서 올릴 수 있습니다. 커밋한 뒤 Code 탭에 `index.html`과 `assets`가 바로 보이면 됩니다.
3. 저장소에서 **Settings → Pages**를 엽니다. **Source**는 **Deploy from a branch**, 브랜치는 파일을 올린 **main**, 폴더는 **/(root)**를 선택한 뒤 **Save**를 누릅니다.
4. 배포가 끝나면 **Settings → Pages**에 표시되는 주소로 접속합니다. 일반 프로젝트 주소는 `https://계정명.github.io/저장소명/` 형식입니다.

[GitHub Pages 게시 위치 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub에서 파일 업로드](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)

## 배포 파일

| 경로 | 역할 |
| --- | --- |
| `index.html` | 대시보드 진입 페이지 |
| `styles.css` | 레이아웃과 반응형 스타일 |
| `data.js` | 학교·캠퍼스별 등록금 비교 데이터 |
| `dashboard.js` | 필터, 차트, 학교별 표, PDF 페이지 탐색 |
| `assets/` | 표지 이미지, PDF와 페이지 미리보기, MP4 |
| `.nojekyll` | GitHub Pages 정적 파일 게시 설정 |

로컬에서는 `index.html`을 브라우저로 열면 됩니다. GitHub Pages에서도 별도 빌드나 서버 설정 없이 같은 파일을 사용합니다.
