const $ = (id) => document.getElementById(id);
let rows = [];
function render() {
  const q = $("q").value.toLowerCase(),
    t = $("filter").value,
    s = $("sort").value;
  const list = rows.filter(
    (r) => (!t || r.topic === t) && (r.name + " " + r.message).toLowerCase().includes(q),
  );
  list.sort((a, b) =>
    s === "top" ? b.rating - a.rating : (s === "new" ? -1 : 1) * a.created_at.localeCompare(b.created_at),
  );
  $("list").replaceChildren(...list.map(card));
  const avg = list.reduce((n, r) => n + r.rating, 0) / list.length;
  $("stats").textContent = list.length
    ? `Записей: ${list.length}, средняя оценка: ${avg.toFixed(1)}`
    : "Записей нет.";
}
async function load() {
  $("stats").textContent = "Загрузка…";
  try {
    rows = await api("/rest/v1/public_reviews?select=*");
    render();
  } catch (e) {
    $("stats").textContent = e.message;
  }
}
["q", "filter", "sort"].forEach((id) => ($(id).oninput = render));
$("reload").onclick = load;
$("form").onsubmit = async (e) => {
  e.preventDefault();
  try {
    await api("/rest/v1/reviews", { method: "POST", body: readForm(e.target) });
    e.target.reset();
    $("status").textContent = "Отзыв отправлен.";
    load();
  } catch (err) {
    $("status").textContent = err.message;
  }
};
load();
