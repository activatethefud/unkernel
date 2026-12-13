# The classroom fork

This fork of [pithings/unkernel](https://github.com/pithings/unkernel) adds a
small layer for teaching: an office suite and a Python IDE, ready when the
page boots, plus a launcher folder that opens them in windows on the page. It
is one commit on top of upstream, and everything below can be deleted to get
an upstream tree back.

## What changed

| File | Change |
| --- | --- |
| `guest/distro/debian/build.sh` | `EDU_PACKAGES`: LibreOffice (Writer, Calc, Impress, GTK 3 UI, Serbian UI and spell checking, DejaVu + Liberation fonts) and Thonny with Tk, zenity, Xwayland; appended to `DEBIAN_PACKAGES`, so the packages are baked into `debian.erofs` instead of installed at the first click. The two `vm-run.ts` calls that build the image get `--mem 1024` / `--mem 6144` and a 5400 s timeout. |
| `web/src/apps/education/` | The launcher's **Nastava** folder: `libreoffice.ts` (Writer, Calc, Impress as GTK 3 clients of the page's Wayland desktop) and `thonny.ts` (on Xwayland, through `apps/xwl.ts`). |
| `web/src/apps/index.ts` | The group is registered in `GROUPS`. |

## Why the image and not the launcher

A launcher app with `packages` installs them on its first run, which on an
emulated CPU means minutes, thirty times over, per class. Baking them into
the read-only distro image moves that cost to the image build and makes it a
one-off. It is also safe for student work: the image is mounted under an
overlay, and each student's changes live on their own data disk
(`/data/distros/debian/`), so a new image never wipes anybody's files.

## Cost, and what to cut

Measured from the trixie arm64 package lists (dependency closure, without
recommends):

| Set | Packages | Installed |
| --- | --- | --- |
| upstream `DEBIAN_PACKAGES` | 106 | ~108 MiB |
| + LibreOffice + fonts + Serbian l10n | 320 | ~840 MiB |
| + Thonny, Tk, zenity | 403 | ~1040 MiB |
| **+ xwayland, x11-xserver-utils (this fork)** | **~410** | **~1260 MiB** |

Expect `debian.erofs` to grow from ~78 MB to roughly 350-450 MB: check with
`ls -l vendor/build/distro/debian.erofs` after the build. The image is read
lazily with HTTP ranges, so a bigger image costs boot time only in what is
actually touched.

What can be dropped, and what it buys:

- `thonny python3-tk zenity xwayland x11-xserver-utils` (~430 MiB): remove
  them and the Thonny tile stops working; replace it with `geany` (a GTK 3
  editor, ~15 MiB on top of LibreOffice's GTK 3 stack, no Xwayland) if the
  class only needs to edit and run scripts from a terminal.
- `libreoffice-impress`, `libreoffice-calc` (each ~30 MiB, with their deps).
- `libreoffice-l10n-sr hunspell-sr`: English UI and no spell checking.

## Building

The page alone needs no toolchain; the image needs the full one (Linux
x86-64, Zig 0.16, clang 21+, Node 24; `./setup.sh --check` lists what is
missing).

```sh
./setup.sh                                  # toolchain + kernel + base + both images (~12 min first time)
kernel/build.sh distro debian               # only the image this fork changes (the part that takes long)
cd web && KW_LOCAL=1 pnpm build             # the page, taking the local kernel and images
node .output/server/index.mjs               # serve it, or copy .output to your host
```

Notes:

- The image build installs ~400 packages inside the guest, then tars the
  result; the packages land in the overlay's tmpfs upper layer and the tar in
  `/tmp`, which share half the guest's memory. That is why the second
  `vm-run.ts` call is `--mem 6144`: at the default 512 MiB it runs out of
  space. The build host needs that much RAM free, and the download is several
  hundred MB of `.deb`s from `snapshot.debian.org` (kept in
  `vendor/downloads`, reused by a rebuild).
- A package name that no longer exists in the image's pinned package lists
  fails the build loudly at the `--print-uris` step, minutes in.
- `KW_DEBIAN_APT_CACHE=0` skips the baked packages entirely (useful to test
  the rest of the image quickly).
- Serving the page on your own domain: build with `KW_LOCAL=1 KW_KERNEL=…
  KW_DISTROS=…` so that the kernel and the images are in `.output`, and with
  `KW_WISP=wss://your-proxy/` for the guest's network; the host needs
  `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: require-corp`, HTTPS, and Range support on
  `/distros/`. `README.md` and `.agents/web.md` have the details.

## Verifying by hand

```sh
node js/cli.ts --distro debian
# in the guest:
libreoffice --writer /home/user/dok.docx
thonny -p ~/x.py          # the IDE; apps/xwl.ts starts X for it
```

In the page, the **Nastava** folder's four tiles should open windows:
LibreOffice through `wland`, Thonny as an X window through Xwayland.

## Updating from upstream

```sh
git remote add upstream https://github.com/pithings/unkernel.git
git fetch upstream && git rebase upstream/main
```

Rebuild the image only when upstream touched `guest/` (a new pinned snapshot
changes the package versions and may retire a name), then the page. A page
and a kernel of different ABIs do not mix: ship both from the same tree.
