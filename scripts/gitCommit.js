const git = require('isomorphic-git');
const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, '..');

async function main() {
  console.log('Initializing Git repository at:', dir);
  await git.init({ fs, dir });

  const ignorePatterns = [
    'node_modules',
    '.next',
    'out',
    'artifacts',
    'cache',
    'typechain-types',
    '.env',
    '.env.local',
    '.git',
  ];

  function shouldIgnore(relativePath) {
    const parts = relativePath.split(path.sep);
    return parts.some((p) => ignorePatterns.includes(p));
  }

  function getAllFiles(currentDir, baseDir) {
    let results = [];
    const list = fs.readdirSync(currentDir);
    list.forEach((file) => {
      const fullPath = path.join(currentDir, file);
      const relPath = path.relative(baseDir, fullPath);
      if (shouldIgnore(relPath)) return;

      const stat = fs.statSync(fullPath);
      if (stat && stat.isDirectory()) {
        results = results.concat(getAllFiles(fullPath, baseDir));
      } else {
        results.push(relPath.replace(/\\/g, '/'));
      }
    });
    return results;
  }

  const files = getAllFiles(dir, dir);
  console.log(`Staging ${files.length} files...`);

  for (const filepath of files) {
    await git.add({ fs, dir, filepath });
  }

  const sha = await git.commit({
    fs,
    dir,
    author: {
      name: 'MatchForge Engineer',
      email: 'engineer@matchforge.eth',
    },
    message: 'feat: MatchForge competitive on-chain gaming infrastructure powered by ERC-4337 Smart Accounts and Session Keys',
  });

  console.log('✓ Successfully created git commit:', sha);
}

main().catch((err) => {
  console.error('Git commit failed:', err);
  process.exit(1);
});
