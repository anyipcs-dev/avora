// src/components/Hero.astro?astro&type=script&index=0&lang.ts
var raiz = document.querySelector("[data-carrusel]");
if (raiz) {
	const diapos = [...raiz.querySelectorAll("[data-diapo]")];
	const barras = [...raiz.querySelectorAll("[data-ir]")];
	const lugar = raiz.querySelector("[data-lugar-texto]");
	const donde = raiz.querySelector("[data-lugar-donde]");
	const num = raiz.querySelector("[data-num]");
	const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	const ESPERA = 6500;
	let actual = 0, temporizador = 0, pausado = false;
	const ir = (i) => {
		actual = (i + diapos.length) % diapos.length;
		diapos.forEach((d, k) => {
			d.classList.toggle("activa", k === actual);
			d.toggleAttribute("aria-hidden", k !== actual);
		});
		barras.forEach((b, k) => {
			b.classList.toggle("activa", k === actual);
			b.setAttribute("aria-selected", String(k === actual));
		});
		lugar.textContent = diapos[actual].dataset.mueble;
		donde.textContent = diapos[actual].dataset.detalle;
		num.textContent = String(actual + 1).padStart(2, "0");
		programar();
	};
	const programar = () => {
		clearTimeout(temporizador);
		if (!reducido && !pausado) temporizador = setTimeout(() => ir(actual + 1), ESPERA);
	};
	barras.forEach((b) => b.addEventListener("click", () => ir(Number(b.dataset.ir))));
	raiz.addEventListener("mouseenter", () => {
		pausado = true;
		raiz.classList.add("pausado");
		clearTimeout(temporizador);
	});
	raiz.addEventListener("mouseleave", () => {
		pausado = false;
		raiz.classList.remove("pausado");
		programar();
	});
	document.addEventListener("visibilitychange", () => document.hidden ? clearTimeout(temporizador) : programar());
	let x0 = null;
	raiz.addEventListener("pointerdown", (e) => {
		if (e.pointerType !== "mouse") x0 = e.clientX;
	});
	raiz.addEventListener("pointerup", (e) => {
		if (x0 !== null && Math.abs(e.clientX - x0) > 50) ir(actual + (e.clientX < x0 ? 1 : -1));
		x0 = null;
	});
	raiz.addEventListener("keydown", (e) => {
		if (e.key === "ArrowRight") ir(actual + 1);
		if (e.key === "ArrowLeft") ir(actual - 1);
	});
	if (reducido) raiz.classList.add("quieto");
	programar();
}
