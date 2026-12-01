const {test} = require('node:test');
const assert = require('node:assert');
const {makePathResolver} = require('../../src/server/resolve-path');

const pathResolver = makePathResolver(() => '/cats/rule', () => '/dogs/drool');

test('path resolver smoke', () => {
    assert.strictEqual(pathResolver('/house/hooman'), '/house/hooman');
});

test('path resolver can resolve dots?', () => {
    assert.strictEqual(pathResolver('/house/hooman/.'), '/house/hooman');
    assert.strictEqual(pathResolver('/house/hooman/..'), '/house');

    assert.strictEqual(pathResolver('.'), '/dogs/drool');
    assert.strictEqual(pathResolver('..'), '/dogs');

    assert.strictEqual(pathResolver('./!'), '/dogs/drool/!');
    assert.strictEqual(pathResolver('../rule'), '/dogs/rule');
});

test('path resolver can resolve tilde?', () => {
    assert.strictEqual(pathResolver('~'), '/cats/rule');
    assert.strictEqual(pathResolver('~/!'), '/cats/rule/!');

    // Make sure things don't go awry.
    assert.notStrictEqual(pathResolver('/oop/~'), '/cats/rule');
    assert.notStrictEqual(pathResolver('/oop/~'), '/oop/cats/rule');

    assert.notStrictEqual(pathResolver('/oop/~/!'), '/cats/rule/!');
    assert.notStrictEqual(pathResolver('/oop/~/!'), '/oop/cats/rule/!');
});

test('path resolver throws on incorrect types', () => {
    assert.throws(
        () => makePathResolver('incorrect', () => 'correct'),
        'path resolver wrapper function should throw when homeDir is not a function'
    );
    assert.throws(
        () => makePathResolver(() => 'correct', 'incorrect'),
        'path resolver wrapper function should throw when workingDir is not a function'
    );

    assert.throws(
        () => pathResolver(-1),
        'path resolver should throw when location is not a string'
    );
});
