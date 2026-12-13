// SPDX-License-Identifier: MIT
// Thonny: the small Python IDE for beginners (editor, shell and step
// debugger in one window), on the page's Wayland desktop (Debian).
//
// Not the Tools folder's Thonny (apps/tools/thonny.ts), which is the same
// program wired to MicroPython boards on the guest's serial ports and waits
// for one: this tile is a plain IDE for a lesson's scripts, and needs no
// device. Its id is its own ("python-ide"): the registry refuses two apps
// with one id, and the Tools one owns "thonny".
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
	id: "python-ide",
	title: "Python IDE",
	desc: "Thonny: a small Python IDE with a shell and a step debugger, in a window on the page",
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
