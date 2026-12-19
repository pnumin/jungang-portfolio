# 부산중앙고 급식표

Node.js 18 이상에서 실행합니다. 별도 패키지 설치가 필요 없습니다.

```powershell
node server.mjs
```

브라우저에서 [http://127.0.0.1:3000](http://127.0.0.1:3000)을 열고 날짜를 선택하세요.
앱을 열면 한국 시간 기준 오늘 식단을 먼저 조회합니다.

나이스의 부산광역시교육청 코드 `C10`과 부산중앙고등학교 코드 `7150107`로 선택한 날짜를 조회합니다.
나이스는 인증키 없이 최대 5건의 샘플 응답을 제공합니다. 발급받은 키를 사용하려면 실행 전에 PowerShell에서 `$env:NEIS_API_KEY = '발급받은 키'`를 설정하세요.

[나이스 급식식단정보 Open API](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)
