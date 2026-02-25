import fs from 'fs';
import path from 'path';
import archiver from 'archiver';

const zipName = 'holome-v2.zip';
const output = fs.createWriteStream(zipName);
const archive = archiver('zip', {
    zlib: { level: 9 }
});

output.on('close', function () {
    console.log(`ZIP Creato: ${zipName}`);
    console.log(`Dimensione: ${(archive.pointer() / 1024 / 1024).toFixed(2)} MB`);
});

archive.on('error', function (err) {
    throw err;
});

archive.pipe(output);

// Aggiungiamo il contenuto di dist/ alla root dello ZIP
archive.directory('dist/', false);

archive.finalize();
