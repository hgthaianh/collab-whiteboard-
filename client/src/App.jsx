import React from 'react';
import Whiteboard from './components/Whiteboard';
import './App.css';

function App() {
  return (
    <div className="App">
      <h1 style={{ position: 'absolute', top: 10, left: 10, margin: 0, pointerEvents: 'none', userSelect: 'none' }}>Collab Whiteboard</h1>
      <Whiteboard />
    </div>
  );
}

export default App;
