# 한끼노트

학교와 날짜를 고르면 나이스 교육정보 개방 포털에서 급식 메뉴와 알레르기 유발 식품을 조회하는 웹앱입니다.

[GitHub Pages에서 한끼노트 열기](https://hs69290.github.io/work2/)

## 로컬 실행

Node.js 22 이상에서 이 폴더를 열고 다음 명령을 실행합니다. 별도 패키지 설치는 필요 없습니다.

```powershell
node --env-file-if-exists=.env server.mjs
```

브라우저에서 [한끼노트](http://127.0.0.1:4173/)를 엽니다. 학교 이름을 입력한 다음 결과에서 학교를 선택하세요. 날짜를 바꾸면 해당 날짜의 식단을 자동으로 조회합니다. 오른쪽 식품 목록에서 식품을 누르면 그 식품이 표기된 메뉴가 강조됩니다.

## 나이스 API 인증키

인증키를 생략하면 나이스의 샘플 조회가 적용됩니다. 공식 문서상 응답은 요청당 최대 5건입니다. 정식 조회를 하려면 [인증키 신청](https://open.neis.go.kr/portal/guide/actKeyPage.do)에서 발급받은 키를 서버의 `.env`에 저장하고 서버를 재시작하세요.

```powershell
Copy-Item .env.example .env
```

```dotenv
NEIS_API_KEY=발급받은_키
PORT=4173
```

로컬 서버로 실행하면 브라우저는 앱 서버에 요청을 보내며 서버가 인증키를 나이스에 전달합니다. GitHub Pages에서는 브라우저가 나이스에 인증키 없이 직접 요청합니다.

## GitHub Pages 배포

이 사이트의 게시 소스는 `main` 브랜치의 루트입니다. 루트에 `index.html`, `styles.css`, `app.js`, `neis.js`, `lunch-tray.jpg`를 함께 커밋하면 같은 주소에 배포됩니다.

## 데이터와 표시 기준

- [학교기본정보](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17020190531110010104913&infSeq=2)에서 학교 이름과 학교 코드를 조회합니다.
- [급식식단정보](https://open.neis.go.kr/portal/data/service/selectServicePage.do?infId=OPEN17320190722180924242823&infSeq=2)에서 선택한 학교와 날짜의 식단을 받아 식사별로 표시합니다. 날짜의 기본값은 한국 시간 기준 오늘입니다.
- 메뉴의 알레르기 번호는 나이스 기준에 따라 식품명으로 표시합니다. `알레르기 표기 없음`은 해당 메뉴에 알레르기 번호가 표시되지 않았다는 뜻입니다.
- 첫 화면의 예시 식단과 급식 사진은 화면 안내용입니다. 학교를 선택하면 실제 조회 결과를 표시합니다.

## 화면 이미지

`lunch-tray.jpg`는 기본 이미지 생성 도구로 만든 급식 예시 사진입니다.

<details>
<summary>이미지 생성 프롬프트</summary>

Use case: photorealistic-natural. Asset type: Korean school lunch web app banner. Wide horizontal editorial photograph of a real Korean elementary school lunch, finely textured, appetizing; one brushed stainless Korean cafeteria tray with five compartments, white rice, soybean paste soup with greens, bite-sized soy-glazed chicken, carrot and green vegetables, and neatly piled napa cabbage kimchi. A pair of simple stainless chopsticks along the upper right edge. Tray seen obliquely from above, near top-down, sitting on a uniform warm light peach / apricot matte table, subtle diagonal late-morning window shadow, soft natural lighting with creamy warm highlights, clean contemporary food photography. Tray centered but very slightly to the right, entire tray visible with breathing room and a little more framing at left. No people, no writing, no logos, no watermark.

</details>
