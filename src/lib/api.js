const BASE = 'https://api.lpagent.io/open-api/v1';

function headers(apiKey) {
  return { 'x-api-key': apiKey, 'Content-Type': 'application/json' };
}

export async function fetchTopLpers(poolId, apiKey, { orderBy = 'total_pnl', limit = 20 } = {}) {
  const url = `${BASE}/pools/${poolId}/top-lpers?order_by=${orderBy}&sort_order=desc&limit=${limit}`;
  const res = await fetch(url, { headers: headers(apiKey) });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `API error ${res.status}`);
  }
  const json = await res.json();
  return json.data || [];
}

export async function fetchPoolStats(poolId, apiKey) {
  const url = `${BASE}/pools/${poolId}/onchain-stats`;
  const res = await fetch(url, { headers: headers(apiKey) });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function fetchHistoricalPositions(owner, apiKey, { page = 1, limit = 15, pool = null } = {}) {
  const poolParam = pool ? `&pool=${pool}` : '';
  const url = `${BASE}/lp-positions/historical?owner=${owner}&page=${page}&limit=${limit}${poolParam}`;
  const res = await fetch(url, { headers: headers(apiKey) });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const json = await res.json();
  return {
    data: json.data?.data || [],
    pagination: json.data?.pagination || {},
  };
}

export async function fetchOpenPositions(owner, apiKey) {
  const url = `${BASE}/lp-positions/opening?owner=${owner}`;
  const res = await fetch(url, { headers: headers(apiKey) });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const json = await res.json();
  return json.data || [];
}
