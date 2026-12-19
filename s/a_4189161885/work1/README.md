# 2025–2026 대학 등록금 대시보드

설립구분과 지역에 따라 등록금 변화를 비교하고, 시각화 보고서와 한국어 나레이션이 포함된 분석 영상을 볼 수 있습니다. 설치나 빌드가 필요 없는 정적 사이트입니다.

## GitHub Pages 배포

1. `docs/` 폴더 전체를 GitHub 저장소의 `main` 브랜치에 올립니다. `docs/.nojekyll`도 함께 포함합니다.
2. 저장소의 **Settings → Pages → Build and deployment**를 엽니다.
3. **Source**에서 **Deploy from a branch**를 선택하고, 브랜치와 폴더를 **`main` → `/docs`**로 지정한 뒤 저장합니다.
4. 배포가 끝나면 **Settings → Pages → Visit site**에서 사이트를 엽니다. 저장소 프로젝트 주소는 일반적으로 `https://<계정명>.github.io/<저장소명>/` 형식입니다.

설정 경로는 [GitHub Pages 게시 소스 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)를 참고하세요.

게시 범위는 `docs/`입니다. 대시보드 코드와 비교 데이터, PDF, MP4가 공개됩니다. 원본 XLSX는 로컬 작업 폴더에 보관합니다. 저장소가 공개 상태라면 원본 XLSX를 저장소의 다른 경로에도 올리지 마세요.

## 파일 구조

```text
docs/
  .nojekyll
  index.html
  assets/       스타일, 대시보드 코드, 비교용 데이터, 영상 포스터
  media/        PDF 보고서와 MP4 영상
DESIGN.md       포트폴리오 랜딩 페이지 디자인 기준
index.html      등록금 분석과 급식정보 조회를 소개하는 포트폴리오
portfolio.css  포트폴리오 스타일
```

포트폴리오를 보려면 `index.html`을 브라우저로 엽니다. 등록금 대시보드는 `docs/index.html`에서 바로 열 수 있습니다. 대시보드를 수정할 때는 `docs/` 안의 파일을 편집합니다. 모든 대시보드 리소스 경로는 `docs/index.html` 기준 상대 경로입니다.
