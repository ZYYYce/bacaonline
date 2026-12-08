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

const preferences = browser.window.PustakaPurnama;
for (let sizeIndex = 0; sizeIndex <= 4; sizeIndex += 1) {
    assert.equal(
        preferences.readerFontSizeFromPreferences({ sizeIndex: sizeIndex }),
        18 + sizeIndex,
        'Preferensi lama mempertahankan ukuran huruf'
    );
}

assert.equal(preferences.readerFontSizeFromPreferences({ sizePx: 28, sizeIndex: 2 }), 28);
assert.equal(preferences.readerFontSizeFromPreferences({ sizePx: 30, sizeIndex: 2 }), 20);
assert.equal(preferences.readerFontSizeFromPreferences({}), 20);
assert.equal(preferences.adjustReaderFontSize(16, -1), 16);
assert.equal(preferences.adjustReaderFontSize(28, 1), 28);
assert.equal(preferences.adjustReaderFontSize(20, -1), 18);
assert.equal(preferences.adjustReaderFontSize(20, 1), 22);

console.log('Uji preferensi reader lulus.');
