(() => {
	const STORAGE_KEY = "bp-doces-acessibilidade";
	const settings = {
		fontSize: 100,
		highContrast: false,
		underlineLinks: false
	};

	try {
		Object.assign(settings, JSON.parse(localStorage.getItem(STORAGE_KEY)) || {});
	} catch {
		// Use the default settings if stored data is invalid.
	}

	const launcher = document.createElement("button");
	launcher.type = "button";
	launcher.className = "a11y-launcher";
	launcher.setAttribute("aria-label", "Opções de acessibilidade");
	launcher.setAttribute("aria-expanded", "false");
	launcher.setAttribute("aria-controls", "a11y-panel");
	launcher.textContent = "Acessibilidade";

	const panel = document.createElement("div");
	panel.id = "a11y-panel";
	panel.className = "a11y-panel";
	panel.setAttribute("role", "region");
	panel.setAttribute("aria-label", "Opções de acessibilidade");
	panel.hidden = true;
	panel.innerHTML = `
		<h2>Opções de acessibilidade</h2>
		<div class="a11y-actions">
			<button type="button" data-action="decrease" aria-label="Diminuir texto">A− Texto</button>
			<button type="button" data-action="increase" aria-label="Aumentar texto">A+ Texto</button>
			<button type="button" data-action="contrast" aria-pressed="false">Alto contraste</button>
			<button type="button" data-action="underline" aria-pressed="false">Sublinhar links</button>
			<button type="button" data-action="reset" style="grid-column: 1 / -1">Restaurar padrão</button>
		</div>
	`;

	document.body.append(launcher, panel);

	function applySettings() {
		document.documentElement.style.fontSize = `${settings.fontSize}%`;
		document.body.classList.toggle("a11y-high-contrast", settings.highContrast);
		document.body.classList.toggle("a11y-underline-links", settings.underlineLinks);
		panel.querySelector('[data-action="contrast"]').setAttribute("aria-pressed", String(settings.highContrast));
		panel.querySelector('[data-action="underline"]').setAttribute("aria-pressed", String(settings.underlineLinks));

		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
		} catch {
			// The preferences remain active for this page if storage is unavailable.
		}
	}

	function closePanel() {
		panel.hidden = true;
		launcher.setAttribute("aria-expanded", "false");
		launcher.focus();
	}

	launcher.addEventListener("click", () => {
		panel.hidden = !panel.hidden;
		launcher.setAttribute("aria-expanded", String(!panel.hidden));
		if (!panel.hidden) {
			panel.querySelector("button").focus();
		}
	});

	panel.addEventListener("click", event => {
		const button = event.target.closest("button[data-action]");
		if (!button) return;

		switch (button.dataset.action) {
			case "increase":
				settings.fontSize = Math.min(130, settings.fontSize + 10);
				break;
			case "decrease":
				settings.fontSize = Math.max(90, settings.fontSize - 10);
				break;
			case "contrast":
				settings.highContrast = !settings.highContrast;
				break;
			case "underline":
				settings.underlineLinks = !settings.underlineLinks;
				break;
			case "reset":
				settings.fontSize = 100;
				settings.highContrast = false;
				settings.underlineLinks = false;
				break;
		}

		applySettings();
	});

	document.addEventListener("keydown", event => {
		if (event.key === "Escape" && !panel.hidden) {
			closePanel();
		}
	});

	applySettings();
})();
