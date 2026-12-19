import { n as track } from "./analytics.js";
// src/components/Formulario.astro?astro&type=script&index=0&lang.ts
document.querySelectorAll("[data-form]").forEach((form) => {
	const estado = form.querySelector("[data-estado]");
	const boton = form.querySelector("button[type=submit]");
	const gracias = form.querySelector("[data-gracias]");
	const selMunicipio = form.querySelector("[data-municipio]");
	const cajaOtro = form.querySelector("[data-otro]");
	const inputOtro = cajaOtro.querySelector("input");
	const verOtro = () => {
		const si = selMunicipio.value === "Otro";
		cajaOtro.hidden = !si;
		inputOtro.required = si;
		if (!si) inputOtro.value = "";
	};
	selMunicipio.addEventListener("change", () => {
		verOtro();
		if (!cajaOtro.hidden) inputOtro.focus();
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
				whatsapp: fd.get("whatsapp").trim(),
				correo: fd.get("correo").trim(),
				municipio: fd.get("municipio"),
				...fd.get("municipio") === "Otro" ? { municipioOtro: fd.get("municipioOtro").trim() } : {},
				tipoProyecto: fd.get("tipoProyecto"),
				descripcion: fd.get("descripcion").trim(),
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
