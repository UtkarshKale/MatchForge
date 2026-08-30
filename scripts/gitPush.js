const git = require('isomorphic-git');
const http = require('isomorphic-git/http/node');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const dir = path.resolve(__dirname, '..');

async function main() {
  const token = execSync('gh auth token').toString().trim();
  console.log('Configuring remote and branch...');

  // Ensure refs/heads/main exists
  const headSha = await git.resolveRef({ fs, dir, ref: 'HEAD' });
  await git.writeRef({
    fs,
    dir,
    ref: 'refs/heads/main',
    value: headSha,
    force: true,
  });

  await git.addRemote({
    fs,
    dir,
    remote: 'origin',
    url: 'https://github.com/UtkarshKale/MatchForge.git',
    force: true,
  });

  console.log('Pushing main branch to https://github.com/UtkarshKale/MatchForge.git ...');

  const pushResult = await git.push({
    fs,
    http,
    dir,
    remote: 'origin',
    ref: 'main',
    onAuth: () => ({ username: token }),
  });

  console.log('✓ Successfully pushed repository to GitHub!');
  console.log('Repository URL: https://github.com/UtkarshKale/MatchForge');
}

main().catch((err) => {
  console.error('Push failed:', err);
  process.exit(1);
});
