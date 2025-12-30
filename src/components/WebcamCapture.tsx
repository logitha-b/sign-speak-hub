import { useRef, useEffect, useState, useCallback } from "react";
import { Camera, CameraOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WebcamCaptureProps {
  onFrame: (imageData: ImageData) => void;
  isActive: boolean;
}

const WebcamCapture = ({ onFrame, isActive }: WebcamCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number>();

  const startCamera = useCallback(async () => {
    try {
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
        setHasPermission(true);
        setError(null);
      }
    } catch (err) {
      console.error("Camera error:", err);
      setHasPermission(false);
      setError("Unable to access camera. Please grant permission.");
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
  }, []);

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => stopCamera();
  }, [isActive, startCamera, stopCamera]);

  useEffect(() => {
    if (!isActive || !hasPermission) return;

    const captureFrame = () => {
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        if (ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          // Mirror the video horizontally
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0);
          ctx.setTransform(1, 0, 0, 1, 0, 0);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          onFrame(imageData);
        }
      }
      animationRef.current = requestAnimationFrame(captureFrame);
    };

    animationRef.current = requestAnimationFrame(captureFrame);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, hasPermission, onFrame]);

  return (
    <div className="relative w-full aspect-video bg-muted rounded-2xl overflow-hidden shadow-card">
      {isActive && hasPermission ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
            style={{ transform: "scaleX(-1)" }}
          />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/90 text-destructive-foreground text-sm font-medium">
            <div className="w-2 h-2 rounded-full bg-destructive-foreground animate-pulse" />
            LIVE
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
          {error ? (
            <>
              <CameraOff className="w-16 h-16 text-muted-foreground" />
              <p className="text-muted-foreground">{error}</p>
              <Button onClick={startCamera} variant="outline" className="gap-2">
                <RefreshCw className="w-4 h-4" />
                Retry
              </Button>
            </>
          ) : (
            <>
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
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default WebcamCapture;
