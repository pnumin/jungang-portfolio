# 2025–2026년 대학 등록금 대시보드

설립유형과 지역을 함께 선택해 대학 등록금과 전년 대비 변화를 비교할 수 있는 정적 웹사이트입니다. 학교·캠퍼스별 검색, PDF 보고서 8쪽, 한국어 내레이션이 포함된 MP4 영상도 제공합니다.

## 파일 구성

| 경로 | 내용 |
| --- | --- |
| [index.html](index.html) | 대시보드 시작 페이지 |
| [dashboard/](dashboard/) | 화면 스타일, 필터·차트 코드, 분석용 데이터, 표지와 PDF 미리보기 이미지 |
| [output/pdf/](output/pdf/) | 대시보드에서 열 수 있는 원본 PDF 보고서 |
| [output/video/](output/video/) | 대시보드에서 재생하는 MP4 영상 |
| [DESIGN.md](DESIGN.md) | 디자인 가이드 |
| `.nojekyll` | 별도 빌드 없이 정적 파일을 게시하는 설정 |

로컬에서 확인하려면 브라우저로 [index.html](index.html)을 엽니다. GitHub에 올릴 때도 위 폴더 구조를 유지합니다.

## GitHub Pages에 게시하기

1. GitHub 저장소를 만든 뒤 이 프로젝트의 파일을 게시할 브랜치에 커밋하고 푸시합니다. 아래 명령의 `OWNER/REPOSITORY`를 실제 저장소 경로로 바꿉니다.

   ```sh
   git add -- .gitignore .nojekyll README.md DESIGN.md index.html dashboard output/pdf output/video
   git commit -m "Prepare tuition dashboard for GitHub Pages"
   git remote add origin https://github.com/OWNER/REPOSITORY.git
   git push -u origin HEAD
   ```

   `origin`이 이미 연결되어 있다면 `git remote add origin` 줄은 건너뜁니다.

2. 저장소의 **Settings → Pages**에서 **Deploy from a branch**를 선택합니다. 파일을 푸시한 브랜치와 **/ (root)** 폴더를 선택한 뒤 저장합니다. [GitHub Pages 게시 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
3. 배포가 완료되면 Pages 설정의 **Visit site**에서 접속해 필터, PDF, MP4를 확인합니다. [게시된 사이트 확인](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site#viewing-your-published-site)

## 데이터와 공개 파일

원자료는 `2025.xlsx`와 `2026.xlsx`의 등록금 현황 시트입니다. 웹사이트에는 2026년 등록금이 양수인 학교·캠퍼스 244개와 그중 전년 비교가 가능한 237개의 수치를 표시합니다. 사이트에 사용되는 분석용 데이터와 PDF·MP4는 게시 파일에 포함됩니다. 원본 엑셀과 편집용 Word 파일은 `.gitignore`로 기본 커밋 대상에서 제외합니다.
