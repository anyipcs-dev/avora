import { t as escucharWhatsapp } from "./analytics.js";
// src/layouts/Base.astro?astro&type=script&index=0&lang.ts
document.documentElement.classList.remove("no-js");
escucharWhatsapp();
var btn = document.querySelector("[data-menu-btn]");
var menu = document.querySelector("[data-menu]");
btn?.addEventListener("click", () => {
	const abierto = btn.getAttribute("aria-expanded") === "true";
	btn.setAttribute("aria-expanded", String(!abierto));
	menu?.classList.toggle("abierto", !abierto);
	document.body.style.overflow = abierto ? "" : "hidden";
});
var cab = document.querySelector("[data-cabecera]");
var marcar = () => cab?.classList.toggle("con-fondo", window.scrollY > 10);
marcar();
window.addEventListener("scroll", marcar, { passive: true });
var tonos = document.querySelectorAll("[data-tono]");
if (tonos.length && cab) {
	const vigila = new IntersectionObserver((es) => es.forEach((e) => {
		if (e.isIntersecting) cab.classList.toggle("sobre-oscuro", e.target.dataset.tono === "oscuro");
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
