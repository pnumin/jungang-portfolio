// 실제 학교 급식이 아닌 화면 확인용 예시 식단 하루치입니다.
// index.html에도 동일한 데이터를 포함해 HTML 단독 실행을 지원합니다.
const SAMPLE_MEALS = Object.freeze([
  { MMEAL_SC_CODE: "1", MMEAL_SC_NM: "조식", DDISH_NM: "쌀밥<br/>쇠고기뭇국 (5.6.16)<br/>달걀말이 (1)<br/>배추김치 (9)<br/>우유 (2)", CAL_INFO: "620 Kcal", NTR_INFO: "탄수화물(g) : 85<br/>단백질(g) : 25<br/>지방(g) : 20" },
  { MMEAL_SC_CODE: "2", MMEAL_SC_NM: "중식", DDISH_NM: "현미밥<br/>미역국 (5.6)<br/>돼지불고기 (5.6.10)<br/>콩나물무침 (5)<br/>배추김치 (9)<br/>사과", CAL_INFO: "850 Kcal", NTR_INFO: "탄수화물(g) : 120<br/>단백질(g) : 35<br/>지방(g) : 25" },
  { MMEAL_SC_CODE: "3", MMEAL_SC_NM: "석식", DDISH_NM: "카레라이스 (2.5.6.10)<br/>팽이버섯된장국 (5.6)<br/>양배추샐러드 (1.5)<br/>깍두기 (9)<br/>요구르트 (2)", CAL_INFO: "780 Kcal", NTR_INFO: "탄수화물(g) : 110<br/>단백질(g) : 30<br/>지방(g) : 24" },
]);
