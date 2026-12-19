import { n as track } from "./analytics.js";
// src/components/Formulario.astro?astro&type=script&index=0&lang.ts
document.querySelectorAll("[data-form]").forEach((form) => {
	const estado = form.querySelector("[data-estado]");
	const boton = form.querySelector("button[type=submit]");
	const gracias = form.querySelector("[data-gracias]");
	const selMunicipio = form.querySelector("[data-municipio]");
	const cajaOtro = form.querySelector("[data-otro]");
	const inputOtro = cajaOtro.querySelector("input");
	const wa = form.querySelector("[data-wa-input]");
	wa.addEventListener("input", () => {
		const limpio = wa.value.replace(/\D/g, "").slice(0, 10);
		if (limpio !== wa.value) wa.value = limpio;
	});
	const buscar = form.querySelector("[data-buscar]");
	const listaUI = form.querySelector("[data-lista]");
	const ops = [...listaUI.querySelectorAll("[role=option]")];
	const sinResultados = listaUI.querySelector("[data-sin]");
	const normal = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
	let marcada = -1;
	const visibles = () => ops.filter((o) => !o.hidden);
	const validar = () => buscar.setCustomValidity(selMunicipio.value ? "" : "Elige un municipio de la lista.");
	const marcar = (k) => {
		const v = visibles();
		ops.forEach((o) => o.removeAttribute("aria-selected"));
		marcada = v.length ? (k + v.length) % v.length : -1;
		if (marcada >= 0) {
			v[marcada].setAttribute("aria-selected", "true");
			buscar.setAttribute("aria-activedescendant", v[marcada].id);
			v[marcada].scrollIntoView({ block: "nearest" });
		} else buscar.removeAttribute("aria-activedescendant");
	};
	const abrirLista = (abrir) => {
		listaUI.hidden = !abrir;
		buscar.setAttribute("aria-expanded", String(abrir));
	};
	const filtrar = () => {
		const q = normal(buscar.value);
		let n = 0;
		for (const o of ops) {
			const ver = o.dataset.valor === "Otro" || !q || normal(o.textContent).includes(q);
			o.hidden = !ver;
			if (ver && o.dataset.valor !== "Otro") n++;
		}
		sinResultados.hidden = n > 0;
		marcar(0);
	};
	const elegir = (o) => {
		selMunicipio.value = o.dataset.valor;
		buscar.value = o.textContent;
		abrirLista(false);
		validar();
		selMunicipio.dispatchEvent(new Event("change"));
	};
	buscar.addEventListener("focus", () => {
		filtrar();
		abrirLista(true);
	});
	buscar.addEventListener("input", () => {
		selMunicipio.value = "";
		validar();
		filtrar();
		abrirLista(true);
		verOtro();
	});
	buscar.addEventListener("keydown", (e) => {
		if (e.key === "ArrowDown") {
			e.preventDefault();
			abrirLista(true);
			marcar(marcada + 1);
		} else if (e.key === "ArrowUp") {
			e.preventDefault();
			marcar(marcada - 1);
		} else if (e.key === "Enter" && !listaUI.hidden && marcada >= 0) {
			e.preventDefault();
			elegir(visibles()[marcada]);
		} else if (e.key === "Escape") abrirLista(false);
	});
	listaUI.addEventListener("mousedown", (e) => {
		const o = e.target.closest("[role=option]");
		if (o) {
			e.preventDefault();
			elegir(o);
		}
	});
	buscar.addEventListener("blur", () => {
		abrirLista(false);
		if (!selMunicipio.value) {
			const exacto = ops.find((o) => normal(o.textContent) === normal(buscar.value) || normal(o.dataset.valor) === normal(buscar.value));
			if (exacto) elegir(exacto);
		}
	});
	validar();
	form.addEventListener("reset", () => setTimeout(() => {
		buscar.value = "";
		validar();
	}));
	const verOtro = () => {
		const si = selMunicipio.value === "Otro";
		cajaOtro.hidden = !si;
		inputOtro.required = si;
		if (!si) inputOtro.value = "";
	};
	selMunicipio.addEventListener("change", () => {
		verOtro();
		if (!cajaOtro.hidden) setTimeout(() => inputOtro.focus());
	});
	form.addEventListener("reset", () => setTimeout(verOtro));
	form.querySelector("[data-otra]").addEventListener("click", () => {
		gracias.hidden = true;
		form.classList.remove("enviado", "revisado");
		form.querySelector("input[name=nombre]").focus();
	});
	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		estado.className = "estado";
		if (!form.checkValidity()) {
			form.classList.add("revisado");
			estado.textContent = "Revisa los campos marcados, por favor.";
			estado.classList.add("error");
			form.querySelector(":invalid")?.focus();
			return;
		}
		const fd = new FormData(form);
		boton.disabled = true;
		estado.textContent = "Enviando…";
		try {
			const lead = {
				nombre: fd.get("nombre").trim(),
				whatsapp: fd.get("whatsapp").replace(/\D/g, ""),
				correo: fd.get("correo").trim(),
				municipio: fd.get("municipio"),
				...fd.get("municipio") === "Otro" ? { municipioOtro: fd.get("municipioOtro").trim() } : {},
				tipoProyecto: fd.get("tipoProyecto"),
				descripcion: (fd.get("descripcion") || "").trim(),
				aceptaDatos: true,
				origen: location.pathname,
				...fd.get("empresa") ? { empresa: fd.get("empresa") } : {}
			};
			const r = await fetch("/api/leads", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(lead)
			});
			const j = await r.json().catch(() => ({}));
			if (r.ok && j.ok) {
				track("lead_enviado", { tipo: lead.tipoProyecto });
				const primerNombre = lead.nombre.split(" ")[0];
				form.reset();
				estado.textContent = "";
				gracias.querySelector("[data-gracias-titulo]").textContent = `¡Gracias, ${primerNombre}! Recibimos tu solicitud.`;
				form.classList.add("enviado");
				gracias.hidden = false;
				gracias.focus();
			} else if (r.status === 429) throw new Error("Has enviado varias solicitudes seguidas. Intenta de nuevo en unos minutos o escríbenos por WhatsApp.");
			else throw new Error("No pudimos enviar tu solicitud. Revisa los datos o escríbenos por WhatsApp.");
		} catch (err) {
			estado.textContent = err.message || "Ocurrió un error. Intenta de nuevo.";
			estado.classList.add("error");
		} finally {
			boton.disabled = false;
		}
	});
});
