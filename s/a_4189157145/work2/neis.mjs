const endpoint = 'https://open.neis.go.kr/hub/mealServiceDietInfo';

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export async function getMeals(date, { key, fetchData = fetch, signal } = {}) {
  const query = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: date.replaceAll('-', ''),
  });
  if (key) query.set('KEY', key);

  const response = await fetchData(endpoint + '?' + query, { signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(10000)]) : AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('NEIS HTTP error');
  const data = await response.json();
  if (data.RESULT?.CODE === 'INFO-200') return [];
  const rows = data.mealServiceDietInfo?.find(section => Array.isArray(section.row))?.row;
  if (!rows) {
    const error = new Error('Invalid NEIS response');
    error.neisCode = data.RESULT?.CODE;
    throw error;
  }
  return rows.map(row => ({
    name: row.MMEAL_SC_NM,
    dishes: row.DDISH_NM,
    calories: row.CAL_INFO,
    nutrition: row.NTR_INFO,
    origins: row.ORPLC_INFO,
  }));
}


