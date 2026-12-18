// src/pages/muebles.astro?astro&type=script&index=0&lang.ts
var quitarTildes = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
var form = document.querySelector("[data-filtros]");
var q = form.querySelector("[data-q]");
var orden = form.querySelector("[data-orden]");
var chips = [...form.querySelectorAll("[data-cat]")];
var lista = document.querySelector("[data-lista]");
var items = [...lista.querySelectorAll("[data-item]")];
var conteo = document.querySelector("[data-conteo]");
var vacio = document.querySelector("[data-vacio]");
var cat = "";
function aplicar() {
	const terminos = quitarTildes(q.value.trim()).split(/\s+/).filter(Boolean);
	let n = 0;
	for (const li of items) {
		const ok = (!cat || li.dataset.cat === cat) && terminos.every((t) => li.dataset.texto.includes(t));
		li.hidden = !ok;
		if (ok) n++;
	}
	[...items].sort((a, b) => orden.value === "asc" ? a.dataset.precio - b.dataset.precio : orden.value === "desc" ? b.dataset.precio - a.dataset.precio : a.dataset.pos - b.dataset.pos).forEach((li) => lista.appendChild(li));
	conteo.textContent = n === 1 ? "1 mueble" : `${n} muebles`;
	vacio.hidden = n > 0;
	const p = new URLSearchParams();
	if (q.value.trim()) p.set("q", q.value.trim());
	if (cat) p.set("cat", cat);
	if (orden.value) p.set("orden", orden.value);
	history.replaceState(null, "", p.toString() ? `?${p}` : location.pathname);
}
function elegirCat(valor) {
	cat = valor;
	chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === valor)));
}
form.addEventListener("submit", (e) => e.preventDefault());
q.addEventListener("input", aplicar);
orden.addEventListener("change", aplicar);
chips.forEach((c) => c.addEventListener("click", () => {
	elegirCat(c.dataset.cat);
	aplicar();
}));
document.querySelector("[data-limpiar]").addEventListener("click", () => {
	q.value = "";
	orden.value = "";
	elegirCat("");
	aplicar();
	q.focus();
});
var inicial = new URLSearchParams(location.search);
q.value = inicial.get("q") ?? "";
orden.value = ["asc", "desc"].includes(inicial.get("orden")) ? inicial.get("orden") : "";
elegirCat(chips.some((c) => c.dataset.cat === inicial.get("cat")) ? inicial.get("cat") : "");
if ([...inicial.keys()].length) aplicar();
