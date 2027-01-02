#!/usr/bin/env node
// Zet het icoon en de naam van Amir in het exe-bestand (voor tools/windows_bouwen.py). Nodig: npm i resedit, of NODE_PATH ernaartoe.
'use strict';
const fs = require('fs'), path = require('path');
(async () => {
  const exe = process.argv[2], plek = require.resolve('resedit', { paths: [process.cwd(), ...(process.env.NODE_PATH || '').split(path.delimiter)] });
  const R = await import(require('url').pathToFileURL(plek)), L = R.NtExecutable ? R : R.default;
  const e = L.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true }), res = L.NtExecutableResource.from(e);
  const lees = n => fs.readFileSync(n);
  const iconen = [[192, path.join(__dirname, '..', 'icons', 'icon-192.png')], [256, process.argv[3]]].map(([m, n]) => L.Data.RawIconItem.from(Uint8Array.from(lees(n)).buffer, m, m, 32));
  const groep = L.Resource.IconGroupEntry.fromEntries(res.entries)[0];
  L.Resource.IconGroupEntry.replaceIconsForResource(res.entries, groep.id, groep.lang, iconen);
  const v = L.Resource.VersionInfo.fromEntries(res.entries)[0], taal = { lang: 1033, codepage: 1200 };
  v.setStringValues(taal, { ProductName: 'Amir: Sun and Bone', FileDescription: 'Amir: Sun and Bone', CompanyName: '', LegalCopyright: '', OriginalFilename: 'Amir.exe', InternalName: 'Amir' });
  v.outputToResourceEntries(res.entries);
  res.outputResource(e); fs.writeFileSync(exe, Buffer.from(e.generate()));
  console.log('icoon en naam staan in ' + path.basename(exe));
})().catch(e => { console.error(e); process.exit(1); });
