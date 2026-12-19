# 부산중앙고등학교 급식실

날짜별 중식·석식 등 등록된 급식과 알레르기 번호, 열량, 영양 정보, 원산지를 조회합니다. 처음 열면 한국 시간 기준 오늘을 조회합니다.

## 실행

인터넷에 연결된 환경에서 Node.js 20 이상으로 실행합니다. 별도의 패키지 설치는 필요 없습니다.

```powershell
node server.mjs
```

브라우저에서 [급식실 열기](http://localhost:3000)를 선택합니다. 종료하려면 실행 중인 터미널에서 Ctrl+C를 누릅니다.

기본 실행은 나이스의 공개 샘플 호출을 사용합니다. 공식 인증키가 있다면 실행 전에 PowerShell 환경 변수로 설정할 수 있습니다.

```powershell
$env:NEIS_API_KEY = '발급받은 인증키'
node server.mjs
```

조회 대상은 부산광역시교육청 `C10`, 부산중앙고등학교 `7150107`입니다. [나이스 급식식단정보 Open API](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)
