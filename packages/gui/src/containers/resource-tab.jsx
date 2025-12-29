import bindAll from 'lodash.bindall';
import {defineMessages, injectIntl, intlShape} from 'react-intl';
import PropTypes from 'prop-types';
import React from 'react';
import VM from 'scratch-vm';

import {APP_NAME} from '../lib/brand.js';

import {connect} from 'react-redux';
import {setSpriteDirectories} from '../reducers/resources.js';

import ResourceEditor from '../components/lk-resource-editor/resource-editor.jsx';

const sliceLastChar = str => str.slice(0, str.length - 1);
const convertBufferToString = str => {
    if (!(str instanceof ArrayBuffer)) return '';
    try {
        return new TextDecoder().decode(str);
    } catch {
        return '';
    }
};

const alertMessages = defineMessages({
    corruptOrInvalidFile: {
        id: 'lk.resources.corruptOrInvalidFile',
        /* eslint-disable max-len */
        defaultMessage: '"{path}" does not seem to be plain text; or it may be corrupt. Non-text files are currently not supported by {APP_NAME}. Do you want to attempt to import anyway?',
        description: 'Message telling the user their file may be corrupt, or of binary type, which is not supported; it also asks the user if they want to import anyway. {PATH} is replaced with the file path when the program uses the message.'
        /* eslint-enable max-len */
    }
});

class ResourceTab extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleDirCreate',
            'handleDirDelete',
            'handleDirRename',

            'handleFileCreate',
            'handleFileDelete',
            'handleFileEdit',
            'handleFileRename'
        ]);

        this.vm = this.props.vm;
        this.editingTarget = this.vm.editingTarget;
    }

    handleDirCreate (grant, path) {
        const directories = this.props.directories;
        const spriteId = this.editingTarget.id;
        const spriteDirectories = [...directories[spriteId] ?? []];

        this.props.setSpriteDirectories(spriteId, [...spriteDirectories, sliceLastChar(path)]);
        grant();
    }

    handleDirDelete (grant, path) {
        const directories = this.props.directories;
        const spriteId = this.editingTarget.id;
        const spriteDirectories = [...directories[spriteId] ?? []];

        const resources = [...this.editingTarget.getResources()];
        for (let i = 0; i < resources.length; i++) {
            // lk: We cannot rely on the current index, as the indexing will change as we delete items, so we have to
            // recalculate it every time.
            const newIndex = this.editingTarget.getResourceIndexByName(resources[i].name);
            if (newIndex !== -1 && resources[i].name.startsWith(path)) this.vm.deleteResource(newIndex);
        }

        // Clean up the lingering subdirectories.
        this.props.setSpriteDirectories(spriteId,
            spriteDirectories.filter(directory => !(directory.startsWith(path) || directory === sliceLastChar(path)))
        );

        grant();
    }

    handleDirRename (grant, oldPath, newPath) {
        const directories = this.props.directories;
        const spriteId = this.editingTarget.id;
        const spriteDirectories = [...directories[spriteId] ?? []];

        const resources = this.editingTarget.getResources();
        resources.forEach((resource, i) => {
            const name = resource.name;
            if (name.startsWith(oldPath)) this.vm.renameResource(i, name.replace(oldPath, newPath));
        });

        const index = spriteDirectories.indexOf(sliceLastChar(oldPath));
        if (index === -1) return;
        spriteDirectories[index] = sliceLastChar(newPath);

        this.props.setSpriteDirectories(
            spriteId,
            spriteDirectories
                .map(directory => (directory.startsWith(oldPath) ? directory.replace(oldPath, newPath) : directory))
        );
        
        grant();
    }

    handleFileCreate (grant, path, content/* , bulk */) {
        const convertedString = content instanceof ArrayBuffer ? convertBufferToString(content) : null;
        if (convertedString && convertedString.includes('\uFFFD')) {
            // eslint-disable-next-line no-alert
            if (!confirm(this.props.intl.formatMessage(alertMessages.corruptOrInvalidFile, {APP_NAME, path}))) {
                return;
            }
        }
        this.vm.addResource({
            name: path,
            mime: 'text/plain',
            text: convertedString ?? ''
        });
        grant();
    }

    handleFileDelete (grant, path) {
        const resource = this.editingTarget.getResourceIndexByName(path);
        if (resource === -1) return false;

        this.vm.deleteResource(resource);
        grant();
    }

    handleFileEdit (doc, i) {
        this.vm.editResource(i, doc);
    }

    handleFileRename (grant, oldPath, newPath) {
        const resource = this.editingTarget.getResourceIndexByName(oldPath);
        if (resource === -1) return false;

        this.vm.renameResource(resource, newPath);
        grant();
    }

    render () {
        return (
            <ResourceEditor
                editingTarget={this.editingTarget}

                onDirCreate={this.handleDirCreate}
                onDirDelete={this.handleDirDelete}
                onDirMove={this.handleDirRename}
                onDirRename={this.handleDirRename} // We can just reuse the same function here.

                onFileCreate={this.handleFileCreate}
                onFileDelete={this.handleFileDelete}
                onFileEdit={this.handleFileEdit}
                onFileMove={this.handleFileRename} // We can just reuse the same function here.
                onFileRename={this.handleFileRename}

                resources={this.editingTarget.sprite.resources}
                directories={this.props.directories[this.editingTarget.id]}

                isRtl={this.props.isRtl}
            />
        );
    }
}

ResourceTab.propTypes = {
    intl: intlShape,

    directories: PropTypes.func,
    isRtl: PropTypes.bool,
    setSpriteDirectories: PropTypes.func,
    vm: PropTypes.instanceOf(VM)
};

const mapStateToProps = state => ({
    directories: state.scratchGui.resources.directories,
    isRtl: state.locales.isRtl
});

const mapDispatchToProps = dispatch => ({
    setSpriteDirectories: (sprite, directories) => dispatch(setSpriteDirectories(sprite, directories))
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(ResourceTab));
