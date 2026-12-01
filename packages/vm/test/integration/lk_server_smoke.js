const {test} = require('node:test');
const assert = require('node:assert');

const path = require('path');
const makeTestStorage = require('../fixtures/make-test-storage');
const readFileToBuffer = require('../fixtures/readProjectFile').readFileToBuffer;
const VirtualMachine = require('../../src/index');
const Runtime = require('../../src/engine/runtime');

const projectUri = path.resolve(__dirname, '../fixtures/lk-server-smoke.lb');
const project = readFileToBuffer(projectUri);

const EXAMPLE_UUID = '7f14d08d-4ef8-47ec-b90f-864b4b1ec5ec';

test('server smoke test', () => new Promise(resolve => {
    const vm = new VirtualMachine();
    vm.attachStorage(makeTestStorage());

    vm.runtime.on(Runtime.SERVER_RESPONSE, (content, mime, status, extraHeaders, requestId) => {
        let contentObject = null;
        try {
            contentObject = JSON.parse(content);
        } catch {
            vm.quit();
            assert.fail('Failed to parse returned content.');
        }

        assert.strictEqual(contentObject.page, '/seek-his-wisdom');
        assert.strictEqual(contentObject.ipAddress, '0.0.0.0');
        assert.ok(contentObject.requestMethodIsGET);
        assert.strictEqual(JSON.stringify(contentObject.requestHeaders), '{"testingTesting":123}');
        assert.strictEqual(contentObject.requestData, 'Hello Librekitty. I request your wisdom.');

        assert.strictEqual(mime, 'application/json');
        assert.strictEqual(status, 418);
        assert.strictEqual(extraHeaders, '{"theLibrekittyKnowsAll": true}');
        assert.strictEqual(requestId, EXAMPLE_UUID);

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
            '/seek-his-wisdom',
            '0.0.0.0',
            'GET',
            '{"testingTesting":123}',
            'Hello Librekitty. I request your wisdom.',
            EXAMPLE_UUID
        );
    });
}));
