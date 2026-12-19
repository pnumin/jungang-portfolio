// 인터넷 연결 또는 나이스 API 조회 실패 시에만 사용하는 가상의 하루 식단입니다.
// 실제 학교의 급식이나 영양·알레르기 정보가 아닙니다.
const SAMPLE_MEALS = [
  {
    MMEAL_SC_CODE: "1",
    MMEAL_SC_NM: "조식",
    DDISH_NM: "흰쌀밥<br/>미역국<br/>달걀말이<br/>시금치나물<br/>배추김치",
    CAL_INFO: "650 Kcal"
  },
  {
    MMEAL_SC_CODE: "2",
    MMEAL_SC_NM: "중식",
    DDISH_NM: "잡곡밥<br/>된장국<br/>닭고기볶음<br/>콩나물무침<br/>배추김치<br/>아이스크림",
    CAL_INFO: "850 Kcal"
  },
  {
    MMEAL_SC_CODE: "3",
    MMEAL_SC_NM: "석식",
    DDISH_NM: "카레라이스<br/>유부장국<br/>양배추샐러드<br/>깍두기<br/>사과",
    CAL_INFO: "780 Kcal"
  }
];
