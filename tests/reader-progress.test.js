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

const startedState = browser.window.PustakaPurnama.mergeCollectionProgress(
    { id: 'buku-baru', collectionStatus: 'ingin', progress: 0 },
    34
);
assert.equal(startedState.progress, 34);
assert.equal(startedState.collectionStatus, 'sedang', 'Progres positif mengubah status menjadi sedang dibaca');

const finishedState = browser.window.PustakaPurnama.mergeCollectionProgress(
    { id: 'buku-berjalan', collectionStatus: 'sedang', progress: 34 },
    100
);
assert.equal(finishedState.progress, 100);
assert.equal(finishedState.collectionStatus, 'selesai', 'Progres penuh mengubah status menjadi selesai');

const rereadState = browser.window.PustakaPurnama.mergeCollectionProgress(
    { id: 'buku-selesai', collectionStatus: 'selesai', progress: 100 },
    20
);
assert.equal(rereadState.collectionStatus, 'selesai', 'Buku selesai yang dibaca ulang tetap selesai');
console.log('Uji regresi progres lulus.');
