export async function postJSON<T>(url: string, data: unknown): Promise<T> {
  return requestJSON<T>(url, 'POST', data);
}

export async function patchJSON<T>(url: string, data: unknown): Promise<T> {
  return requestJSON<T>(url, 'PATCH', data);
}

async function requestJSON<T>(url: string, method: 'POST' | 'PATCH', data: unknown): Promise<T> {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Request failed');
  return json as T;
}
