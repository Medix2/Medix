import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

const MuqablaSocketContext = createContext(null);

export const useMuqablaSocket = () => useContext(MuqablaSocketContext);

export const MuqablaSocketProvider = ({ children }) => {
    const [auth] = useContext(AuthContext);
    const [socket, setSocket] = useState(null);
    const [onlineStudents, setOnlineStudents] = useState([]);
    const [openBattles, setOpenBattles] = useState([]);
    const [pendingInvite, setPendingInvite] = useState(null);
    const socketRef = useRef(null);

    useEffect(() => {
        if (!auth?.user?._id) return;

        const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
        const s = io(API_URL, {
            withCredentials: true,
            transports: ['websocket', 'polling'],
        });

        s.on('connect', () => {
            s.emit('go-online', {
                userId: auth.user._id,
                name: auth.user.name,
                photo: auth.user.photo || null,
            });
            s.emit('get-online-students');
            s.emit('get-open-battles');
        });

        s.on('online-list', (list) => setOnlineStudents(list));
        s.on('open-battles', (list) => setOpenBattles(list));

        s.on('battle-invite', (invite) => {
            setPendingInvite(invite);
            // Auto-dismiss after 30s
            setTimeout(() => setPendingInvite(prev => prev?.battleId === invite.battleId ? null : prev), 30000);
        });

        socketRef.current = s;
        setSocket(s);

        return () => {
            s.disconnect();
            socketRef.current = null;
        };
    }, [auth?.user?._id]);

    const dismissInvite = () => setPendingInvite(null);

    return (
        <MuqablaSocketContext.Provider value={{
            socket,
            onlineStudents,
            openBattles,
            pendingInvite,
            dismissInvite,
        }}>
            {children}
        </MuqablaSocketContext.Provider>
    );
};
