const api = 'https://open.neis.go.kr/hub/mealServiceDietInfo';

function lines(value = '') {
  return String(value ?? '').split(/<br\s*\/?\s*>|\r?\n/i).map(line => line.trim()).filter(Boolean);
}

export async function loadMeals(date, { key, request = fetch } = {}) {
  const url = new URL(api);
  url.search = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107',
    MLSV_YMD: date.replaceAll('-', ''),
  });
  if (key) url.searchParams.set('KEY', key);

  const response = await request(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('NEIS HTTP ' + response.status);
  const data = await response.json();
  const sections = data.mealServiceDietInfo;
  const result = data.RESULT ?? sections?.find(section => section.head)?.head
    .find(item => item.RESULT)?.RESULT;
  if (result?.CODE === 'INFO-200') return [];
  if (result?.CODE === 'ERROR-290' || result?.CODE === 'ERROR-300') {
    const error = new Error('나이스 API 인증키를 확인해 주세요.');
    error.code = 'NEIS_AUTH';
    throw error;
  }
  const rows = sections?.find(section => section.row)?.row;
  if (result?.CODE !== 'INFO-000' || !Array.isArray(rows)) {
    throw new Error('Unexpected NEIS response');
  }

  return rows.toSorted((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE))
    .map(row => ({
      name: row.MMEAL_SC_NM || '급식',
      dishes: lines(row.DDISH_NM),
      energy: row.CAL_INFO || '',
      nutrition: lines(row.NTR_INFO).join('\n'),
      origin: lines(row.ORPLC_INFO).join('\n'),
    }));
}

