import { cp, copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const destination = path.resolve('.publishing/apexmetrics');
const sourceEntries = [
  'Backend',
  'Frontend',
  'hosting',
  'scripts',
  '.github',
  '.vscode',
  'package.json',
  'package-lock.json',
  '.gitignore',
  '.gitattributes',
  '.prettierignore',
  '.prettierrc.json',
  '.editorconfig',
  'AGENTS.md',
  'CONTRIBUTING.md',
  'README.md',
  'ASSETS.md',
];

function shouldCopy(source) {
  const segments = path.relative(process.cwd(), source).split(path.sep);
  const filename = path.basename(source);

  if (
    segments.some((segment) =>
      ['node_modules', 'dist', '.angular', '.git', '.ideias', 'coverage'].includes(segment),
    )
  ) {
    return false;
  }

  return !filename.startsWith('.env') || filename === '.env.example';
}

for (const entry of sourceEntries) {
  await cp(entry, path.join(destination, entry), { recursive: true, filter: shouldCopy });
}

await mkdir(path.join(destination, 'dist/server'), { recursive: true });
await copyFile('dist/server/index.js', path.join(destination, 'dist/server/index.js'));
console.log(
  'Fonte e artefato copiados para o checkout isolado. Arquivos .env e referências privadas excluídos.',
);
