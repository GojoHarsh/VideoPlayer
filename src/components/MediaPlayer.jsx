import React, { useRef, useState, useEffect } from 'react';
import { BiPlay, BiPause, BiVolumeFull, BiVolumeMute } from 'react-icons/bi';
import { MdFullscreen, MdForward10, MdReplay10 } from 'react-icons/md';
import './MediaPlayer.css';

function MediaPlayer({ videoApiUrl, audioApiUrl }) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Load video with MSE for progressive streaming
  useEffect(() => {
    if (!videoRef.current || !videoApiUrl) return;

    const video = videoRef.current;
    
    // Check if browser supports MSE
    if ('MediaSource' in window && MediaSource.isTypeSupported('video/mp4; codecs="avc1.42E01E"')) {
      const mediaSource = new MediaSource();
      video.src = URL.createObjectURL(mediaSource);
      
      mediaSource.addEventListener('sourceopen', () => {
        const sourceBuffer = mediaSource.addSourceBuffer('video/mp4; codecs="avc1.42E01E"');
        
        // Fetch and append video chunks progressively
        fetchVideoChunks(videoApiUrl, sourceBuffer, mediaSource);
      });
    } else {
      // Fallback for browsers without MSE support
      video.src = videoApiUrl;
      video.load();
    }
    
    video.addEventListener('loadeddata', () => {
      setIsLoading(false);
    });

    return () => {
      video.removeEventListener('loadeddata', () => {});
    };
  }, [videoApiUrl]);

  // Load audio from separate API
  useEffect(() => {
    if (!audioRef.current || !audioApiUrl) return;
    const audio = audioRef.current;
    audio.src = audioApiUrl;
    audio.load();
  }, [audioApiUrl]);

  // Track time updates
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    const updateTime = () => {
      setCurrentTime(video.currentTime);
      setDuration(video.duration || 0);
    };
    
    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateTime);
    
    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateTime);
    };
  }, []);

  // Continuous sync between audio and video
  useEffect(() => {
    if (isMuted || !isPlaying) return;
    
    const syncInterval = setInterval(() => {
      const video = videoRef.current;
      const audio = audioRef.current;
      if (!video || !audio) return;
      
      const drift = Math.abs(video.currentTime - audio.currentTime);
      
      // If drift exceeds 200ms, resync
      if (drift > 0.2) {
        audio.currentTime = video.currentTime;
      }
    }, 1000);
    
    return () => clearInterval(syncInterval);
  }, [isMuted, isPlaying]);

    // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyPress = (event) => {
      // Prevent shortcuts if user is typing in an input field
      if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
      }

      switch (event.key.toLowerCase()) {
        case ' ': // Spacebar - Play/Pause
          event.preventDefault();
          handlePlayPause();
          break;

        case 'f': // F key - Fullscreen
          event.preventDefault();
          handleFullscreen();
          break;
             case 'arrowright': // Right Arrow - Forward 10s
          event.preventDefault();
          handleForward();
          break;

        case 'arrowleft': // Left Arrow - Backward 10s
          event.preventDefault();
          handleBackward();
          break;

        case 'escape': // Escape - Exit fullscreen
          if (document.fullscreenElement) {
            document.exitFullscreen();
          }
          break;

        default:
          break;
      }
    };
    // Add event listener
    document.addEventListener('keydown', handleKeyPress);

    // Cleanup on unmount
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [isPlaying, isMuted]);



  // Play/Pause handler
  const handlePlayPause = () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    
    if (!video || !audio) return;
    
    if (isPlaying) {
      video.pause();
      if (!isMuted) audio.pause();
      setIsPlaying(false);
    } else {
      video.play();
      if (!isMuted) audio.play();
      setIsPlaying(true);
    }
  };

  // Mute/Unmute handler with sync
  const handleMuteToggle = () => {
    const video = videoRef.current;
    const audio = audioRef.current;
    
    if (!video || !audio) return;
    
    if (isMuted) {
      // When unmuting, sync audio to video's current position
      audio.currentTime = video.currentTime;
      if (isPlaying) audio.play();
      setIsMuted(false);
    } else {
      audio.pause();
      setIsMuted(true);
    }
  };

  // Volume control
  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  // Skip time (forward/backward)
  const skipTime = (seconds) => {
    const video = videoRef.current;
    const audio = audioRef.current;
    
    if (!video || !audio) return;
    
    const newTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
    video.currentTime = newTime;
    if (!isMuted) audio.currentTime = newTime;
  };

  const handleForward = () => skipTime(10);
  const handleBackward = () => skipTime(-10);

  // Fullscreen handler
  const handleFullscreen = () => {
    const container = containerRef.current;
    
    if (!document.fullscreenElement) {
      container.requestFullscreen().catch(err => {
        console.log('Fullscreen error:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  // Track time updates (around line 56)
useEffect(() => {
  const video = videoRef.current;
  if (!video) return;
  
  const updateTime = () => {
    setCurrentTime(video.currentTime || 0);
    // Only set valid, finite durations
    const dur = video.duration;
    if (dur && isFinite(dur) && !isNaN(dur)) {
      setDuration(dur);
    }
  };
  
  video.addEventListener('timeupdate', updateTime);
  video.addEventListener('loadedmetadata', updateTime);
  video.addEventListener('durationchange', updateTime); // Add this event too
  
  return () => {
    video.removeEventListener('timeupdate', updateTime);
    video.removeEventListener('loadedmetadata', updateTime);
    video.removeEventListener('durationchange', updateTime);
  };
}, []);

// ... later in the code ...

// Format time display (around line 213)
const formatTime = (seconds) => {
  // Handle invalid values (NaN, Infinity, undefined, null)
  if (!seconds || !isFinite(seconds) || isNaN(seconds) || seconds < 0) {
    return '0:00';
  }
  
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};


  return (
    <div ref={containerRef} className="player-container">
      <video 
        ref={videoRef} 
        muted 
        className="video-element"
        onClick={handlePlayPause}
      />
      <audio ref={audioRef} />
      
      {isLoading && <div className="loading">Loading video...</div>}
      
      <div className="controls">
        <button onClick={handlePlayPause} className="control-btn">
          {isPlaying ? <BiPause size={28} /> : <BiPlay size={28} />}
        </button>
        
        <button onClick={handleBackward} className="control-btn">
          <MdReplay10 size={28} />
        </button>
        
        <button onClick={handleForward} className="control-btn">
          <MdForward10 size={28} />
        </button>
        
        <button onClick={handleMuteToggle} className="control-btn">
          {isMuted ? <BiVolumeMute size={28} /> : <BiVolumeFull size={28} />}
        </button>
        
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={volume}
          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
          className="volume-slider"
          disabled={isMuted}
        />
        
        <span className="time-display">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        
        <button onClick={handleFullscreen} className="control-btn">
          <MdFullscreen size={28} />
        </button>
      </div>
    </div>
  );
}

// Helper function to fetch video chunks progressively (outside component)
async function fetchVideoChunks(url, sourceBuffer, mediaSource) {
  try {
    const response = await fetch(url);
    const reader = response.body.getReader();
    
    while (true) {
      const { done, value } = await reader.read();
      
      if (done) {
        if (mediaSource.readyState === 'open') {
          mediaSource.endOfStream();
        }
        break;
      }
      
      // Wait for the sourceBuffer to be ready before appending
      await new Promise(resolve => {
        if (sourceBuffer.updating) {
          sourceBuffer.addEventListener('updateend', resolve, { once: true });
        } else {
          resolve();
        }
      });
      
      // Append the video chunk
      if (mediaSource.readyState === 'open') {
        sourceBuffer.appendBuffer(value);
      }
    }
  } catch (error) {
    console.error('Error fetching video chunks:', error);
  }
}

export default MediaPlayer;
