import { useRef, useEffect, useState, useCallback } from "react";
import { Camera, CameraOff, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WebcamCaptureProps {
  onVideoFrame: (video: HTMLVideoElement) => void;
  isActive: boolean;
  isModelLoading?: boolean;
  modelError?: string | null;
  handDetected?: boolean;
}

const WebcamCapture = ({ 
  onVideoFrame, 
  isActive, 
  isModelLoading = false,
  modelError = null,
  handDetected = false
}: WebcamCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraState, setCameraState] = useState<'idle' | 'loading' | 'active' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>();

  const startCamera = useCallback(async () => {
    setCameraState('loading');
    setError(null);
    
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera not supported in this browser");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().then(() => {
            setCameraState('active');
            console.log("Camera started successfully");
          }).catch((e) => {
            console.error("Video play error:", e);
            setCameraState('error');
            setError("Failed to start video playback");
          });
        };
      }
    } catch (err: any) {
      console.error("Camera error:", err);
      setCameraState('error');
      
      if (err.name === 'NotAllowedError') {
        setError("Camera access denied. Please allow camera permission and try again.");
      } else if (err.name === 'NotFoundError') {
        setError("No camera found. Please connect a camera and try again.");
      } else if (err.name === 'NotReadableError') {
        setError("Camera is in use by another application.");
      } else {
        setError(err.message || "Unable to access camera. Please grant permission.");
      }
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraState('idle');
  }, []);

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => stopCamera();
  }, [isActive, startCamera, stopCamera]);

  // Process video frames for hand detection
  useEffect(() => {
    if (!isActive || cameraState !== 'active' || isModelLoading) return;

    const processFrame = () => {
      if (videoRef.current && videoRef.current.readyState >= 2) {
        onVideoFrame(videoRef.current);
      }
      animationRef.current = requestAnimationFrame(processFrame);
    };

    animationRef.current = requestAnimationFrame(processFrame);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, cameraState, isModelLoading, onVideoFrame]);

  return (
    <div className="relative w-full aspect-video bg-muted rounded-2xl overflow-hidden shadow-card">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover ${cameraState === 'active' ? 'block' : 'hidden'}`}
        style={{ transform: "scaleX(-1)" }}
      />
      
      {cameraState === 'active' && (
        <>
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/90 text-destructive-foreground text-sm font-medium">
            <div className="w-2 h-2 rounded-full bg-destructive-foreground animate-pulse" />
            LIVE
          </div>
          
          {/* Hand detection indicator */}
          <div className={`absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
            handDetected 
              ? 'bg-green-500/90 text-white' 
              : 'bg-muted/80 text-muted-foreground'
          }`}>
            {handDetected ? '✋ Hand Detected' : '👋 Show your hand'}
          </div>
          
          {/* Model loading overlay */}
          {isModelLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/80 backdrop-blur-sm">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <p className="text-foreground font-medium">Loading AI model...</p>
              <p className="text-sm text-muted-foreground">This may take a few seconds</p>
            </div>
          )}
        </>
      )}
      
      {cameraState === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center bg-muted">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-muted-foreground">Starting camera...</p>
        </div>
      )}
      
      {(cameraState === 'error' || modelError) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center bg-muted">
          <CameraOff className="w-16 h-16 text-muted-foreground" />
          <p className="text-muted-foreground text-sm max-w-xs">{modelError || error}</p>
          <Button onClick={startCamera} variant="outline" className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Retry
          </Button>
        </div>
      )}
      
      {cameraState === 'idle' && !isActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center bg-muted">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-teal/20 to-purple/20 flex items-center justify-center">
            <Camera className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              Camera Ready
            </h3>
            <p className="text-sm text-muted-foreground">
              Click "Start Translating" to begin
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebcamCapture;
