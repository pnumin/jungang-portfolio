# 부산중앙고등학교 급식표

## GitHub Pages에 올리기

1. `index.html`, `styles.css`, `app.js`, `neis.js`를 GitHub 저장소의 최상단에 올립니다. 저장소 첫 화면의 파일 목록에서 `index.html`이 보이면 됩니다.
2. 저장소의 **Settings → Pages**를 엽니다.
3. **Build and deployment**에서 **Source → Deploy from a branch**를 선택합니다. 파일을 올린 브랜치(보통 `main`)와 **/ (root)**를 선택한 뒤 **Save**를 누릅니다.
4. 배포가 끝나면 같은 화면의 **Visit site**에서 급식표를 엽니다.

GitHub Pages 버전은 브라우저에서 나이스에 날짜별 데이터를 직접 요청합니다. 별도 서버나 개인 인증키 없이 나이스의 샘플 조회로 동작합니다. 샘플 응답은 요청당 5건까지이며, 나이스는 실제 운영 시 발급받은 인증키 사용을 안내합니다.

## 내 컴퓨터에서 실행하기

Node.js 18 이상에서 프로젝트 폴더를 열고 실행합니다. 추가 패키지 설치는 필요 없습니다.

```powershell
node server.mjs
```

브라우저에서 [급식표](http://127.0.0.1:3000)를 엽니다. 한국 시간으로 오늘의 식단이 먼저 표시됩니다.

서버 실행 방식에서 발급받은 인증키를 사용하려면 PowerShell에서 환경 변수를 설정합니다.

```powershell
$env:NEIS_API_KEY = '발급받은 인증키'
node server.mjs
```

기본 포트를 사용 중이면 `$env:PORT = '3001'`처럼 바꾼 후 서버를 실행합니다.

[나이스 교육정보 개방 포털 급식식단 API](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)의 부산광역시교육청 `C10`과 부산중앙고등학교 `7150107`로 조회합니다.
