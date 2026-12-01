import React from 'react';
import {storedElements} from './lk-modal-app-element.js';

export const LKModalPortalContext = React.createContext(null);

/**
 * lk: Higher Order Component to provide a React portal to store modals, passed down using PortalContext.
 * @param {React.Component} WrappedComponent: The component to wrap.
 * @returns {React.Component} A portal component which is wrapped around the base component.
 */
const LKModalPortalHOC = WrappedComponent => (
    function LKModalPortalComponent (componentProps) {
        const appElement = storedElements.appElement;
        const modalContainer = storedElements.modalContainer;

        const [shouldPassContainer, setPassContainer] = React.useState(false);

        React.useEffect(() => {
            if (appElement === null) throw new Error('No modal container was found. Did you call setAppElement?');
            appElement.appendChild(modalContainer);

            setPassContainer(true);
        }, []);

        return (
            <LKModalPortalContext.Provider value={shouldPassContainer ? modalContainer : null}>
                <WrappedComponent {...componentProps} />
            </LKModalPortalContext.Provider>
        );
    }
);

export default LKModalPortalHOC;
