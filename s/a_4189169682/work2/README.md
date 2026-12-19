# 부산중앙고등학교 급식표

날짜별 급식 메뉴, 열량, 알레르기, 영양 및 원산지 정보를 조회하는 웹앱입니다. 부산광역시교육청 코드 `C10`과 부산중앙고등학교 코드 `7150107`을 사용합니다.

## 실행

Node.js 20 이상이 필요합니다. [나이스 교육정보 개방 포털 개발자 가이드](https://open.neis.go.kr/portal/guide/apiGuidePage.do)에서 Open API 인증키를 신청하세요.

PowerShell에서 다음 명령을 실행한 뒤 [웹앱](http://127.0.0.1:3000)을 여세요.

```powershell
Set-Location -LiteralPath 'C:\Users\Admin\Desktop\work1218\work2'
$env:NEIS_API_KEY = Read-Host '나이스 API 인증키' -MaskInput
node server.mjs
```

`-MaskInput`은 PowerShell 7.2 이상에서 지원됩니다. Windows PowerShell에서는 해당 옵션을 빼고 실행할 수 있습니다. 인증키는 브라우저에 전송하지 않고 서버의 환경 변수에서 읽습니다. 기본 포트가 사용 중이면 `$env:PORT = '3001'`을 설정하고 해당 포트로 접속하세요.

[나이스 급식식단정보 Open API](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)