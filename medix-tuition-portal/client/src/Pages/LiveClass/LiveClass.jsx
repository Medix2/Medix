import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Input, Typography, Tag, message, Spin, Badge, Tooltip } from "antd";
import {
    AudioMutedOutlined, AudioOutlined, VideoCameraOutlined, StopOutlined,
    DesktopOutlined, SendOutlined, PhoneOutlined, MessageOutlined,
    EditOutlined, ClearOutlined, TeamOutlined, FullscreenOutlined,
} from "@ant-design/icons";
import { AuthContext } from "../../Context/AuthContext";
import axios from "axios";
import { io } from "socket.io-client";
import Peer from "peerjs";

const { Title, Text } = Typography;

const SOCKET_URL = "http://localhost:8081";

const LiveClass = () => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [auth] = useContext(AuthContext);

    // Class info
    const [classInfo, setClassInfo] = useState(null);
    const [classLoading, setClassLoading] = useState(true);
    const [isTeacher, setIsTeacher] = useState(false);

    // Media
    const [localStream, setLocalStream] = useState(null);
    const [peers, setPeers] = useState({});
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [isScreenSharing, setIsScreenSharing] = useState(false);

    // Chat
    const [chatMessages, setChatMessages] = useState([]);
    const [chatInput, setChatInput] = useState("");
    const [showChat, setShowChat] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);

    // Whiteboard
    const [showWhiteboard, setShowWhiteboard] = useState(false);
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawColor, setDrawColor] = useState("#ffffff");

    // Participants
    const [participants, setParticipants] = useState([]);

    // Refs
    const socketRef = useRef(null);
    const peerRef = useRef(null);
    const localVideoRef = useRef(null);
    const peersRef = useRef({});
    const callsRef = useRef({});  // Track active PeerJS calls for track replacement
    const localStreamRef = useRef(null); // Avoid stale closures
    const chatEndRef = useRef(null);
    const canvasRef = useRef(null);
    const lastPos = useRef(null);
    const screenStreamRef = useRef(null);

    // Fetch class info
    useEffect(() => {
        const fetchClass = async () => {
            try {
                const { data } = await axios.get(`/api/v1/live-class/room/${roomId}`);
                if (data.success) {
                    setClassInfo(data.liveClass);
                    setIsTeacher(data.liveClass.teacher?._id === auth?.user?._id);
                    setChatMessages(data.liveClass.chatHistory || []);
                } else {
                    message.error("Class not found");
                    navigate(-1);
                }
            } catch (err) {
                message.error(err.response?.data?.message || "Failed to join class");
                navigate(-1);
            } finally { setClassLoading(false); }
        };
        fetchClass();
    }, [roomId]);

    // Initialize WebRTC + Socket when class info is loaded
    useEffect(() => {
        if (!classInfo || classLoading) return;

        let stream;
        const initMedia = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setLocalStream(stream);
                localStreamRef.current = stream;
            } catch (err) {
                console.error("Media error:", err);
                message.warning("Could not access camera/mic. Joining without media.");
                stream = null;
            }

            // Socket connection
            const socket = io(SOCKET_URL, { withCredentials: true });
            socketRef.current = socket;

            // PeerJS
            const peer = new Peer(undefined, {
                host: "0.peerjs.com",
                secure: true,
                port: 443,
            });
            peerRef.current = peer;

            peer.on("open", (peerId) => {
                console.log("PeerJS ID:", peerId);
                socket.emit("join-room", {
                    roomId,
                    userId: auth?.user?._id,
                    userName: auth?.user?.name,
                    userRole: isTeacher ? "teacher" : "student",
                    peerId,
                });
            });

            // Receive calls from others
            peer.on("call", (call) => {
                if (stream) call.answer(stream);
                else call.answer();

                call.on("stream", (remoteStream) => {
                    addPeerStream(call.peer, remoteStream, call.metadata?.userName || "Participant");
                });
                call.on("close", () => removePeerStream(call.peer));
                callsRef.current[call.peer] = call; // Track the call
            });

            // When new user joins, call them
            socket.on("user-joined", ({ peerId: remotePeerId, userName, userRole }) => {
                console.log(`${userName} joined`);
                setParticipants(prev => [...prev.filter(p => p.peerId !== remotePeerId), { peerId: remotePeerId, userName, userRole }]);

                const currentStream = localStreamRef.current;
                if (currentStream && peer) {
                    const call = peer.call(remotePeerId, currentStream, { metadata: { userName: auth?.user?.name } });
                    if (call) {
                        call.on("stream", (remoteStream) => {
                            addPeerStream(remotePeerId, remoteStream, userName);
                        });
                        call.on("close", () => removePeerStream(remotePeerId));
                        callsRef.current[remotePeerId] = call; // Track the call
                    }
                }
            });

            // User left
            socket.on("user-left", ({ peerId: leftPeerId, userName }) => {
                removePeerStream(leftPeerId);
                setParticipants(prev => prev.filter(p => p.peerId !== leftPeerId));
                message.info(`${userName || "A participant"} left the class`);
            });

            // Chat
            socket.on("chat-message", (msg) => {
                setChatMessages(prev => [...prev, msg]);
                if (!showChat) setUnreadCount(prev => prev + 1);
            });

            // Whiteboard
            socket.on("whiteboard-draw", (drawData) => {
                drawOnCanvas(drawData);
            });
            socket.on("whiteboard-clear", () => {
                const ctx = canvasRef.current?.getContext("2d");
                if (ctx) {
                    ctx.fillStyle = "#1e1e2e";
                    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                }
            });

            // Class ended
            socket.on("class-ended", () => {
                message.info("The class has ended.");
                navigate(-1);
            });
        };

        initMedia();

        return () => {
            stream?.getTracks().forEach(t => t.stop());
            screenStreamRef.current?.getTracks().forEach(t => t.stop());
            socketRef.current?.disconnect();
            peerRef.current?.destroy();
            Object.values(peersRef.current).forEach(p => p.stream?.getTracks().forEach(t => t.stop()));
        };
    }, [classInfo, classLoading]);

    // ──── Local video ref watcher ────
    useEffect(() => {
        if (localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream;
        }
    }, [localStream]);

    // Auto-scroll chat
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatMessages]);

    const addPeerStream = (peerId, stream, name) => {
        peersRef.current[peerId] = { stream, name };
        setPeers({ ...peersRef.current });
    };

    const removePeerStream = (peerId) => {
        if (peersRef.current[peerId]) {
            peersRef.current[peerId].stream?.getTracks().forEach(t => t.stop());
            delete peersRef.current[peerId];
            setPeers({ ...peersRef.current });
        }
    };

    // Controls
    const toggleMute = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(t => { t.enabled = !t.enabled; });
            setIsMuted(!isMuted);
        }
    };

    const toggleCamera = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(t => { t.enabled = !t.enabled; });
            setIsCameraOff(!isCameraOff);
        }
    };

    const toggleScreenShare = async () => {
        if (isScreenSharing) {
            // Stop screen sharing — revert to camera track
            screenStreamRef.current?.getTracks().forEach(t => t.stop());
            screenStreamRef.current = null;
            setIsScreenSharing(false);
            socketRef.current?.emit("screen-share-stopped", { roomId });

            // Replace screen track back with camera track in all peer connections
            const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
            if (cameraTrack) {
                replaceTrackInAllPeers(cameraTrack);
                // Update local video to show camera again
                if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
            }
        } else {
            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
                screenStreamRef.current = screenStream;
                setIsScreenSharing(true);
                socketRef.current?.emit("screen-share-started", { roomId, peerId: peerRef.current?.id });

                const screenTrack = screenStream.getVideoTracks()[0];

                // Replace camera track with screen track in all peer connections
                replaceTrackInAllPeers(screenTrack);

                // Show screen share in local video preview
                if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;

                screenTrack.onended = () => {
                    // User stopped sharing via browser's native stop button
                    screenStreamRef.current = null;
                    setIsScreenSharing(false);
                    socketRef.current?.emit("screen-share-stopped", { roomId });
                    const camTrack = localStreamRef.current?.getVideoTracks()[0];
                    if (camTrack) {
                        replaceTrackInAllPeers(camTrack);
                        if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
                    }
                };
            } catch (err) {
                console.error("Screen share error:", err);
            }
        }
    };

    // Helper: replace video track in all active peer connections
    const replaceTrackInAllPeers = (newTrack) => {
        Object.values(callsRef.current).forEach((call) => {
            try {
                const pc = call.peerConnection;
                if (!pc) return;
                const sender = pc.getSenders().find(s => s.track?.kind === "video");
                if (sender) sender.replaceTrack(newTrack);
            } catch (err) {
                console.error("Track replace error:", err);
            }
        });
    };

    const sendChat = () => {
        if (!chatInput.trim()) return;
        socketRef.current?.emit("chat-message", {
            roomId,
            message: chatInput,
            senderName: auth?.user?.name,
            senderId: auth?.user?._id,
        });
        setChatInput("");
    };

    const endClass = async () => {
        try {
            await axios.put(`/api/v1/live-class/${roomId}/end`);
            socketRef.current?.emit("end-class", { roomId });
            message.success("Class ended");
            navigate(-1);
        } catch (err) { message.error("Failed to end class"); }
    };

    const leaveClass = () => {
        localStream?.getTracks().forEach(t => t.stop());
        socketRef.current?.disconnect();
        peerRef.current?.destroy();
        navigate(-1);
    };

    // Whiteboard
    const initCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#1e1e2e";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }, []);

    useEffect(() => {
        if (showWhiteboard) setTimeout(initCanvas, 100);
    }, [showWhiteboard, initCanvas]);

    const drawOnCanvas = (data) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        ctx.strokeStyle = data.color || "#ffffff";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(data.x1, data.y1);
        ctx.lineTo(data.x2, data.y2);
        ctx.stroke();
    };

    const handleCanvasMouseDown = (e) => {
        setIsDrawing(true);
        const rect = canvasRef.current.getBoundingClientRect();
        lastPos.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleCanvasMouseMove = (e) => {
        if (!isDrawing || !lastPos.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const drawData = { x1: lastPos.current.x, y1: lastPos.current.y, x2: x, y2: y, color: drawColor };

        drawOnCanvas(drawData);
        socketRef.current?.emit("whiteboard-draw", { roomId, drawData });
        lastPos.current = { x, y };
    };

    const handleCanvasMouseUp = () => {
        setIsDrawing(false);
        lastPos.current = null;
    };

    const clearWhiteboard = () => {
        const ctx = canvasRef.current?.getContext("2d");
        if (ctx) {
            ctx.fillStyle = "#1e1e2e";
            ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            socketRef.current?.emit("whiteboard-clear", { roomId });
        }
    };

    if (classLoading) return <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", background: "#0f0f23" }}><Spin size="large" /></div>;

    const peerEntries = Object.entries(peers);

    return (
        <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "#0f0f23", color: "#fff", overflow: "hidden" }}>
            {/* Top Bar */}
            <div style={{
                height: "56px", background: "rgba(15,15,35,0.95)", borderBottom: "1px solid rgba(255,255,255,0.08)",
                display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 20px",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <Tag color="red" style={{ margin: 0, fontWeight: 700, fontSize: "12px" }}>● LIVE</Tag>
                    <Text style={{ color: "#fff", fontWeight: 600, fontSize: "16px" }}>{classInfo?.title || classInfo?.subject}</Text>
                    <Tag color="purple" style={{ margin: 0 }}>{classInfo?.subject}</Tag>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <Badge count={peerEntries.length + 1} style={{ backgroundColor: "#4f46e5" }}>
                        <TeamOutlined style={{ color: "#fff", fontSize: "18px" }} />
                    </Badge>
                    <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px" }}>{peerEntries.length + 1} in class</Text>
                </div>
            </div>

            {/* Main Area */}
            <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>
                {/* Video / Whiteboard Area */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", position: "relative", minHeight: 0, overflow: "hidden" }}>

                    {showWhiteboard ? (
                        /* Whiteboard */
                        <div style={{ flex: 1, position: "relative", minHeight: 0, overflow: "hidden" }}>
                            <canvas
                                ref={canvasRef}
                                onMouseDown={handleCanvasMouseDown}
                                onMouseMove={handleCanvasMouseMove}
                                onMouseUp={handleCanvasMouseUp}
                                onMouseLeave={handleCanvasMouseUp}
                                style={{ width: "100%", height: "100%", cursor: "crosshair" }}
                            />
                            <div style={{
                                position: "absolute", top: "12px", right: "12px", display: "flex", gap: "8px",
                                background: "rgba(0,0,0,0.6)", padding: "8px 12px", borderRadius: "8px",
                            }}>
                                {["#ffffff", "#ef4444", "#22c55e", "#3b82f6", "#f59e0b", "#a855f7"].map(c => (
                                    <div key={c} onClick={() => setDrawColor(c)} style={{
                                        width: "24px", height: "24px", borderRadius: "50%", background: c, cursor: "pointer",
                                        border: drawColor === c ? "3px solid #fff" : "2px solid rgba(255,255,255,0.3)",
                                    }} />
                                ))}
                                <Button size="small" icon={<ClearOutlined />} onClick={clearWhiteboard}
                                    style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "#fff" }}>
                                    Clear
                                </Button>
                            </div>
                        </div>
                    ) : (
                        /* Video Grid */
                        <div style={{
                            flex: 1, display: "grid", gap: "8px", padding: "12px",
                            minHeight: 0, overflow: "hidden",
                            gridTemplateColumns: peerEntries.length === 0 ? "1fr" :
                                peerEntries.length <= 1 ? "1fr 1fr" :
                                    peerEntries.length <= 3 ? "1fr 1fr" : "1fr 1fr 1fr",
                            gridAutoRows: "1fr",
                        }}>
                            {/* Local Video */}
                            <div style={{
                                background: "#1a1a2e", borderRadius: "12px", position: "relative", overflow: "hidden",
                                border: "2px solid rgba(79,70,229,0.5)",
                            }}>
                                <video ref={localVideoRef} autoPlay muted playsInline
                                    style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} />
                                <div style={{
                                    position: "absolute", bottom: "8px", left: "8px",
                                    background: "rgba(0,0,0,0.7)", padding: "4px 10px", borderRadius: "6px",
                                    display: "flex", alignItems: "center", gap: "6px",
                                }}>
                                    <Tag color="blue" style={{ margin: 0, fontSize: "11px" }}>You</Tag>
                                    <Text style={{ color: "#fff", fontSize: "12px" }}>{auth?.user?.name}</Text>
                                    {isMuted && <AudioMutedOutlined style={{ color: "#ef4444", fontSize: "12px" }} />}
                                </div>
                            </div>

                            {/* Remote Videos */}
                            {peerEntries.map(([peerId, peerData]) => (
                                <div key={peerId} style={{
                                    background: "#1a1a2e", borderRadius: "12px", position: "relative", overflow: "hidden",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                }}>
                                    <PeerVideo stream={peerData.stream} />
                                    <div style={{
                                        position: "absolute", bottom: "8px", left: "8px",
                                        background: "rgba(0,0,0,0.7)", padding: "4px 10px", borderRadius: "6px",
                                    }}>
                                        <Text style={{ color: "#fff", fontSize: "12px" }}>{peerData.name}</Text>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Control Bar */}
                    <div style={{
                        height: "72px", background: "rgba(15,15,35,0.95)", borderTop: "1px solid rgba(255,255,255,0.08)",
                        display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
                    }}>
                        <Tooltip title={isMuted ? "Unmute" : "Mute"}>
                            <Button shape="circle" size="large"
                                icon={isMuted ? <AudioMutedOutlined /> : <AudioOutlined />}
                                onClick={toggleMute}
                                style={{
                                    background: isMuted ? "#ef4444" : "rgba(255,255,255,0.1)",
                                    border: "none", color: "#fff", width: "50px", height: "50px",
                                }} />
                        </Tooltip>

                        <Tooltip title={isCameraOff ? "Turn On Camera" : "Turn Off Camera"}>
                            <Button shape="circle" size="large"
                                icon={isCameraOff ? <StopOutlined /> : <VideoCameraOutlined />}
                                onClick={toggleCamera}
                                style={{
                                    background: isCameraOff ? "#ef4444" : "rgba(255,255,255,0.1)",
                                    border: "none", color: "#fff", width: "50px", height: "50px",
                                }} />
                        </Tooltip>

                        <Tooltip title="Screen Share">
                            <Button shape="circle" size="large" icon={<DesktopOutlined />}
                                onClick={toggleScreenShare}
                                style={{
                                    background: isScreenSharing ? "#10b981" : "rgba(255,255,255,0.1)",
                                    border: "none", color: "#fff", width: "50px", height: "50px",
                                }} />
                        </Tooltip>

                        <Tooltip title={showWhiteboard ? "Video" : "Whiteboard"}>
                            <Button shape="circle" size="large" icon={<EditOutlined />}
                                onClick={() => setShowWhiteboard(!showWhiteboard)}
                                style={{
                                    background: showWhiteboard ? "#8b5cf6" : "rgba(255,255,255,0.1)",
                                    border: "none", color: "#fff", width: "50px", height: "50px",
                                }} />
                        </Tooltip>

                        <Tooltip title="Chat">
                            <Badge count={unreadCount} size="small">
                                <Button shape="circle" size="large" icon={<MessageOutlined />}
                                    onClick={() => { setShowChat(!showChat); setUnreadCount(0); }}
                                    style={{
                                        background: showChat ? "#3b82f6" : "rgba(255,255,255,0.1)",
                                        border: "none", color: "#fff", width: "50px", height: "50px",
                                    }} />
                            </Badge>
                        </Tooltip>

                        <div style={{ width: "1px", height: "32px", background: "rgba(255,255,255,0.2)", margin: "0 8px" }} />

                        {isTeacher ? (
                            <Tooltip title="End Class">
                                <Button shape="circle" size="large" icon={<PhoneOutlined style={{ transform: "rotate(135deg)" }} />}
                                    onClick={endClass}
                                    style={{ background: "#ef4444", border: "none", color: "#fff", width: "50px", height: "50px" }} />
                            </Tooltip>
                        ) : (
                            <Tooltip title="Leave Class">
                                <Button shape="circle" size="large" icon={<PhoneOutlined style={{ transform: "rotate(135deg)" }} />}
                                    onClick={leaveClass}
                                    style={{ background: "#ef4444", border: "none", color: "#fff", width: "50px", height: "50px" }} />
                            </Tooltip>
                        )}
                    </div>
                </div>

                {/* Chat Sidebar */}
                {showChat && (
                    <div style={{
                        width: "320px", background: "#12122a", borderLeft: "1px solid rgba(255,255,255,0.08)",
                        display: "flex", flexDirection: "column",
                    }}>
                        <div style={{ padding: "16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                            <Text style={{ color: "#fff", fontWeight: 600, fontSize: "14px" }}>💬 Class Chat</Text>
                        </div>

                        {/* Messages */}
                        <div style={{ flex: 1, overflow: "auto", padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                            {chatMessages.map((msg, i) => {
                                const isMe = msg.sender === auth?.user?._id || msg.senderId === auth?.user?._id;
                                return (
                                    <div key={i} style={{
                                        alignSelf: isMe ? "flex-end" : "flex-start",
                                        maxWidth: "85%",
                                    }}>
                                        {!isMe && (
                                            <Text style={{ color: "#8b5cf6", fontSize: "11px", fontWeight: 600, display: "block", marginBottom: "2px" }}>
                                                {msg.senderName}
                                            </Text>
                                        )}
                                        <div style={{
                                            background: isMe ? "#4f46e5" : "rgba(255,255,255,0.08)",
                                            padding: "8px 12px", borderRadius: "12px",
                                            borderBottomRightRadius: isMe ? "4px" : "12px",
                                            borderBottomLeftRadius: isMe ? "12px" : "4px",
                                        }}>
                                            <Text style={{ color: "#fff", fontSize: "13px" }}>{msg.message}</Text>
                                        </div>
                                        <Text style={{ color: "rgba(255,255,255,0.3)", fontSize: "10px", display: "block", marginTop: "2px", textAlign: isMe ? "right" : "left" }}>
                                            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                                        </Text>
                                    </div>
                                );
                            })}
                            <div ref={chatEndRef} />
                        </div>

                        {/* Chat Input */}
                        <div style={{ padding: "12px", borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", gap: "8px" }}>
                            <Input
                                placeholder="Type a message..."
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onPressEnter={sendChat}
                                style={{
                                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                                    color: "#fff", borderRadius: "8px",
                                }}
                            />
                            <Button icon={<SendOutlined />} onClick={sendChat}
                                style={{ background: "#4f46e5", border: "none", color: "#fff", borderRadius: "8px" }} />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Separate component for remote video to handle ref properly
const PeerVideo = ({ stream }) => {
    const videoRef = useRef(null);
    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);
    return <video ref={videoRef} autoPlay playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />;
};

export default LiveClass;
