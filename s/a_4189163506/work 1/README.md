# 대학 등록금 대시보드

2025년과 2026년 대학 등록금을 전체·사립·공립으로 비교하는 정적 웹페이지입니다. 설치나 별도 빌드 없이 [docs/index.html](docs/index.html)을 브라우저에서 열 수 있습니다.

## GitHub Actions로 게시

1. [dashboard1 저장소](https://github.com/korambite8-creator/dashboard1)의 기본 브랜치에 `docs/`와 `.github/workflows/pages.yml`을 같은 구조로 올립니다. ZIP을 사용하는 경우 압축을 풀고, 저장소 최상위에 `docs`와 `.github`가 나란히 보이게 넣습니다.
2. [Settings → Pages](https://github.com/korambite8-creator/dashboard1/settings/pages)의 **Build and deployment**에서 **Source**를 **GitHub Actions**로 선택합니다.
3. [Actions](https://github.com/korambite8-creator/dashboard1/actions)에서 **Deploy dashboard to GitHub Pages → Run workflow**를 눌러 기본 브랜치에서 실행합니다. 이후 기본 브랜치에 배포 파일 변경을 올리면 자동으로 재배포됩니다.
4. 실행이 성공하면 **Settings → Pages**의 **Visit site**를 누릅니다. 예상 주소는 [korambite8-creator.github.io/dashboard1/](https://korambite8-creator.github.io/dashboard1/)입니다.

Actions에 템플릿 목록만 보이면 저장소의 **Code** 탭에서 기본 브랜치에 `.github/workflows/pages.yml`이 들어갔는지 확인합니다. 워크플로 로그가 누락된 파일을 표시하면 해당 경로에 파일을 올린 뒤 다시 실행합니다. [GitHub Pages 워크플로 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 배포 폴더

```text
.github/workflows/pages.yml
docs/
├── .nojekyll
├── index.html
└── assets/
    ├── dashboard.css
    ├── dashboard.js
    ├── data/
    │   ├── tuition-data.js
    │   ├── 2025.xlsx
    │   └── 2026.xlsx
    └── media/
        ├── tuition-report.pdf
        ├── tuition-motion.mp4
        └── tuition-poster.jpg
```

게시 후에는 `docs/` 안의 PDF, MP4, XLSX도 사이트에서 접근할 수 있습니다. 페이지가 사용하는 자산 경로는 모두 상대 경로입니다. 디자인 기준은 [DESIGN.md](DESIGN.md)에 있습니다.
