// src/pages/index.astro?astro&type=script&index=0&lang.ts
var puntos = [...document.querySelectorAll("[data-puntos] a")];
var io = new IntersectionObserver((es) => es.forEach((e) => {
	if (!e.isIntersecting) return;
	const id = e.target.id || e.target.querySelector("[id]")?.id || e.target.parentElement?.id;
	puntos.forEach((p) => p.classList.toggle("activa", p.getAttribute("href") === `#${id}`));
}), { threshold: .55 });
[
	"inicio",
	"nosotros",
	"servicios",
	"ambientes",
	"proceso",
	"contacto"
].forEach((id) => {
	const el = document.getElementById(id);
	if (el) io.observe(el);
});
