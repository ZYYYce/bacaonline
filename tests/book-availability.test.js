const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class ElementStub {
    constructor() {
        this.attributes = {};
        this.children = [];
        this.disabled = false;
    }

    setAttribute(name, value) {
        this.attributes[name] = value;
    }

    replaceChildren(...children) {
        this.children = children;
    }
}

const browser = {
    window: {},
    document: {
        readyState: 'loading',
        addEventListener: function() {},
        createElement: function() {
            return new ElementStub();
        },
        createTextNode: function(text) {
            return { textContent: text };
        }
    },
    localStorage: {}
};

const appScript = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
vm.runInNewContext(appScript, browser);

const pustaka = browser.window.PustakaPurnama;
assert.equal(pustaka.hasReadableChapters('contoh-buku'), true);
assert.equal(pustaka.hasReadableChapters('laut-bercerita'), false);

const unavailableButton = new ElementStub();
assert.equal(pustaka.syncReadButton(unavailableButton, 'laut-bercerita', 'Mulai Baca'), false);
assert.equal(unavailableButton.disabled, true);
assert.equal(unavailableButton.children[1].textContent, ' Isi bab belum tersedia');

const sampleButton = new ElementStub();
assert.equal(pustaka.syncReadButton(sampleButton, 'contoh-buku', 'Lanjut Baca'), true);
assert.equal(sampleButton.disabled, false);
assert.equal(sampleButton.children[1].textContent, ' Lanjut Baca');

console.log('Uji ketersediaan isi bab lulus.');
