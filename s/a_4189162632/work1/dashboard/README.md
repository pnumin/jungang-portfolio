# 대학 등록금 대시보드

2025–2026년 대학 등록금 자료를 설립구분과 지역별로 비교하는 정적 웹사이트입니다. HTML, CSS, JavaScript와 사진, PDF, MP4가 모두 이 폴더에 있습니다.

## GitHub Pages에 배포하기

1. 새 GitHub 저장소를 만들거나 기존 저장소를 선택합니다.
2. 배포 ZIP을 사용한다면 먼저 압축을 풉니다. `index.html`, `.nojekyll`, JavaScript와 CSS 파일, `assets/` 폴더가 저장소 최상위에 오도록 **이 폴더의 내용물**을 `main` 브랜치에 올립니다. `assets/` 안의 경로와 파일명은 그대로 유지합니다.
3. 저장소의 **Settings → Pages → Build and deployment**에서 **Deploy from a branch**를 선택합니다. 브랜치를 `main`, 폴더를 `/(root)`로 지정한 뒤 **Save**를 누릅니다.
4. 배포가 완료되면 **Settings → Pages**의 **Visit site**에서 대시보드를 엽니다.

기존 프로젝트에서 웹 파일을 따로 관리하려면 이 폴더의 내용물을 저장소의 `docs/`에 넣고 Pages 소스 폴더를 `/docs`로 선택합니다. 별도 빌드 명령이나 서버 설정은 필요하지 않습니다. [GitHub Pages 배포 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 배포 파일

```text
.nojekyll
index.html
dashboard.css
dashboard.js
tuition-data.js
assets/
  character.png
  tuition-report.pdf
  tuition-motion.mp4
README.md
```

- `tuition-data.js`에는 두 엑셀 파일에서 추출한 학교·캠퍼스 단위 데이터가 들어 있습니다. 설립구분과 지역 필터는 이 데이터를 사용합니다.
- `assets/`에는 대시보드에 표시되는 사진, 6쪽 PDF 보고서, 한국어 내레이션과 입 모양 애니메이션이 들어간 MP4가 있습니다.
- `index.html`을 브라우저에서 열면 로컬에서도 볼 수 있습니다. 배포 후에는 설립구분과 지역 필터, PDF 표시, MP4 재생을 확인하면 됩니다.
