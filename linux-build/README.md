# Browser Linux runtime

The prebuilt files are in public/linux. The v86 emulator comes from npm v86 0.5.494. See public/linux/LICENSE. SeaBIOS and VGA BIOS were obtained from https://github.com/copy/v86/tree/master/bios and have their own upstream license terms.

The Alpine Linux 3.22 x86 kernel (6.12.115-0-lts) comes from https://dl-cdn.alpinelinux.org/alpine/v3.22/releases/x86/netboot/vmlinuz-lts with build sources at https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.22-stable/main/linux-lts .

See packages.tsv for package versions, licenses and checksums, and image.sha256 for image checksums. Obtain the listed APKs from https://dl-cdn.alpinelinux.org/alpine/v3.22/main/x86/ or a corresponding archive. Package build scripts are in Alpine aports on 3.22-stable. Verify hashes before extraction.

To rebuild the guest filesystem, use a clean copy of this folder on Linux with GNU tar, Python 3 and the verified packages in apks/. Run python3 build.py and copy ram into public/linux/ in the project. Rebuild the web export with npm run build:preview from the project root. The init script defines the guest session.

Before wider redistribution, review licenses and arrange matching corresponding source for the kernel, firmware and packages. This folder contains build instructions and selected license texts, not a complete source archive.
