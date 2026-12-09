# Test font

`Inter-latin-var.ttf` is a Latin subset of [Inter](https://rsms.me/inter/) (variable, opsz + wght),
licensed under the SIL Open Font License 1.1 (© The Inter Project Authors).

The visual-regression tests (`e2e/visual.spec.ts`) load it in place of the system UI font so that
screenshots do not depend on which fonts the machine has installed: a developer's Linux box and a
GitHub Actions runner render the same glyphs.
