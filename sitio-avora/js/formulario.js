import { n as track } from "./analytics.js";
// src/components/Formulario.astro?astro&type=script&index=0&lang.ts
var MAX_LADO = 1600;
async function comprimir(file) {
	const bmp = await createImageBitmap(file);
	const escala = Math.min(1, MAX_LADO / Math.max(bmp.width, bmp.height));
	const c = document.createElement("canvas");
	c.width = Math.round(bmp.width * escala);
	c.height = Math.round(bmp.height * escala);
	c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
	let calidad = .82, blob;
	do {
		blob = await new Promise((r) => c.toBlob(r, "image/jpeg", calidad));
		calidad -= .12;
	} while (blob.size > 95e4 && calidad > .3);
	const b64 = await new Promise((r) => {
		const fr = new FileReader();
		fr.onload = () => r(String(fr.result).split(",")[1]);
		fr.readAsDataURL(blob);
	});
	return {
		nombre: file.name.slice(0, 100),
		tipo: "image/jpeg",
		datos: b64
	};
}
document.querySelectorAll("[data-form]").forEach((form) => {
	const estado = form.querySelector("[data-estado]");
	const boton = form.querySelector("button[type=submit]");
	const gracias = form.querySelector("[data-gracias]");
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
		const archivos = [...form.fotos.files].slice(0, 3);
		boton.disabled = true;
		estado.textContent = archivos.length ? "Preparando tus fotos…" : "Enviando…";
		try {
			const fotos = await Promise.all(archivos.map(comprimir));
			const lead = {
				nombre: fd.get("nombre").trim(),
				whatsapp: fd.get("whatsapp").trim(),
				municipio: fd.get("municipio").trim(),
				tipoProyecto: fd.get("tipoProyecto"),
				descripcion: fd.get("descripcion").trim(),
				aceptaDatos: true,
				origen: location.pathname,
				...fotos.length ? { fotos } : {},
				...fd.get("empresa") ? { empresa: fd.get("empresa") } : {}
			};
			estado.textContent = "Enviando…";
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
