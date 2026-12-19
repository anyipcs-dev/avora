// src/components/Ventana.astro?astro&type=script&index=0&lang.ts
var datos = JSON.parse(document.querySelector("[data-ventana-datos]")?.textContent || "{}");
var dlg = document.querySelector("[data-ventana]");
if (dlg) {
	const $ = (s) => dlg.querySelector(s);
	const img = $("[data-vf-img]"), ante = $("[data-vf-ante]"), titulo = $("[data-vf-titulo]"), texto = $("[data-vf-texto]");
	const lt = $("[data-vf-lt]"), lista = $("[data-vf-lista]"), wa = $("[data-vf-wa]"), cont = $("[data-vf-cont]");
	let grupo = [], i = 0, origen = null;
	const pintar = () => {
		const d = grupo[i];
		img.src = d.img;
		img.alt = d.alt;
		ante.textContent = d.ante;
		titulo.textContent = d.titulo;
		texto.textContent = d.texto;
		lt.textContent = d.listaTitulo || "";
		lt.hidden = !d.listaTitulo;
		lista.replaceChildren(...(d.lista || []).map((t) => Object.assign(document.createElement("li"), { textContent: t })));
		lista.hidden = !(d.lista || []).length;
		wa.href = d.wa;
		wa.textContent = d.cta;
		if (!d.wa.startsWith("https://")) wa.removeAttribute("target");
		else wa.target = "_blank";
		cont.textContent = `${String(i + 1).padStart(2, "0")} / ${String(grupo.length).padStart(2, "0")}`;
	};
	const mover = (paso) => {
		i = (i + paso + grupo.length) % grupo.length;
		pintar();
	};
	const abrir = (nombre, k, boton) => {
		grupo = datos[nombre] || [];
		if (!grupo.length) return;
		i = k;
		origen = boton;
		pintar();
		document.documentElement.classList.add("con-ventana");
		dlg.showModal();
	};
	document.addEventListener("click", (e) => {
		const b = e.target.closest?.("[data-abrir]");
		if (b) abrir(b.dataset.abrir, Number(b.dataset.i), b);
	});
	$("[data-vf-cerrar]").addEventListener("click", () => dlg.close());
	$("[data-vf-ant]").addEventListener("click", () => mover(-1));
	$("[data-vf-sig]").addEventListener("click", () => mover(1));
	dlg.addEventListener("click", (e) => {
		if (e.target === dlg) dlg.close();
	});
	dlg.addEventListener("keydown", (e) => {
		if (e.key === "ArrowRight") mover(1);
		if (e.key === "ArrowLeft") mover(-1);
	});
	dlg.addEventListener("close", () => {
		document.documentElement.classList.remove("con-ventana");
		origen?.focus({ preventScroll: true });
	});
	let x0 = null;
	dlg.addEventListener("pointerdown", (e) => {
		if (e.pointerType !== "mouse") x0 = e.clientX;
	});
	dlg.addEventListener("pointerup", (e) => {
		if (x0 !== null && Math.abs(e.clientX - x0) > 60) mover(e.clientX < x0 ? 1 : -1);
		x0 = null;
	});
}
