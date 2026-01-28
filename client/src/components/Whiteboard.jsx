import React, { useRef, useEffect, useState } from 'react';
import io from 'socket.io-client';

const Whiteboard = () => {
    const canvasRef = useRef(null);
    const [socket, setSocket] = useState(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [tool, setTool] = useState('pen'); // 'pen' or 'eraser'

    // Ref to store context
    const ctxRef = useRef(null);

    useEffect(() => {
        // Connect to server
        const newSocket = io('http://localhost:3000');
        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []);

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (canvas && ctxRef.current) {
            ctxRef.current.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    useEffect(() => {
        if (!socket) return;

        // Listen for remote events
        socket.on('draw', ({ x, y, options }) => {
            if (ctxRef.current) {
                if (options) {
                    ctxRef.current.strokeStyle = options.strokeStyle;
                    ctxRef.current.lineWidth = options.lineWidth;
                }
                ctxRef.current.lineTo(x, y);
                ctxRef.current.stroke();
            }
        });

        socket.on('beginPath', ({ x, y, options }) => {
            if (ctxRef.current) {
                if (options) {
                    ctxRef.current.strokeStyle = options.strokeStyle;
                    ctxRef.current.lineWidth = options.lineWidth;
                }
                ctxRef.current.beginPath();
                ctxRef.current.moveTo(x, y);
            }
        });

        socket.on('endPath', () => {
            if (ctxRef.current) {
                ctxRef.current.beginPath();
            }
        });

        socket.on('clear', () => {
            clearCanvas();
        });

        return () => {
            socket.off('draw');
            socket.off('beginPath');
            socket.off('endPath');
            socket.off('clear');
        };
    }, [socket]);

    useEffect(() => {
        const canvas = canvasRef.current;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;

        const ctx = canvas.getContext('2d');
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 5;
        ctxRef.current = ctx;

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            ctx.lineCap = 'round';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 5;
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Update context based on tool
    useEffect(() => {
        if (ctxRef.current) {
            if (tool === 'eraser') {
                ctxRef.current.strokeStyle = '#ffffff'; // Assuming white background
                ctxRef.current.lineWidth = 20;
            } else {
                ctxRef.current.strokeStyle = '#000000';
                ctxRef.current.lineWidth = 5;
            }
        }
    }, [tool]);

    const startDrawing = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;
        if (ctxRef.current) {
            ctxRef.current.beginPath();
            ctxRef.current.moveTo(offsetX, offsetY);
            setIsDrawing(true);

            socket?.emit('beginPath', {
                x: offsetX,
                y: offsetY,
                options: {
                    strokeStyle: ctxRef.current.strokeStyle,
                    lineWidth: ctxRef.current.lineWidth
                }
            });
        }
    };

    const draw = ({ nativeEvent }) => {
        if (!isDrawing) return;
        const { offsetX, offsetY } = nativeEvent;

        if (ctxRef.current) {
            ctxRef.current.lineTo(offsetX, offsetY);
            ctxRef.current.stroke();

            socket?.emit('draw', {
                x: offsetX,
                y: offsetY,
                options: {
                    strokeStyle: ctxRef.current.strokeStyle,
                    lineWidth: ctxRef.current.lineWidth
                }
            });
        }
    };

    const stopDrawing = () => {
        if (ctxRef.current) {
            ctxRef.current.closePath();
            setIsDrawing(false);
            socket?.emit('endPath');
        }
    };

    const handleClear = () => {
        clearCanvas();
        socket?.emit('clear');
    };

    return (
        <div>
            <div style={{
                position: 'absolute',
                top: 60,
                left: 10,
                display: 'flex',
                gap: '10px',
                background: 'white',
                padding: '10px',
                borderRadius: '8px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                zIndex: 100
            }}>
                <button
                    onClick={() => setTool('pen')}
                    style={{
                        padding: '8px 12px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        background: tool === 'pen' ? '#e0e0e0' : 'white',
                        cursor: 'pointer'
                    }}
                >
                    Pen
                </button>
                <button
                    onClick={() => setTool('eraser')}
                    style={{
                        padding: '8px 12px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        background: tool === 'eraser' ? '#e0e0e0' : 'white',
                        cursor: 'pointer'
                    }}
                >
                    Eraser
                </button>
                <button
                    onClick={handleClear}
                    style={{
                        padding: '8px 12px',
                        borderRadius: '4px',
                        border: '1px solid #ccc',
                        background: '#ff4444',
                        color: 'white',
                        cursor: 'pointer'
                    }}
                >
                    Clear Canvas
                </button>
            </div>
            <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                style={{ border: '1px solid black', touchAction: 'none', background: 'white' }}
            />
        </div>
    );
};

export default Whiteboard;
