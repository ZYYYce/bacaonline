const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const browser = {
    window: {},
    document: {
        readyState: 'loading',
        addEventListener: function() {}
    },
    localStorage: {}
};

const appScript = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
vm.runInNewContext(appScript, browser);

const rereadState = browser.window.PustakaPurnama.mergeCollectionProgress(
    { id: 'buku-selesai', collectionStatus: 'selesai', progress: 100 },
    20
);
assert.equal(rereadState.collectionStatus, 'selesai', 'Buku selesai yang dibaca ulang tetap selesai');
console.log('Uji regresi progres lulus.');
