const fs = require('fs');
const path = require('path');

const [, , versionArg, targetArg = 'public'] = process.argv;
const version = (versionArg || process.env.ASSET_VERSION || '').trim();

if (!version) {
    console.error('Usage: node scripts/apply-asset-version.js <version> [target-dir]');
    process.exit(1);
}

const targetDir = path.resolve(process.cwd(), targetArg);
const files = [
    'index.html',
    'login.html',
    'account.html',
    'reisepass.html',
    'souvenirs.html', 'farben.html',
    '404.html',
    'admin/index.html',
    'js/config.js',
    'scripts/build-seo-pages.js',
];

const jsDir = path.join(targetDir, 'js');
if (fs.existsSync(jsDir)) {
    const collectModules = directory => {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            const fullPath = path.join(directory, entry.name);
            if (entry.isDirectory()) collectModules(fullPath);
            else if (entry.name.endsWith('.js')) {
                const relativePath = path.relative(targetDir, fullPath).replaceAll('\\', '/');
                if (!files.includes(relativePath)) files.push(relativePath);
            }
        }
    };
    collectModules(jsDir);
}

const seoPagesDir = path.join(targetDir, 'kategorie');
if (fs.existsSync(seoPagesDir)) {
    for (const entry of fs.readdirSync(seoPagesDir)) {
        if (entry.endsWith('.html')) {
            files.push(`kategorie/${entry}`);
        }
    }
}

const replaceVersionParams = content => content.replace(
    /(\b(?:href|src)="[^"]+\?v=)[^"]+(")/g,
    `$1${version}$2`
);

const replaceConfigVersion = content => content.replace(
    /export const ASSET_VERSION = ['"][^'"]+['"];/,
    `export const ASSET_VERSION = '${version}';`
);

const replaceModuleImportVersions = content => content.replace(
    /(\bfrom\s+['"](?:\.\.?\/)[^'"]+?\.js)(?:\?v=[^'"]+)?(['"])/g,
    `$1?v=${version}$2`
);

let updated = 0;
for (const relativePath of files) {
    const filePath = path.join(targetDir, relativePath);
    if (!fs.existsSync(filePath)) {
        continue;
    }

    const original = fs.readFileSync(filePath, 'utf8');
    let next = replaceVersionParams(original);
    if (relativePath === 'js/config.js') {
        next = replaceConfigVersion(next);
    }
    next = replaceModuleImportVersions(next);

    if (next !== original) {
        fs.writeFileSync(filePath, next, 'utf8');
        updated += 1;
    }
}

console.log(`Applied asset version ${version} to ${updated} files in ${path.relative(process.cwd(), targetDir) || '.'}.`);
