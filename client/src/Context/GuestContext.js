import React, { createContext, useState, useContext } from 'react';

const GuestContext = createContext();

export const GuestProvider = ({ children }) => {
    const [isGuest, setIsGuest] = useState(() => {
        return localStorage.getItem('guestMode') === 'true';
    });

    const enterGuestMode = () => {
        setIsGuest(true);
        localStorage.setItem('guestMode', 'true');
    };

    const exitGuestMode = () => {
        setIsGuest(false);
        localStorage.removeItem('guestMode');
    };

    return (
        <GuestContext.Provider value={{
            isGuest,
            enterGuestMode,
            exitGuestMode,
        }}>
            {children}
        </GuestContext.Provider>
    );
};

export const useGuest = () => useContext(GuestContext);
export default GuestContext;
