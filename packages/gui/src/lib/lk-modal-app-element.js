export const storedElements = {
    appElement: null,
    modalContainer: null
};

export const setAppElement = appElement => {
    if (storedElements.modalContainer !== null) throw new Error('setAppElement should only be ran once.');
    if (!(appElement instanceof HTMLElement)) {
        throw new TypeError('Provided app element wasn\'t a valid HTML element.');
    }
    storedElements.appElement = appElement;

    const modalContainer = document.createElement('div');
    modalContainer.id = 'lk-modal-container';
    storedElements.modalContainer = modalContainer;
};
