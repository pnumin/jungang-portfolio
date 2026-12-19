# 부산중앙고등학교 급식 식단표

날짜를 선택하면 나이스 교육정보 개방 포털의 [급식식단정보](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)에서 부산중앙고등학교의 식단을 조회합니다. 부산광역시교육청 코드 `C10`과 학교 코드 `7150107`을 사용합니다.

## GitHub Pages에 올리기

1. GitHub 저장소의 `main` 브랜치 루트에 `index.html`, `app.js`, `style.css`, `README.md`를 업로드합니다.
2. 저장소의 **Settings → Pages → Build and deployment**로 이동합니다.
3. **Source**에서 **Deploy from a branch**를 선택하고 **main / (root)**를 지정한 뒤 저장합니다.
4. 배포가 끝나면 Pages 설정 화면에 표시되는 주소를 엽니다. 프로젝트 사이트 주소는 보통 `https://<계정>.github.io/<저장소>/`입니다.

브라우저에서 나이스 공식 API를 직접 호출하므로 GitHub Pages 배포에는 Node.js 서버나 빌드가 필요 없습니다. 현재 조회는 키 없는 샘플 호출을 사용합니다. 나이스는 실제 운영 호출에 인증키 사용을 안내하며, 키를 사용해야 하는 운영 환경에서는 서버에서 보관하세요.

## 로컬 미리보기

Node.js가 설치되어 있다면 이 폴더에서 `node server.mjs`를 실행하고 [로컬 주소](http://127.0.0.1:3000)를 엽니다. `server.mjs`는 로컬 미리보기용입니다.
