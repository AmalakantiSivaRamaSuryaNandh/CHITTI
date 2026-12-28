# Third-party components and release review

CHITTI community source uses [Apache 2.0](LICENSE). Third-party software retains its own license terms. See [Windows notices](windows/NOTICE.txt) and [bundled license texts](windows/licenses).

| Component | Evidence for reviewers |
|---|---|
| Node.js and npm | Node distribution notice, package-lock.json and npm.cdx.json. The local production lockfile inventory contained 248 entries, including platform variants and packages with multiple license terms. |
| CPython | Embedded distribution LICENSE.txt. Build input version and digest appear in windows/build-ci.ps1. |
| PySide6 Essentials, Addons and Shiboken 6.9.3 | Wheel metadata lists LGPL-3.0-only OR GPL-2.0-only OR GPL-3.0-only. Inspect each bundled Qt module and plugin separately. |
| Qt WebEngine and Chromium | Review [WebEngine licensing](https://doc.qt.io/qt-6.9/qtwebengine-licensing.html), the exact Chromium credits and matching sources. |
| NumPy and Tokenizers | Check wheel notices including bundled numeric libraries, and the Python inventory. |
| Prisma, Sharp and libvips | Review the runtime engine and platform-specific packages alongside their npm declarations. |
| Models and datasets | Weights are separate downloads. Record each model revision, source, data rights and usage terms before redistribution, training or commercial use. |

## Release review

1. Match the build commit, checksums and component-inventory artifact. The npm SBOM describes production lockfile dependencies. native.json covers staged executables and libraries before installer compilation. Neither is a complete list of embedded third-party code.
2. Resolve unknown metadata and review all license alternatives. Confirm attribution, corresponding sources, replacement rights and [Qt redistribution guidance](https://www.qt.io/development/open-source-lgpl-obligations) for the actual distribution.
3. Confirm that all required notices are readable in the installed application. Review Chromium credits, native transitive dependencies, model terms and any dataset permissions separately. Record unresolved items before commercial distribution.

This inventory is evidence for review. Legal clearance remains open.
