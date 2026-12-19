# 대학 등록금 대시보드 GitHub Pages 배포

`docs/` 폴더가 배포용 사이트입니다. HTML, CSS, JavaScript, 필터에 사용되는 데이터, PDF 보고서, MP4 영상이 들어 있습니다. 별도 설치나 빌드 단계 없이 동작합니다.

## 배포

1. GitHub 저장소의 게시할 브랜치에 `docs/` 폴더를 통째로 추가합니다. `docs/.nojekyll`도 포함합니다.
2. 저장소의 **Settings → Pages**를 엽니다.
3. **Source**에서 **Deploy from a branch**를 선택합니다. 브랜치에서 파일을 올린 브랜치(예: `main`)를 선택하고 폴더는 **`/docs`**로 지정한 뒤 **Save**를 누릅니다.
4. 배포가 끝나면 Pages 설정 화면에 표시되는 주소를 엽니다. 일반적인 프로젝트 사이트 주소는 `https://<계정>.github.io/<저장소>/`입니다.

[GitHub Pages 게시 소스 설정 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 파일 위치

| 경로 | 용도 |
| --- | --- |
| `docs/index.html` | 대시보드 시작 페이지 |
| `docs/.nojekyll` | 정적 파일을 그대로 게시하는 표시 파일 |
| `docs/assets/styles.css` | 화면 스타일 |
| `docs/assets/dashboard.js` | 필터, 그래프, 표, 미디어 탭 |
| `docs/assets/tuition-data.js` | 일반 대학교 205개 학교·캠퍼스의 비교 데이터 |
| `docs/assets/tuition-report.pdf` | 등록금 분석 보고서 |
| `docs/assets/tuition-motion.mp4` | 내레이션이 포함된 모션그래픽 |

배포에 필요한 폴더는 `docs/`이며, 원본 엑셀과 Word 파일은 업로드할 필요가 없습니다. 대시보드에서 사용하는 학교별 등록금 데이터와 PDF·MP4는 게시된 페이지에서 열람할 수 있습니다.
