// SPDX-License-Identifier: MIT
// LibreOffice Writer, Calc and Impress as windows on the page's Wayland
// desktop (wayland.ts; Debian). The suite is baked into the image (this
// fork's guest/distro/debian/build.sh, EDU_PACKAGES), so a tile opens at
// once; an app that names no packages would install nothing and could run on
// any distro, and `packages: { debian: [] }` is how this one says "Debian,
// and there is nothing left to install here".
// libreoffice-gtk3, which the image has, is what makes LibreOffice a GTK 3
// client of the page's compositor: without it VCL falls back to the generic
// X11 UI, a window through Xwayland that looks nothing like the page.
import type { TerminalApp } from "../types.ts";

/** One LibreOffice component: the same app, one command line. */
function office(o: { id: string; title: string; desc: string; icon: string; colors: [string, string]; args: string[] }): TerminalApp {
	return {
		id: o.id,
		title: o.title,
		desc: o.desc,
		icon: o.icon,
		colors: o.colors,
		needs: { wayland: true },
		packages: { debian: [] },
		commands: [`libreoffice ${o.args.join(" ")}`],
	};
}

export const writer = office({
	id: "libreoffice-writer",
	title: "LibreOffice Writer",
	desc: "Documents: .docx, .odt and .pdf, in a window on the page",
	icon: "📄",
	colors: ["#2563eb", "#1e3a8a"],
	args: ["--writer"],
});

export const calc = office({
	id: "libreoffice-calc",
	title: "LibreOffice Calc",
	desc: "Spreadsheets: .xlsx, .ods and charts, in a window on the page",
	icon: "📊",
	colors: ["#16a34a", "#14532d"],
	args: ["--calc"],
});

export const impress = office({
	id: "libreoffice-impress",
	title: "LibreOffice Impress",
	desc: "Presentations: .pptx and .odp, in a window on the page",
	icon: "📽",
	colors: ["#f97316", "#7c2d12"],
	args: ["--impress"],
});
