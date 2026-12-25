# Contributing

Bug reports, ideas and pull requests are welcome in English or German.

1. For larger changes, open an issue first.
2. Use Node.js 22.18 or newer. Windows, macOS and Linux are fine. There is nothing to install.
3. Run `npm test` before you open a pull request, and add a test for changed behavior.
4. Interface texts are written in German in the code and wrapped in `tr('…')`. Add the English version to `public/i18n.js`. The tests report missing translations.
5. Do not include real session logs, private paths or anything from `runtime/`.
6. If you use code from another project, name the source and include its license.

## Releases

1. Raise `version` in `package.json` and add an entry to `CHANGELOG.md`. A test checks that both match.
2. Push to `main`. After the Windows and Ubuntu tests have passed, GitHub creates the tag and the release. macOS tests run separately and do not hold it back.

A push without a new version number creates no release.

Contributions are published under the [MIT license](LICENSE).
