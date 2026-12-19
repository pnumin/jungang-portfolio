# 대학 등록금 대시보드 GitHub Pages 배포

이 폴더에는 설립구분·지역 필터가 있는 정적 대시보드와 PDF 보고서, MP4 영상 두 편이 들어 있습니다. 배포할 사이트의 진입 파일은 [docs/index.html](docs/index.html)입니다. 브라우저로 직접 열어 미리 볼 수 있습니다.

## GitHub에서 공개하기

1. GitHub 저장소의 `main` 브랜치에 이 폴더의 **내용 전체**를 추가합니다. 저장소 최상위에 `docs/`와 `README.md`가 나란히 있어야 합니다. `docs/.nojekyll`도 함께 커밋합니다.
2. 저장소에서 **Settings → Pages**를 엽니다.
3. **Build and deployment**에서 **Source → Deploy from a branch**를 선택합니다. 브랜치는 `main`, 폴더는 `/docs`를 선택하고 **Save**를 누릅니다.
4. 배포가 완료되면 Pages 설정에 표시된 주소를 엽니다. 일반적인 프로젝트 사이트 주소는 `https://<사용자명>.github.io/<저장소명>/`입니다.

브랜치와 게시 폴더 설정은 [GitHub Pages 공식 문서](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)에서 확인할 수 있습니다.

## 게시 파일

| 경로 | 내용 |
| --- | --- |
| `docs/index.html` | 대시보드 |
| `docs/dashboard/` | 스타일, 브라우저 스크립트, 205개 학교·캠퍼스의 비교 데이터 |
| `docs/media/tuition-report.pdf` | 등록금 시각화 보고서 |
| `docs/media/tuition-motion.mp4` | 분석 모션그래픽 |
| `docs/media/tuition-quiz.mp4` | 한국어 욕설 한 번과 오답·정답 비교 장면이 포함된 교육용 영상 |

대시보드는 경로를 상대 주소로 읽으므로 저장소 이름이나 사이트 주소가 바뀌어도 동일한 폴더 구조를 사용할 수 있습니다. 화면은 `docs/`에 포함된 데이터와 미디어 파일을 사용하고, 원본 Excel과 Word는 배포 패키지 밖에 있습니다.
