import { useCallback, useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player";
import { Slider } from "../ui/slider";
import { Button } from "../ui/button";
import {
    Maximize,
    Minimize,
    Pause,
    Play,
    RotateCcw,
    RotateCw,
    Volume2,
    VolumeX,
} from "lucide-react";

function VideoPlayer({ width = "100%", height = "100%", url, onProgressUpdate, progressData }) {
    const [playing, setPlaying] = useState(false);
    const [volume, setVolume] = useState(0.5);
    const [muted, setMuted] = useState(false);
    const [played, setPlayed] = useState(0); // fraction
    const [seeking, setSeeking] = useState(false);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [showControls, setShowControls] = useState(true);

    const playerRef = useRef(null);
    const playerContainerRef = useRef(null);
    const controlsTimeoutRef = useRef(null);

    // Safe play/pause
    const handlePlayAndPause = () => {
        const newPlaying = !playing;
        setPlaying(newPlaying);

        const internalPlayer = playerRef.current?.getInternalPlayer?.();
        if (newPlaying) {
            internalPlayer?.play?.().catch((err) => {
                if (err.name !== "AbortError") console.error("Play error:", err);
            });
        } else {
            internalPlayer?.pause?.();
        }
    };

    const handleProgress = (state) => {
        if (!seeking) setPlayed(state.played);
    };

    const handleRewind = () => {
        const internalPlayer = playerRef.current?.getInternalPlayer?.();
        const currentTime = playerRef.current?.getCurrentTime?.() || 0;
        internalPlayer?.seekTo?.(currentTime - 5, "seconds");
    };

    const handleForward = () => {
        const internalPlayer = playerRef.current?.getInternalPlayer?.();
        const currentTime = playerRef.current?.getCurrentTime?.() || 0;
        internalPlayer?.seekTo?.(currentTime + 5, "seconds");
    };

    const handleToggleMute = () => setMuted(!muted);

    const handleSeekChange = (newValue) => {
        setPlayed(newValue[0]);
        setSeeking(true);
    };

    const handleSeekMouseUp = () => {
        setSeeking(false);
        const internalPlayer = playerRef.current?.getInternalPlayer?.();
        internalPlayer?.seekTo?.(played, "fraction");
    };

    const handleVolumeChange = (newValue) => setVolume(newValue[0]);

    const pad = (string) => ("0" + string).slice(-2);

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return "0:00";
        const date = new Date(seconds * 1000);
        const hh = date.getUTCHours();
        const mm = date.getUTCMinutes();
        const ss = pad(date.getUTCSeconds());
        return hh ? `${hh}:${pad(mm)}:${ss}` : `${mm}:${ss}`;
    };

    const handleFullScreen = useCallback(() => {
        if (!isFullScreen) {
            playerContainerRef.current?.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    }, [isFullScreen]);

    const handleMouseMove = () => {
        setShowControls(true);
        clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
    };

    useEffect(() => {
        const handleFullScreenChange = () => setIsFullScreen(Boolean(document.fullscreenElement));
        document.addEventListener("fullscreenchange", handleFullScreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullScreenChange);
            playerRef.current?.getInternalPlayer?.()?.pause?.(); // safe pause on unmount
        };
    }, []);

    useEffect(() => {
        if (played === 1) {
            onProgressUpdate?.({ ...progressData, progressValue: played });
        }
    }, [played]);

    const duration = playerRef.current?.getDuration?.() || 0;

    return (
        <div
            ref={playerContainerRef}
            className={`relative bg-gray-900 rounded-lg overflow-hidden shadow-2xl transition-all duration-300 ease-in-out ${isFullScreen ? "w-screen h-screen" : ""}`}
            style={{ width, height }}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setShowControls(false)}
        >
            <ReactPlayer
                ref={playerRef}
                className="absolute top-0 left-0"
                width="100%"
                height="100%"
                url={url}
                playing={playing}
                volume={volume}
                muted={muted}
                onProgress={handleProgress}
            />

            {showControls && (
                <div className={`absolute bottom-0 left-0 right-0 bg-gray-800 bg-opacity-75 p-4 transition-opacity duration-300 ${showControls ? "opacity-100" : "opacity-0"}`}>
                    <Slider
                        value={[played * 100]}
                        max={100}
                        step={0.1}
                        onValueChange={(value) => handleSeekChange([value[0] / 100])}
                        onValueCommit={handleSeekMouseUp}
                        className="w-full mb-4"
                    />
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="icon" onClick={handlePlayAndPause} className="text-white bg-transparent hover:text-white hover:bg-gray-700">
                                {playing ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                            </Button>
                            <Button onClick={handleRewind} variant="ghost" size="icon" className="text-white bg-transparent hover:text-white hover:bg-gray-700">
                                <RotateCcw className="h-6 w-6" />
                            </Button>
                            <Button onClick={handleForward} variant="ghost" size="icon" className="text-white bg-transparent hover:text-white hover:bg-gray-700">
                                <RotateCw className="h-6 w-6" />
                            </Button>
                            <Button onClick={handleToggleMute} variant="ghost" size="icon" className="text-white bg-transparent hover:text-white hover:bg-gray-700">
                                {muted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                            </Button>
                            <Slider value={[volume * 100]} max={100} step={1} onValueChange={(value) => handleVolumeChange([value[0] / 100])} className="w-24" />
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="text-white">
                                {formatTime(played * duration)} / {formatTime(duration)}
                            </div>
                            <Button variant="ghost" size="icon" className="text-white bg-transparent hover:text-white hover:bg-gray-700" onClick={handleFullScreen}>
                                {isFullScreen ? <Minimize className="h-6 w-6" /> : <Maximize className="h-6 w-6" />}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default VideoPlayer;
