# 대학등록금 대시보드

2025·2026년 대학등록금을 설립구분, 지역, 학교 유형으로 비교하는 정적 웹 대시보드입니다. 배포본에는 학교별 등록금 데이터, 시각화 보고서 PDF, 한국어 내레이션과 자막이 담긴 모션그래픽 MP4가 들어 있습니다.

## GitHub Pages에 게시하기

1. GitHub 저장소의 기본 브랜치에 `docs/` 폴더를 통째로 올립니다. `docs/.nojekyll`도 함께 추가합니다.
2. 저장소에서 **Settings → Pages**를 엽니다. **Build and deployment → Source**에서 **Deploy from a branch**를 선택합니다.
3. 파일을 올린 브랜치(예: `main`)와 **`/docs`**를 선택해 저장합니다.
4. 배포가 완료되면 **Settings → Pages**에 표시된 주소에서 대시보드를 엽니다. [GitHub Pages 게시 소스 설정 공식 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 배포 파일 구성

| 경로 | 내용 |
|---|---|
| `docs/index.html` | 대시보드 시작 페이지 |
| `docs/assets/` | 스타일, 필터·차트 코드, 학교별 등록금 데이터 |
| `docs/media/` | 보고서 PDF, 모션그래픽 MP4, 영상 미리보기 |
| `docs/data/` | 페이지에서 내려받을 수 있는 2025·2026년 원본 XLSX |
| `docs/.nojekyll` | 정적 파일을 그대로 게시하는 설정 |

설치나 빌드 과정 없이 `docs/index.html`을 브라우저에서 열어 확인할 수 있습니다. 모든 리소스 경로는 페이지를 기준으로 연결되어 있어 저장소 이름이 포함된 GitHub Pages 주소에서도 동작합니다. 데이터를 갱신할 때는 원본 XLSX와 `docs/assets/data.js`를 함께 교체합니다.
