# 부산중앙고등학교 급식 식단표

## GitHub Pages에 올리기

1. GitHub 저장소의 기본 브랜치 맨 위에 `index.html`, `app.js`, `neis.mjs`, `style.css`, `cafeteria.webp`를 올립니다. 저장소에서 **Code → Add file → Upload files**를 사용할 수 있습니다.
2. **Settings → Pages → Build and deployment → Source**에서 **Deploy from a branch**를 선택합니다.
3. 기본 브랜치(예: `main`)와 **/(root)**를 선택하고 **Save**를 누릅니다. 같은 화면에 게시 주소가 표시됩니다.

Pages에서는 나이스 공개 API를 브라우저에서 조회하므로 별도의 워크플로 파일이나 Node 서버 없이 작동합니다. GitHub Free에서는 공개 저장소에서 Pages를 사용할 수 있습니다. [GitHub Pages 공식 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 이 PC에서 실행

Node.js 20 이상과 인터넷 연결이 필요합니다. 이 폴더에서 다음 명령을 실행한 뒤 [급식 식단표](http://127.0.0.1:4173)를 엽니다.

```powershell
node server.mjs
```

첫 화면에는 한국 시간 기준 오늘의 식단이 표시됩니다. 달력에서 날짜를 선택한 뒤 **식단 조회**를 누르거나, 날짜 옆의 화살표로 하루씩 이동할 수 있습니다.

학교 코드 `7150107`과 부산광역시교육청 코드 `C10`으로 [나이스 급식식단정보](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)를 조회합니다. 기본 실행 시 공개 샘플 호출을 사용합니다. 정식 API 이용 시 발급받은 인증키를 서버 환경 변수로 설정한 뒤 다시 실행하세요.

```powershell
$env:NEIS_API_KEY = '발급받은_키'
node server.mjs
```

## 배너 이미지

ImageGen 기본 도구로 만든 예시 이미지를 `cafeteria.webp`에 저장했습니다. 프롬프트는 짙은 초록색 테이블 위 한국 학교 급식판을 위에서 찍은 사실적인 사진으로, 밥, 치킨, 김치, 채소 반찬, 국을 담고 왼쪽에 제목 공간을 남기도록 지정했습니다.
