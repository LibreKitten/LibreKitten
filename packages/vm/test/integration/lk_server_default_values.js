const {test} = require('node:test');
const assert = require('node:assert');

const path = require('path');
const makeTestStorage = require('../fixtures/make-test-storage');
const readFileToBuffer = require('../fixtures/readProjectFile').readFileToBuffer;
const VirtualMachine = require('../../src/index');
const Runtime = require('../../src/engine/runtime');

const projectUri = path.resolve(__dirname, '../fixtures/lk-server-default-values.lb');
const project = readFileToBuffer(projectUri);

const EXAMPLE_UUID = '7f14d08d-4ef8-47ec-b90f-864b4b1ec5ec';

test('default values must be set', () => new Promise(resolve => {
    const vm = new VirtualMachine();
    vm.attachStorage(makeTestStorage());

    vm.runtime.on(Runtime.SERVER_RESPONSE, (content, mime, status, extraHeaders) => {
        assert.strictEqual(mime, 'text/plain');
        assert.strictEqual(status, 200);
        assert.strictEqual(extraHeaders, '{}');

        vm.quit();
        resolve();
    });

    vm.start();
    vm.clear();
    vm.setCompatibilityMode(false);
    vm.setTurboMode(false);
    vm.loadProject(project).then(() => {
        vm.greenFlag();
        vm.runtime.emit(
            Runtime.SERVER_REQUEST,
            '/',
            '0.0.0.0',
            'GET',
            '{}',
            '',
            EXAMPLE_UUID
        );
    });
}));

test('when page is not found status defaults to 404', () => new Promise(resolve => {
    const vm = new VirtualMachine();
    vm.attachStorage(makeTestStorage());

    vm.runtime.on(Runtime.SERVER_RESPONSE, (content, mime, status) => {
        assert.strictEqual(status, 404);
        vm.quit();
        resolve();
    });

    vm.start();
    vm.clear();
    vm.setCompatibilityMode(false);
    vm.setTurboMode(false);
    vm.loadProject(project).then(() => {
        vm.greenFlag();
        vm.runtime.emit(
            Runtime.SERVER_REQUEST,
            '/404',
            '0.0.0.0',
            'GET',
            '{}',
            '',
            EXAMPLE_UUID
        );
    });
}));
