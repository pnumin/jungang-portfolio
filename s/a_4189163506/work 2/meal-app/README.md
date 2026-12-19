# 부산중앙고등학교 급식 안내

`index.html`을 더블 클릭하면 브라우저에서 앱이 열립니다. 이 방식은 인터넷을 통해 나이스의 공개 샘플 API로 직접 조회합니다.

## 서버로 실행하기

인증키로 조회하려면 Node.js 20 이상이 필요합니다. 이 폴더에서 아래 명령을 실행한 뒤 브라우저로 [http://127.0.0.1:3000](http://127.0.0.1:3000)을 여세요.

```powershell
node .\server.mjs
```

앱을 열면 한국 시간 기준 오늘의 급식을 조회합니다. 날짜를 선택하고 **식단 조회**를 누르거나 화살표로 하루씩 이동할 수 있습니다.

인증키를 설정하지 않으면 나이스의 샘플 호출을 사용합니다. 정식 사용 시 [나이스 개발자 가이드](https://open.neis.go.kr/portal/guide/apiGuidePage.do)에 따라 인증키를 발급한 뒤, 서버를 실행할 PowerShell에서 환경변수를 설정하세요.

```powershell
$env:NEIS_API_KEY = '발급받은 인증키'
node .\server.mjs
```

급식 데이터는 [나이스 급식식단정보 Open API](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)에서 가져옵니다. 조회에는 인터넷 연결이 필요하며 인증키는 서버에서만 사용합니다.
