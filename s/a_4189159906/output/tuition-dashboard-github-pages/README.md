# 2025–2026 대학 등록금 대시보드

두 해에 모두 등록금이 양수인 237개 학교·캠퍼스를 비교합니다. 설립구분과 지역 필터를 함께 적용하면 평균 등록금, 그래프, 학교별 표가 갱신됩니다.

## GitHub Pages에 배포하기

1. GitHub 저장소의 `main` 브랜치 루트에 이 폴더의 파일을 올립니다. 압축 파일을 사용하는 경우 먼저 압축을 풀고, `index.html`과 `.nojekyll`이 저장소 루트에 있도록 올립니다.
2. 저장소에서 **Settings → Pages**로 이동합니다. **Build and deployment → Source**에서 **Deploy from a branch**를 선택합니다.
3. **Branch**에서 `main`과 `/(root)`를 선택하고 **Save**를 누릅니다.
4. 배포가 끝나면 **Settings → Pages**에서 사이트 주소를 확인합니다. 일반 프로젝트 저장소의 기본 주소 형식은 `https://사용자명.github.io/저장소명/`입니다.

기존 저장소에서 사이트 파일을 `docs` 폴더에 둘 경우 `index.html`과 `.nojekyll`을 모두 그 폴더에 넣고, Pages 설정에서 `/docs`를 선택합니다.

[GitHub Pages 배포 설정 공식 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 파일 구성

| 파일 | 용도 |
| --- | --- |
| `index.html` | 화면, 스타일, 필터 코드, 학교별 비교 데이터를 담은 정적 페이지 |
| `.nojekyll` | GitHub Pages가 HTML을 Jekyll로 처리하지 않도록 하는 빈 파일 |
| `README.md` | 배포 안내 |

`index.html`을 브라우저에서 직접 열어 미리 볼 수 있습니다. 별도 빌드나 외부 API가 필요하지 않습니다.

## 데이터 기준

2025년과 2026년 등록금 현황을 학교명과 캠퍼스 표기로 연결했습니다. 공립·국립에는 국립, 공립, 국립대법인, 특별법국립이 포함됩니다. 2026년 지역 분류에 맞춰 2025년의 전남과 광주를 ‘전남광주’로 합쳤습니다. 웹페이지를 배포하면 HTML에 포함된 학교별 비교 데이터도 함께 제공됩니다.
