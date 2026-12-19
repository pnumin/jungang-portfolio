# 2025–2026 대학 등록금 대시보드

[대시보드](dashboard/index.html)에서 설립 유형과 지역을 선택하면 2025년과 2026년의 등록금과 학교별 변동을 비교할 수 있습니다.

## GitHub Pages 배포

1. 이 프로젝트를 GitHub 저장소에 추가합니다. [배포 워크플로](.github/workflows/pages.yml), [빌드 스크립트](scripts/build_pages.py), `dashboard/`, `data/`, `output/pdf/`가 저장소에 포함되어야 합니다.
2. GitHub 저장소의 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다. [GitHub Pages 설정 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. 기본 브랜치에 변경 사항을 푸시하거나 **Actions → Deploy dashboard to GitHub Pages → Run workflow**에서 기본 브랜치로 실행합니다. 실행이 성공하면 배포 작업 또는 **Settings → Pages**에서 사이트 주소를 열 수 있습니다.

배포 사이트에는 대시보드, 대시보드에서 연결하는 PDF 보고서, 2025·2026년 엑셀 원자료가 포함됩니다. 공개 Pages 사이트에서는 이 파일들을 방문자가 내려받을 수 있습니다.

## 로컬 미리보기

바로 보려면 `dashboard/index.html`을 브라우저에서 엽니다. 배포본과 같은 구조를 확인하려면 Python 3으로 아래 명령을 실행합니다.

```sh
python scripts/build_pages.py _site
python -m http.server 8000 --directory _site
```

브라우저에서 [로컬 대시보드](http://localhost:8000/)를 엽니다.
