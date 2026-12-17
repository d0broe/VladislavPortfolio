const root = document.documentElement;

function getSavedTheme() {
  const fromUrl = new URLSearchParams(location.search).get("theme");
  if (fromUrl) return fromUrl;
  try {
    return localStorage.getItem("theme");
  } catch (error) {
    return null;
  }
}

function setTheme(theme) {
  root.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("theme", theme);
  } catch (error) {
  }
  document.querySelectorAll('a[href*=".html"]').forEach((link) => {
    const page = link.getAttribute("href").split("?")[0];
    link.setAttribute("href", page + "?theme=" + theme);
  });
  try {
    history.replaceState(null, "", "?theme=" + theme);
  } catch (error) {
  }
}

setTheme(getSavedTheme() || "light");

document.getElementById("theme").onclick = () => {
  setTheme(root.classList.contains("dark") ? "light" : "dark");
};

const works = [...document.querySelectorAll(".work")];
const search = document.getElementById("search");
if (search) {
  const update = () => {
    const q = search.value.trim().toLowerCase();
    works.forEach((w) => (w.hidden = !w.textContent.toLowerCase().includes(q)));
    const n = works.filter((w) => !w.hidden).length;
    document.getElementById("count").textContent = `Показано работ: ${n}`;
    document.getElementById("none").hidden = n > 0;
  };
  search.oninput = update;
  update();
  const all = document.getElementById("all");
  all.onclick = () => {
    const open = all.textContent === "Раскрыть все";
    works.forEach((w) => (w.open = open));
    all.textContent = open ? "Свернуть все" : "Раскрыть все";
  };
}
const box = document.createElement("dialog");
box.className = "lightbox";
box.innerHTML = '<img alt=""><form method="dialog"><button>Закрыть</button></form>';
document.body.append(box);

document.querySelectorAll(".work img, .shot img").forEach((image) => {
  image.addEventListener("click", () => {
    const big = box.querySelector("img");
    big.src = image.currentSrc || image.src;
    big.alt = image.alt;
    box.showModal();
  });
});

box.addEventListener("click", (event) => {
  if (event.target === box || event.target.tagName === "IMG") box.close();
});

const stepsButton = document.getElementById("toggle-steps");
if (stepsButton) {
  stepsButton.onclick = () => {
    const steps = document.getElementById("steps");
    steps.hidden = !steps.hidden;
    stepsButton.setAttribute("aria-expanded", String(!steps.hidden));
    stepsButton.textContent = steps.hidden ? "Показать этапы создания" : "Скрыть этапы создания";
  };
}
