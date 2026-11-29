import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.cwd(), 'scorm-src');
const manifestPath = path.join(root, 'imsmanifest.xml');

if (!fs.existsSync(manifestPath)) {
  throw new Error(`Manifest not found: ${manifestPath}`);
}

const manifest = fs.readFileSync(manifestPath, 'utf8');
const hrefs = [...manifest.matchAll(/href="([^"]+)"/g)]
  .map((match) => match[1])
  .filter((href) => !href.endsWith('.xsd'));
const missing = [...new Set(hrefs)].filter((href) => !fs.existsSync(path.join(root, href)));
const modules = fs.readdirSync(root).filter((name) => /^module-\d\d\.html$/.test(name)).sort();
const external = [];

for (const file of ['index.html', ...modules]) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  if (/https?:\/\//i.test(content)) external.push(file);
  if (!content.includes('shared/scorm.js') || !content.includes('shared/style.css')) {
    throw new Error(`Shared assets missing in ${file}`);
  }
}

if (missing.length) throw new Error(`Manifest references missing files: ${missing.join(', ')}`);
if (modules.length !== 13) throw new Error(`Expected 13 modules, found ${modules.length}`);
if (external.length) throw new Error(`External dependencies found: ${external.join(', ')}`);

const index = fs.readFileSync(path.join(root,'index.html'),'utf8');
if ((manifest.match(/<item /g)||[]).length!==14 || (manifest.match(/<resource /g)||[]).length!==14) throw new Error('Expected 14 SCOs');
if ((manifest.match(/<adlcp:masteryscore>85<\/adlcp:masteryscore>/g)||[]).length!==13) throw new Error('Mastery threshold mismatch');
for (let i=1;i<=13;i++) {
 const name='module-'+String(i).padStart(2,'0')+'.html';
 const c=fs.readFileSync(path.join(root,name),'utf8');
 if (!index.includes('href="'+name+'"') || !manifest.includes('identifier="ITEM-'+i+'" identifierref="RES-'+i+'"') || !manifest.includes('identifier="RES-'+i+'" type="webcontent" adlcp:scormtype="sco" href="'+name+'"')) throw new Error('Navigation or mapping: '+name);
 if ((c.match(/<fieldset data-correct="[0-3]">/g)||[]).length!==4 || (c.match(/data-state="/g)||[]).length!==3 || !c.includes('SPEC STATUS: FROZEN') || !c.includes('85 points')) throw new Error('Assessment: '+name);
 if(i>=12 && (!c.includes('Reconstructed exercise') || (c.match(/<li>R\d+ /g)||[]).length!==(i===12?12:14) || (c.match(/<ol class="accept">([\s\S]*?)<\/ol>/)[1].match(/<li>/g)||[]).length!==(i===12?16:18))) throw new Error('Reconstruction: '+name);
}
const wrapper = fs.readFileSync(path.join(root, 'shared', 'scorm.js'), 'utf8');
for (const token of ['LMSInitialize', 'LMSSetValue', 'LMSCommit', 'LMSFinish', 'cmi.core.lesson_status', 'cmi.suspend_data']) {
  if (!wrapper.includes(token)) throw new Error(`Missing SCORM API token: ${token}`);
}

console.log(JSON.stringify({
  manifestResources: new Set(hrefs).size,
  modules: modules.length,
  missing,
  external,
  scormApi: 'present'
}, null, 2));

