// src/pages/index.astro?astro&type=script&index=0&lang.ts
var tira = document.querySelector("[data-tira-lista]");
document.querySelectorAll("[data-tira]").forEach((b) => b.addEventListener("click", () => {
	const paso = (tira?.querySelector("li")?.getBoundingClientRect().width ?? 300) + 24;
	tira?.scrollBy({
		left: Number(b.dataset.tira) * paso,
		behavior: "smooth"
	});
}));
var priv = document.querySelector("[data-privacidad]");
var abrirPriv = () => {
	if (priv && !priv.open) {
		document.documentElement.classList.add("con-ventana");
		priv.showModal();
	}
};
document.addEventListener("click", (e) => {
	if (e.target.closest?.("a[href$=\"#privacidad\"]")) {
		e.preventDefault();
		abrirPriv();
	}
});
priv?.querySelector("[data-priv-cerrar]")?.addEventListener("click", () => priv.close());
priv?.addEventListener("click", (e) => {
	if (e.target === priv) priv.close();
});
priv?.addEventListener("close", () => {
	document.documentElement.classList.remove("con-ventana");
	if (location.hash === "#privacidad") history.replaceState(null, "", location.pathname);
});
if (location.hash === "#privacidad") abrirPriv();
