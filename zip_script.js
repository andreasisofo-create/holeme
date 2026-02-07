import fs from 'fs';
import archiver from 'archiver';

const output = fs.createWriteStream('zappar_build_v4_fixed.zip');
const archive = archiver('zip', {
    zlib: { level: 9 } // Sets the compression level.
});

output.on('close', function () {
    console.log(archive.pointer() + ' total bytes');
    console.log('archiver has been finalized and the output file descriptor has closed.');
});

archive.on('error', function (err) {
    throw err;
});

archive.pipe(output);

// append files from a directory
archive.directory('dist/', false);

archive.finalize();
