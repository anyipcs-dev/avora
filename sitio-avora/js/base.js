import { t as escucharWhatsapp } from "./analytics.js";
// src/layouts/Base.astro?astro&type=script&index=0&lang.ts
document.documentElement.classList.remove("no-js");
escucharWhatsapp();
var btn = document.querySelector("[data-menu-btn]");
var menu = document.querySelector("[data-menu]");
var alternar = (abrir) => {
	btn?.setAttribute("aria-expanded", String(abrir));
	menu?.classList.toggle("abierto", abrir);
	document.body.style.overflow = abrir ? "hidden" : "";
};
btn?.addEventListener("click", () => alternar(btn.getAttribute("aria-expanded") !== "true"));
menu?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => alternar(false)));
var enlaces = [...document.querySelectorAll("[data-seccion]")];
var marcarSeccion = (id) => enlaces.forEach((a) => {
	const activo = a.dataset.seccion === id;
	a.classList.toggle("activa", activo);
	if (activo) a.setAttribute("aria-current", "true");
	else a.removeAttribute("aria-current");
});
var espia = new IntersectionObserver((es) => es.forEach((e) => {
	if (e.isIntersecting) marcarSeccion(e.target.id);
}), { rootMargin: "-45% 0px -50% 0px" });
["inicio", ...enlaces.map((a) => a.dataset.seccion)].forEach((id) => {
	const el = document.getElementById(id);
	if (el) espia.observe(el);
});
var cab = document.querySelector("[data-cabecera]");
var marcar = () => cab?.classList.toggle("con-fondo", window.scrollY > 10);
marcar();
window.addEventListener("scroll", marcar, { passive: true });
var tonos = document.querySelectorAll("[data-tono]");
if (tonos.length && cab) {
	const vigila = new IntersectionObserver((es) => es.forEach((e) => {
		if (e.isIntersecting) {
			const t = e.target.dataset.tono;
			cab.classList.toggle("sobre-oscuro", t !== "claro");
			cab.classList.toggle("sobre-imagen", t === "imagen");
		}
	}), { rootMargin: "-36px 0px -90% 0px" });
	tonos.forEach((t) => vigila.observe(t));
}
var io = new IntersectionObserver((es) => es.forEach((e) => {
	if (e.isIntersecting) {
		e.target.classList.add("visible");
		io.unobserve(e.target);
	}
}), { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".revelar").forEach((el) => io.observe(el));
