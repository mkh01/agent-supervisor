# Contributing

Bug reports, ideas and pull requests are welcome in English or German.

1. For larger changes, open an issue first.
2. Use Node.js 22.18 or newer. Windows, macOS and Linux are fine. There is nothing to install.
3. Run `npm test` before you open a pull request, and add a test for changed behavior.
4. Interface texts are written in German in the code and wrapped in `tr('…')`. Add the English version to `public/i18n.js`. The tests report missing translations.
5. Do not include real session logs, private paths or anything from `runtime/`.
6. If you use code from another project, name the source and include its license.

Contributions are published under the [MIT license](LICENSE).
