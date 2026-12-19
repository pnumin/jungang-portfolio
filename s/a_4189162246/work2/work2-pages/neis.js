const api = 'https://open.neis.go.kr/hub/';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function neis(dataset, fields, { key, page = 1, signal } = {}) {
  const url = new URL(dataset, api);
  url.search = new URLSearchParams({
    Type: 'json',
    pIndex: String(page),
    pSize: key ? '30' : '5',
    ...fields,
  });
  if (key) url.searchParams.set('KEY', key);

  let data;
  try {
    const timeout = AbortSignal.timeout(9000);
    const response = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
    if (!response.ok) throw new Error('Upstream HTTP error');
    data = await response.json();
  } catch {
    throw new ApiError(502, '나이스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  const blocks = data?.[dataset];
  const header = Array.isArray(blocks) ? blocks.find(block => block.head)?.head : [];
  const code = data?.RESULT?.CODE ?? header?.find(item => item.RESULT)?.RESULT.CODE;
  if (code === 'INFO-200') return { rows: [], total: 0 };
  if (code === 'ERROR-290' || code === 'ERROR-300' || code === 'INFO-300') {
    throw new ApiError(502, '나이스 API 인증키 설정을 확인해 주세요.');
  }
  const rows = Array.isArray(blocks) ? blocks.find(block => Array.isArray(block.row))?.row : null;
  if (!rows || (code && code !== 'INFO-000')) {
    throw new ApiError(502, '나이스에서 조회를 완료하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  const total = Number(header?.find(item => item.list_total_count)?.list_total_count ?? rows.length);
  return { rows, total };
}

function splitLines(value) {
  return String(value ?? '').split(/<br\s*\/?>|\r?\n/gi)
    .map(line => line.replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').trim())
    .filter(Boolean);
}

function parseDish(line) {
  const match = line.match(/\(\s*(\d{1,2}(?:\s*\.\s*\d{1,2})*\.?)\s*\)/g);
  const bareSuffix = line.match(/(?<![\d.])(\d{1,2}(?:\s*\.\s*\d{1,2})*\.)\s*$/);
  const codes = new Set();
  function readCodes(value) {
    const numbers = value.match(/\d+/g)?.map(Number) ?? [];
    if (!numbers.length || !numbers.every(number => number >= 1 && number <= 19)) return false;
    numbers.forEach(number => codes.add(number));
    return true;
  }

  let name = line;
  if (bareSuffix && readCodes(bareSuffix[1])) name = name.slice(0, bareSuffix.index);
  for (const group of match ?? []) {
    if (readCodes(group)) name = name.replace(group, ' ');
  }
  return { name: name.replace(/\s+/g, ' ').trim() || line, codes: [...codes].sort((a, b) => a - b) };
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function schools(params, { key, signal } = {}) {
  const query = (params.get('q') ?? '').trim();
  const page = Number(params.get('page') ?? 1);
  if (query.length < 2 || query.length > 60 || !Number.isSafeInteger(page) || page < 1 || page > 100) {
    throw new ApiError(400, '학교 이름을 두 글자 이상 입력해 주세요.');
  }
  const { rows, total } = await neis('schoolInfo', { SCHUL_NM: query }, { key, page, signal });
  const size = key ? 30 : 5;
  return {
    schools: rows.map(row => ({
      name: row.SCHUL_NM,
      office: String(row.ATPT_OFCDC_SC_CODE),
      code: String(row.SD_SCHUL_CODE),
      location: row.ORG_RDNMA || row.LCTN_SC_NM || '',
    })),
    hasMore: Boolean(key && total > page * size && page < 100),
    narrowSearch: !key && total > size,
  };
}

export async function meals(params, { key, signal } = {}) {
  const office = params.get('office') ?? '';
  const school = params.get('school') ?? '';
  const date = params.get('date') ?? '';
  if (!/^[A-Z]\d{2}$/.test(office) || !/^\d{7}$/.test(school) || !validDate(date)) {
    throw new ApiError(400, '학교와 조회 날짜를 다시 선택해 주세요.');
  }
  const { rows } = await neis('mealServiceDietInfo', {
    ATPT_OFCDC_SC_CODE: office,
    SD_SCHUL_CODE: school,
    MLSV_YMD: date.replaceAll('-', ''),
  }, { key, signal });
  return {
    meals: rows.sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE)).map(row => ({
      name: row.MMEAL_SC_NM || '급식',
      calories: row.CAL_INFO?.trim() || '',
      dishes: splitLines(row.DDISH_NM).map(parseDish),
    })),
  };
}
