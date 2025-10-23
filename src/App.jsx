import React from 'react';
import MediaPlayer from './components/MediaPlayer';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="app-header">
        <h1>Media Player</h1>
      
      </header>
      
      <main className="app-main">
        <MediaPlayer 
          videoApiUrl="https://storage.googleapis.com/tutedude694/Courses/React%20Native/What%20is%20React%20Native/video-480p-mux0000000000.m4s"
          audioApiUrl="https://storage.googleapis.com/tutedude694/Courses/React%20Native/What%20is%20React%20Native/audio-mux0000000000.m4s"
        />
        <div className="instructions">
          <h3>How to Use:</h3>
          <ul>
            <li>🎬 Video starts playing <strong>muted</strong> automatically</li>
            <li>🔊 Click unmute to sync and play audio from the same timestamp</li>
            <li>⏯️ Use play/pause to control both media together</li>
            <li>⏩ Skip forward/backward 10 seconds</li>
            <li>🔊 Adjust volume when audio is unmuted</li>
            <li>⛶ Fullscreen mode available</li>
          </ul>
        </div>
      </main>
      
     
    </div>
  );
}

export default App;
