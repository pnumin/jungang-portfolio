# 부산중앙고등학교 급식 웹앱

Node.js 20 이상에서 별도 패키지 설치 없이 실행할 수 있습니다. PowerShell에서 이 폴더를 열고 아래 명령을 실행한 다음 브라우저에서 [급식 웹앱](http://127.0.0.1:3000/)을 여세요.

```powershell
node server.mjs
```

첫 화면에서 한국 시간 기준 오늘의 식단을 조회합니다. 다른 날은 날짜를 입력하고 **식단 조회**를 누르세요. 급식이 등록되어 있으면 조식·중식·석식 등 식사별 메뉴를 표시하며, NEIS에서 제공한 열량·영양정보·원산지와 메뉴의 알레르기 번호를 확인할 수 있습니다.

인증키 없이 실행하면 NEIS의 샘플 호출을 사용합니다. 정식 사용 시 [NEIS 인증키 신청](https://open.neis.go.kr/portal/openapi/openApiKeyPage.do)을 통해 발급받은 키를 같은 PowerShell 세션의 `NEIS_API_KEY` 환경 변수에 설정하고 서버를 실행하세요. 키는 서버에서만 사용합니다.

```powershell
$env:NEIS_API_KEY = Read-Host 'NEIS 인증키'
node server.mjs
```

학교는 부산광역시교육청 `C10`, 부산중앙고등학교 `7150107`로 고정되어 있습니다. [학교기본정보](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17020190531110010104913&infSeq=2)와 [급식식단정보](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)를 참고했습니다.


## GitHub Pages

`index.html`, `style.css`, `app.js`, `neis.mjs`를 동일한 게시 폴더에 둡니다. 저장소에서 **Settings → Pages → Deploy from a branch**를 선택하고 파일을 올린 브랜치와 폴더를 지정합니다. Pages에서는 브라우저가 NEIS 샘플 API를 직접 호출하므로 Node 서버나 인증키 설정 없이 급식을 조회할 수 있습니다. 정식 인증키는 로컬 서버의 환경 변수에만 설정하세요.
