# 대학 등록금 대시보드

2025–2026년 등록금 자료를 비교하는 정적 웹사이트다. 데이터는 `index.html`에 포함되어 있으며 별도 빌드나 API 설정 없이 실행할 수 있다.

## 파일 구성

```text
index.html
.nojekyll
assets/
  tuition-report.pdf
  tuition-motion.mp4
```

## GitHub Pages에 배포

1. 이 폴더 **안의 파일과 `assets` 폴더**를 GitHub 저장소의 `main` 브랜치 최상위에 올린다. 숨김 파일인 `.nojekyll`도 함께 올린다.
2. 저장소의 **Settings → Pages**에서 **Source**를 **Deploy from a branch**로 선택한다.
3. 브랜치를 **main**, 폴더를 **/ (root)**로 선택하고 **Save**를 누른다.
4. 배포가 완료되면 같은 설정 화면에 표시되는 사이트 URL을 연다.

PDF와 영상은 `index.html`을 기준으로 한 상대경로로 연결된다. 파일을 교체할 때는 `assets` 폴더와 파일 이름을 맞춘다.

[GitHub Pages 게시 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
