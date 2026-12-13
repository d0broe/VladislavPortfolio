async function api(path, { method = "GET", body, token } = {}) {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("База данных не подключена: заполните js/config.js");
  const headers = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
  if (token || SUPABASE_KEY.startsWith("ey")) headers.Authorization = "Bearer " + (token || SUPABASE_KEY);
  const res = await fetch(SUPABASE_URL + path, { method, headers, body: body && JSON.stringify(body) });
  const text = await res.text();
  if (!res.ok) throw new Error("Ошибка базы данных: " + res.status);
  return text ? JSON.parse(text) : null;
}
// Проверенные данные формы; пустые строки из пробелов не проходят
function readForm(form) {
  const d = Object.fromEntries(new FormData(form));
  for (const k in d) d[k] = d[k].trim();
  if (d.name.length < 2 || d.message.length < 5)
    throw new Error("Имя: от 2 символов, сообщение: от 5 символов");
  d.rating = Number(d.rating);
  d.email = d.email || null;
  return d;
}
// textContent защищает от вставки чужого HTML
function card(r) {
  const a = document.createElement("article");
  a.className = "card";
  for (const [tag, text] of [
    ["h3", r.name],
    ["p", `${r.topic}, оценка ${r.rating} из 5`],
    ["p", r.message],
    ["small", new Date(r.created_at).toLocaleDateString("ru-RU")],
  ]) {
    const e = document.createElement(tag);
    e.textContent = text;
    a.append(e);
  }
  return a;
}
