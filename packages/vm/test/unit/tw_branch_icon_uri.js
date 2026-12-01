const {test} = require('node:test');
const assert = require('node:assert');
const VirtualMachine = require('../../src/virtual-machine');
const BlockType = require('../../src/extension-support/block-type');

test('branchIconURI', () => {
    const vm = new VirtualMachine();

    // lk: account for default core extensions
    const defaultLength = vm.runtime.getBlocksJSON().length;

    vm.extensionManager._registerInternalExtension({
        getInfo: () => ({
            id: 'testextension',
            name: 'test',
            blocks: [
                {
                    blockType: BlockType.LOOP,
                    opcode: 'block1',
                    text: 'no custom icon'
                },
                {
                    blockType: BlockType.LOOP,
                    opcode: 'block2',
                    text: 'LOOP with custom icon',
                    branchIconURI: 'data:whatever1'
                },
                {
                    blockType: BlockType.CONDITIONAL,
                    opcode: 'block3',
                    text: 'CONDITIONAL with custom icon',
                    branchIconURI: 'data:whatever2'
                },
                {
                    blockType: BlockType.LOOP,
                    opcode: 'block4',
                    text: 'LOOP with no icon',
                    branchIconURI: ''
                }
            ]
        })
    });

    const blocks = vm.runtime.getBlocksJSON();
    assert.strictEqual(blocks[defaultLength].args2[0].src, 'media://repeat.svg', 'default custom icon');
    assert.strictEqual(blocks[defaultLength + 1].args2[0].src, 'data:whatever1', 'LOOP with custom icon');
    assert.strictEqual(blocks[defaultLength + 2].args2[0].src, 'data:whatever2', 'CONDITIONAL with custom icon');
    assert.deepEqual(blocks[defaultLength + 3].args2, null, 'LOOP with no icon');
});
