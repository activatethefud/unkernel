// SPDX-License-Identifier: MIT
// The launcher's Education folder (this fork; EDUCATION.md): an office suite
// and a Python IDE, both baked into the guest image rather than installed by
// apt at the first click, so that a class of 30 starts at once.
// One file per app in this folder, listed here in the order it shows them.
import { defineGroup } from "../types.ts";
import { writer, calc, impress } from "./libreoffice.ts";
import thonny from "./thonny.ts";

export default defineGroup({
	id: "education", title: "Nastava", desc: "LibreOffice (Writer, Calc, Impress) and the Thonny Python IDE, in windows on the page",
	// A graduation cap.
	icon: { svg: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9 12 4.5 21.5 9 12 13.5Z"/><path d="M6.5 11v4.5c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V11"/><path d="M21.5 9v4.5"/></g>' },
	colors: ["#f59e0b", "#7c2d12"],
}, [writer, calc, impress, thonny]);
