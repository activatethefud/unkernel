// SPDX-License-Identifier: MIT
// Thonny: the small Python IDE for beginners (editor, shell and step
// debugger in one window), on the page's Wayland desktop (Debian).
// Thonny is a Tk application, and Tk has no Wayland backend: its window is an
// X11 window, which xwl.sh (apps/xwl.ts) turns into a window of the page with
// Xwayland rootless under xwayland-satellite, the X window manager. The
// Debian image carries the satellite (/usr/lib/kw/xwayland-satellite, the
// kw layer's), so nothing is downloaded; XWL_DOWNLOAD's `unless` sees it and
// skips Fedora's RPM. thonny, python3-tk, zenity, xwayland and
// x11-xserver-utils are baked into this fork's image (EDU_PACKAGES) and are
// named here too, so the tile also works on a stock Debian image (one apt
// install on its first launch).
import type { TerminalApp } from "../types.ts";
import { XWL_DOWNLOAD, XWL_PACKAGES, XWL_PREP, XWL_SH } from "../xwl.ts";

export default {
	id: "thonny",
	title: "Thonny",
	desc: "A small Python IDE: editor, shell and step debugger (a window on the page)",
	icon: "🐍",
	colors: ["#3b82f6", "#1e3a8a"],
	needs: { wayland: true },
	packages: { debian: [...XWL_PACKAGES, "thonny", "python3-tk", "zenity"] },
	files: {
		"xwl.sh": { content: XWL_SH, mode: 0o755 },
	},
	downloads: [XWL_DOWNLOAD],
	commands: [XWL_PREP, "./xwl.sh thonny"],
} satisfies TerminalApp;
