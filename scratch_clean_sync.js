const fs = require('fs');
const path = require('path');
const https = require('https');

const GITHUB_TOKEN = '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';
const OWNER = 'xBenja105';
const REPO = 'ObraTrack';
const BRANCH = 'main';
const WORKDIR = path.resolve('c:/Users/Benja/Desktop/ObraTrack-main');

function githubRequest(method, endpoint, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://api.github.com/repos/${OWNER}/${REPO}${endpoint}`);
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'User-Agent': 'ObraTrack-Sync-Agent',
        'Authorization': `token ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            resolve(body);
          }
        } else {
          reject(new Error(`GitHub API Error (${res.statusCode}): ${body}`));
        }
      });
    });

    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

function getAllFiles(dir, baseDir = dir) {
  const ignoreDirs = new Set(['.git', 'node_modules', '.next', '.vercel', 'scratch']);
  const ignoreFiles = new Set(['.DS_Store', 'tsconfig.tsbuildinfo', 'scratch_github_sync.js']);
  let results = [];

  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (ignoreDirs.has(file) || ignoreFiles.has(file)) continue;
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getAllFiles(fullPath, baseDir));
    } else {
      const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
      results.push({ fullPath, relPath });
    }
  }
  return results;
}

async function main() {
  console.log(`[1/4] Obteniendo último commit de '${BRANCH}'...`);
  const refData = await githubRequest('GET', `/git/ref/heads/${BRANCH}`);
  const latestCommitSha = refData.object.sha;
  console.log(`Commit actual: ${latestCommitSha}`);

  console.log(`[2/4] Leyendo todos los archivos limpios locales...`);
  const localFiles = getAllFiles(WORKDIR);
  console.log(`Total archivos: ${localFiles.length}`);

  console.log(`[3/4] Subiendo blobs a GitHub...`);
  const treeItems = [];

  for (const file of localFiles) {
    const content = fs.readFileSync(file.fullPath);
    const isBinary = file.relPath.endsWith('.ico') || file.relPath.endsWith('.png') || file.relPath.endsWith('.jpg');
    const encoding = isBinary ? 'base64' : 'utf-8';
    const payload = {
      content: isBinary ? content.toString('base64') : content.toString('utf-8'),
      encoding: encoding,
    };

    const blobData = await githubRequest('POST', '/git/blobs', payload);
    treeItems.push({
      path: file.relPath,
      mode: '100644',
      type: 'blob',
      sha: blobData.sha,
    });
    process.stdout.write('.');
  }
  console.log('\nBlobs listos.');

  console.log(`[4/4] Creando árbol completo nuevo (eliminando archivos obsoletos como lib/openai.ts)...`);
  // Al NO pasar base_tree, el nuevo árbol contiene EXACTAMENTE los archivos locales, eliminando lib/openai.ts
  const newTree = await githubRequest('POST', '/git/trees', {
    tree: treeItems,
  });

  const commitMessage = `fix: eliminar lib/openai.ts obsoleto para compilacion limpia en Vercel`;

  const newCommit = await githubRequest('POST', '/git/commits', {
    message: commitMessage,
    tree: newTree.sha,
    parents: [latestCommitSha],
    author: {
      name: 'Benjamín Achávar',
      email: 'benja105.achavar@gmail.com',
      date: new Date().toISOString(),
    },
  });
  console.log(`Commit de limpieza creado: ${newCommit.sha}`);

  await githubRequest('PATCH', `/git/refs/heads/${BRANCH}`, {
    sha: newCommit.sha,
    force: false,
  });

  console.log(`\n🎉 ¡Eliminado lib/openai.ts y actualizado GitHub exitosamente!`);
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
