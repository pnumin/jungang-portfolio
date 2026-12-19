export function mealUrl(date) {
  const url = new URL('https://open.neis.go.kr/hub/mealServiceDietInfo');
  url.search = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: date.replaceAll('-', ''),
  });
  return url;
}

export function parseMeals(payload, date) {
  if (payload.RESULT?.CODE === 'INFO-200') return [];
  const rows = payload.mealServiceDietInfo?.find(part => Array.isArray(part.row))?.row;
  const day = date.replaceAll('-', '');
  if (!rows?.length || rows.some(row => row.SD_SCHUL_CODE !== '7150107' || row.MLSV_YMD !== day)) {
    throw new Error('Unexpected NEIS response');
  }
  return rows.toSorted((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE)).map(row => ({
    name: String(row.MMEAL_SC_NM ?? ''),
    calories: String(row.CAL_INFO ?? ''),
    dishes: String(row.DDISH_NM ?? '').split(/<br\s*\/?>|\r?\n/i).map(dish => dish.trim()).filter(Boolean),
  }));
}
