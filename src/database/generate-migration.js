const { execSync } = require('child_process');

const name = process.argv[2];

if (!name) {
  throw new Error('yarn generate-migration initial');
}

execSync(
  `typeorm-ts-node-commonjs migration:generate ` +
    `-d src/database/migrations-data-source.ts ` +
    `src/database/migrations/${name}`,
  { stdio: 'inherit' },
);
