# Starter verification · 14 December 2026

[Issue #1](https://github.com/JayDev-27/anime-world/issues/1) · [Tested revision f6099f6](https://github.com/JayDev-27/anime-world/tree/f6099f6af033feed736a82e6a73653fb63631d78) · [Successful CI run](https://github.com/JayDev-27/anime-world/actions/runs/49164797426)

## Clean checkout

Cloned into an empty directory on Windows 11 (10.0.26300). The working tree was clean before installation and after testing. Node 24.20.0 and npm 11.19.0 installed 95 packages with `npm ci`.

| Check | Result |
| --- | --- |
| `npm run check` | ESLint passed. The adjacent-tile seam test passed. Vite 8.4.2 built `dist/`. |
| `npm audit --audit-level=high` | 0 vulnerabilities reported. |
| `npm run dev` and Vite preview of `dist/` | Both drew the river, ridges and title. Captures at 1280 × 720 were byte-identical on this machine. Both canvases resized to 800 × 600. |
| GitHub Actions | The same commit passed install, check and audit on Ubuntu with Node 24. CI did not launch a browser. |

## Browser evidence

Chrome 158.0.8127.108, headless with GPU enabled, device scale factor 1. The canvas reported WebGL 2 through ANGLE on an NVIDIA GeForce GTX 1650 (Direct3D 11, driver 32.0.16.2147). Host CPU was an AMD Ryzen 5 4600H. The physical display was 1920 × 1080 at 120 Hz.

![The starter at 1280 × 720. A winding river separates low foreground ridges with distant hills in peach fog.](captures/starter.png)

The starter draws only on load and resize. A steady frame rate, GPU time and repeated-trip memory cannot be inferred from this capture. The 1440p route and Mac are untested here. Vite flagged the 531.34 kB minified JavaScript chunk (131.50 kB gzip). Chrome requested a missing `/favicon.ico`. No uncaught page errors occurred.
