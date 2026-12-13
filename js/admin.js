const $ = (id) => document.getElementById(id);
let token = sessionStorage.getItem("token"),
  editId = null;
const say = (t) => ($("status").textContent = t);
const run = (fn) => async (e) => {
  e?.preventDefault();
  try {
    await fn(e);
  } catch (err) {
    say(err.message);
  }
};
function button(text, fn) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = run(fn);
  return b;
}
const load = run(async () => {
  $("login").hidden = !!token;
  $("panel").hidden = !token;
  if (!token) return;
  const rows = await api("/rest/v1/reviews?select=*&order=created_at.desc", { token });
  $("list").replaceChildren(
    ...rows.map((r) => {
      const a = card(r),
        mail = document.createElement("p");
      mail.textContent = r.email || "Email не указан";
      a.append(
        mail,
        button("Изменить", () => {
          editId = r.id;
          $("mode").textContent = "Редактирование записи";
          for (const k of ["name", "email", "topic", "rating", "message"])
            $("form").elements[k].value = r[k] ?? "";
          $("form").scrollIntoView();
        }),
        button("Удалить", async () => {
          const b = a.lastChild;
          if (b.textContent !== "Точно удалить?") {
            b.textContent = "Точно удалить?";
            return;
          }
          await api("/rest/v1/reviews?id=eq." + r.id, { method: "DELETE", token });
          say("Запись удалена.");
          load();
        }),
      );
      return a;
    }),
  );
  if (!rows.length) say("Записей нет или у этого пользователя нет прав владельца.");
});
$("login").onsubmit = run(async (e) => {
  const d = await api("/auth/v1/token?grant_type=password", {
    method: "POST",
    body: Object.fromEntries(new FormData(e.target)),
  });
  token = d.access_token;
  sessionStorage.setItem("token", token);
  e.target.reset();
  say("");
  load();
});
$("form").onsubmit = run(async (e) => {
  await api("/rest/v1/reviews" + (editId ? "?id=eq." + editId : ""), {
    method: editId ? "PATCH" : "POST",
    body: readForm(e.target),
    token,
  });
  e.target.reset();
  say("Запись сохранена.");
  load();
});
$("form").onreset = () => {
  editId = null;
  $("mode").textContent = "Новая запись";
};
$("out").onclick = () => {
  sessionStorage.removeItem("token");
  token = null;
  say("");
  load();
};
load();
