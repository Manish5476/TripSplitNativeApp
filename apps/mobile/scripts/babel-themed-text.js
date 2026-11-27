const path = require('node:path');

/**
 * Rewrites `import { Text, TextInput } from 'react-native'` inside
 * `apps/mobile/src/**` (excluding shims, tests, and ThemedPrimitives itself)
 * so every screen and component automatically receives active Typography
 * theme font updates without modifying hundreds of screen files.
 */
module.exports = function babelThemedTextPlugin({ types: t }) {
  const SHOULD_SKIP_SUBSTRINGS = [
    `${path.sep}node_modules${path.sep}`,
    `${path.sep}packages${path.sep}`,
    `${path.sep}__tests__${path.sep}`,
    `ThemedPrimitives.`,
    `${path.sep}shims${path.sep}`,
  ];

  const TARGET_SPECIFIERS = {
    Text: 'ThemedRNText',
    TextInput: 'ThemedRNTextInput',
  };

  return {
    name: 'tripsplit-themed-text',
    visitor: {
      ImportDeclaration(nodePath, state) {
        if (nodePath.node.source.value !== 'react-native') return;
        if (nodePath.node.importKind === 'type') return;

        const filename =
          state.file && state.file.opts && state.file.opts.filename;
        if (!filename) return;
        const normalized = path.normalize(filename);
        if (
          !normalized.includes(
            `${path.sep}apps${path.sep}mobile${path.sep}src${path.sep}`,
          )
        ) {
          return;
        }
        if (
          SHOULD_SKIP_SUBSTRINGS.some(part => normalized.includes(part)) ||
          /\.test\.[jt]sx?$/.test(normalized)
        ) {
          return;
        }

        const extracted = [];
        const remaining = [];

        for (const spec of nodePath.node.specifiers) {
          if (
            t.isImportSpecifier(spec) &&
            spec.importKind !== 'type' &&
            t.isIdentifier(spec.imported) &&
            Object.prototype.hasOwnProperty.call(
              TARGET_SPECIFIERS,
              spec.imported.name,
            )
          ) {
            extracted.push({
              exportedName: TARGET_SPECIFIERS[spec.imported.name],
              localName: spec.local.name,
            });
          } else {
            remaining.push(spec);
          }
        }

        if (extracted.length === 0) return;

        const targetFile = path.resolve(
          __dirname,
          '..',
          'src',
          'components',
          'ui',
          'ThemedPrimitives',
        );
        let relPath = path
          .relative(path.dirname(normalized), targetFile)
          .replace(/\\/g, '/');
        if (!relPath.startsWith('.')) {
          relPath = `./${relPath}`;
        }

        const themedImport = t.importDeclaration(
          extracted.map(({ exportedName, localName }) =>
            t.importSpecifier(
              t.identifier(localName),
              t.identifier(exportedName),
            ),
          ),
          t.stringLiteral(relPath),
        );

        if (remaining.length === 0) {
          nodePath.replaceWith(themedImport);
        } else {
          nodePath.node.specifiers = remaining;
          nodePath.insertAfter(themedImport);
        }
      },
    },
  };
};
