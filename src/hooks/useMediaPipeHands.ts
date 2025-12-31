import { useState, useCallback, useRef, useEffect } from "react";
import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from "@mediapipe/tasks-vision";

// ASL gesture mappings with emojis
export const ASL_GESTURES: Record<string, { description: string; emoji: string }> = {
  A: { description: "Closed fist with thumb beside", emoji: "✊" },
  B: { description: "Flat hand, fingers together, thumb tucked", emoji: "🖐️" },
  C: { description: "Curved hand like holding a cup", emoji: "🤲" },
  D: { description: "Index up, other fingers touch thumb", emoji: "☝️" },
  E: { description: "Fingers curled, thumb tucked under", emoji: "✊" },
  F: { description: "Circle with thumb and index, other fingers up", emoji: "👌" },
  G: { description: "Index and thumb pointing sideways", emoji: "👉" },
  H: { description: "Index and middle pointing sideways", emoji: "✌️" },
  I: { description: "Pinky up, other fingers in fist", emoji: "🤙" },
  K: { description: "Index and middle up, thumb between", emoji: "✌️" },
  L: { description: "L shape with thumb and index", emoji: "🤟" },
  O: { description: "All fingers curved to meet thumb", emoji: "👌" },
  R: { description: "Crossed index and middle fingers", emoji: "🤞" },
  S: { description: "Fist with thumb over fingers", emoji: "✊" },
  U: { description: "Index and middle together, pointing up", emoji: "✌️" },
  V: { description: "Victory/peace sign", emoji: "✌️" },
  W: { description: "Three fingers up spread", emoji: "🖖" },
  Y: { description: "Thumb and pinky out", emoji: "🤙" },
  HELLO: { description: "Open hand wave", emoji: "👋" },
  THUMBS_UP: { description: "Thumbs up gesture", emoji: "👍" },
  THUMBS_DOWN: { description: "Thumbs down gesture", emoji: "👎" },
  LOVE: { description: "I love you sign", emoji: "🤟" },
  ROCK: { description: "Rock on sign", emoji: "🤘" },
  PEACE: { description: "Peace sign", emoji: "✌️" },
  OK: { description: "OK sign", emoji: "👌" },
  FIST: { description: "Closed fist", emoji: "✊" },
  OPEN_PALM: { description: "Open palm", emoji: "🖐️" },
  POINTING: { description: "Pointing finger", emoji: "👆" },
};

// MediaPipe hand landmark indices
const WRIST = 0;
const THUMB_CMC = 1;
const THUMB_MCP = 2;
const THUMB_IP = 3;
const THUMB_TIP = 4;
const INDEX_MCP = 5;
const INDEX_PIP = 6;
const INDEX_DIP = 7;
const INDEX_TIP = 8;
const MIDDLE_MCP = 9;
const MIDDLE_PIP = 10;
const MIDDLE_DIP = 11;
const MIDDLE_TIP = 12;
const RING_MCP = 13;
const RING_PIP = 14;
const RING_DIP = 15;
const RING_TIP = 16;
const PINKY_MCP = 17;
const PINKY_PIP = 18;
const PINKY_DIP = 19;
const PINKY_TIP = 20;

interface Landmark {
  x: number;
  y: number;
  z: number;
}

export const useMediaPipeHands = () => {
  const [currentGesture, setCurrentGesture] = useState<string | null>(null);
  const [translatedText, setTranslatedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);
  const [handDetected, setHandDetected] = useState(false);
  
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const lastGestureRef = useRef<string | null>(null);
  const gestureCountRef = useRef<number>(0);
  const lastAddedTimeRef = useRef<number>(0);
  const historyRef = useRef<string[]>([]);

  // Initialize MediaPipe Hand Landmarker
  useEffect(() => {
    const initializeHandLandmarker = async () => {
      try {
        setIsModelLoading(true);
        setModelError(null);
        
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        
        handLandmarkerRef.current = handLandmarker;
        setIsModelLoading(false);
        console.log("MediaPipe Hand Landmarker initialized successfully");
      } catch (error) {
        console.error("Failed to initialize MediaPipe:", error);
        setModelError("Failed to load hand detection model. Please refresh the page.");
        setIsModelLoading(false);
      }
    };
    
    initializeHandLandmarker();
    
    return () => {
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, []);

  // Check if a finger is extended based on landmarks
  const isFingerExtended = useCallback((landmarks: Landmark[], tipIdx: number, pipIdx: number, mcpIdx: number): boolean => {
    const tip = landmarks[tipIdx];
    const pip = landmarks[pipIdx];
    const mcp = landmarks[mcpIdx];
    
    // For most fingers: tip should be higher (lower y) than PIP joint
    // And PIP should be relatively straight with MCP
    return tip.y < pip.y && pip.y < mcp.y + 0.1;
  }, []);

  // Check if thumb is extended
  const isThumbExtended = useCallback((landmarks: Landmark[]): boolean => {
    const thumbTip = landmarks[THUMB_TIP];
    const thumbIp = landmarks[THUMB_IP];
    const thumbMcp = landmarks[THUMB_MCP];
    const indexMcp = landmarks[INDEX_MCP];
    
    // Thumb is extended if tip is far from palm center
    const distFromIndex = Math.sqrt(
      Math.pow(thumbTip.x - indexMcp.x, 2) + 
      Math.pow(thumbTip.y - indexMcp.y, 2)
    );
    
    return distFromIndex > 0.12;
  }, []);

  // Classify gesture based on landmarks
  const classifyGesture = useCallback((landmarks: Landmark[]): { gesture: string; confidence: number } => {
    const thumbExtended = isThumbExtended(landmarks);
    const indexExtended = isFingerExtended(landmarks, INDEX_TIP, INDEX_PIP, INDEX_MCP);
    const middleExtended = isFingerExtended(landmarks, MIDDLE_TIP, MIDDLE_PIP, MIDDLE_MCP);
    const ringExtended = isFingerExtended(landmarks, RING_TIP, RING_PIP, RING_MCP);
    const pinkyExtended = isFingerExtended(landmarks, PINKY_TIP, PINKY_PIP, PINKY_MCP);
    
    const extendedCount = [indexExtended, middleExtended, ringExtended, pinkyExtended].filter(Boolean).length;
    
    // Check thumb direction for thumbs up/down
    const thumbTip = landmarks[THUMB_TIP];
    const wrist = landmarks[WRIST];
    const thumbPointingUp = thumbTip.y < wrist.y - 0.15;
    const thumbPointingDown = thumbTip.y > wrist.y + 0.1;
    
    let gesture: string;
    let confidence = 0.85;
    
    // Gesture classification based on finger states
    if (thumbExtended && !indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
      if (thumbPointingUp) {
        gesture = "THUMBS_UP";
        confidence = 0.92;
      } else if (thumbPointingDown) {
        gesture = "THUMBS_DOWN";
        confidence = 0.92;
      } else {
        gesture = "A";
        confidence = 0.8;
      }
    }
    else if (!thumbExtended && !indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
      gesture = "FIST";
      confidence = 0.9;
    }
    else if (thumbExtended && indexExtended && middleExtended && ringExtended && pinkyExtended) {
      gesture = "OPEN_PALM";
      confidence = 0.92;
    }
    else if (!thumbExtended && indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
      gesture = "PEACE";
      confidence = 0.9;
    }
    else if (thumbExtended && indexExtended && !middleExtended && !ringExtended && pinkyExtended) {
      gesture = "LOVE";
      confidence = 0.9;
    }
    else if (!thumbExtended && indexExtended && !middleExtended && !ringExtended && pinkyExtended) {
      gesture = "ROCK";
      confidence = 0.88;
    }
    else if (thumbExtended && indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
      // Check if forming an L
      const thumbToIndex = Math.sqrt(
        Math.pow(landmarks[THUMB_TIP].x - landmarks[INDEX_TIP].x, 2) +
        Math.pow(landmarks[THUMB_TIP].y - landmarks[INDEX_TIP].y, 2)
      );
      if (thumbToIndex > 0.15) {
        gesture = "L";
        confidence = 0.88;
      } else {
        gesture = "G";
        confidence = 0.82;
      }
    }
    else if (!thumbExtended && indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
      gesture = "POINTING";
      confidence = 0.9;
    }
    else if (thumbExtended && !indexExtended && !middleExtended && !ringExtended && pinkyExtended) {
      gesture = "Y";
      confidence = 0.88;
    }
    else if (!thumbExtended && indexExtended && middleExtended && ringExtended && !pinkyExtended) {
      gesture = "W";
      confidence = 0.85;
    }
    else if (!thumbExtended && !indexExtended && !middleExtended && !ringExtended && pinkyExtended) {
      gesture = "I";
      confidence = 0.85;
    }
    else if (thumbExtended && indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
      gesture = "K";
      confidence = 0.82;
    }
    // Check for OK sign (thumb and index forming circle)
    else {
      const thumbToIndex = Math.sqrt(
        Math.pow(landmarks[THUMB_TIP].x - landmarks[INDEX_TIP].x, 2) +
        Math.pow(landmarks[THUMB_TIP].y - landmarks[INDEX_TIP].y, 2)
      );
      
      if (thumbToIndex < 0.06 && middleExtended && ringExtended && pinkyExtended) {
        gesture = "OK";
        confidence = 0.9;
      } else if (extendedCount >= 3) {
        gesture = "B";
        confidence = 0.75;
      } else if (extendedCount === 2) {
        gesture = "V";
        confidence = 0.75;
      } else {
        gesture = "S";
        confidence = 0.7;
      }
    }
    
    return { gesture, confidence };
  }, [isFingerExtended, isThumbExtended]);

  const processVideoFrame = useCallback((video: HTMLVideoElement) => {
    if (!handLandmarkerRef.current || isModelLoading) {
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const startTimeMs = performance.now();
      const results: HandLandmarkerResult = handLandmarkerRef.current.detectForVideo(video, startTimeMs);
      
      if (results.landmarks && results.landmarks.length > 0) {
        setHandDetected(true);
        const landmarks = results.landmarks[0] as Landmark[];
        const { gesture, confidence: gestureConfidence } = classifyGesture(landmarks);
        
        setCurrentGesture(gesture);
        setConfidence(Math.round(gestureConfidence * 100));
        
        // Track gesture history for stability
        historyRef.current.push(gesture);
        if (historyRef.current.length > 15) {
          historyRef.current.shift();
        }
        
        // Check for consistent gesture
        if (gesture === lastGestureRef.current) {
          gestureCountRef.current++;
          
          const now = Date.now();
          // Add to text after holding gesture for ~1 second
          if (gestureCountRef.current >= 20 && now - lastAddedTimeRef.current > 1000) {
            // Count occurrences
            const counts: Record<string, number> = {};
            historyRef.current.forEach(g => {
              counts[g] = (counts[g] || 0) + 1;
            });
            
            const mostCommon = Object.entries(counts).reduce(
              (a, b) => (b[1] > a[1] ? b : a),
              ['', 0]
            );
            
            if (mostCommon[0] === gesture && mostCommon[1] >= 10) {
              setTranslatedText((prev) => {
                // Add word or letter
                if (gesture.length > 1) {
                  const word = gesture.toLowerCase().replace("_", " ");
                  return prev ? prev + " " + word : word;
                }
                return prev + gesture;
              });
              lastAddedTimeRef.current = now;
              gestureCountRef.current = 0;
              historyRef.current = [];
            }
          }
        } else {
          lastGestureRef.current = gesture;
          gestureCountRef.current = 1;
        }
      } else {
        setHandDetected(false);
        setCurrentGesture(null);
        setConfidence(0);
        gestureCountRef.current = 0;
      }
    } catch (error) {
      console.error("Error processing frame:", error);
    }
    
    setIsProcessing(false);
  }, [classifyGesture, isModelLoading]);

  const clearText = useCallback(() => {
    setTranslatedText("");
    setCurrentGesture(null);
    lastGestureRef.current = null;
    gestureCountRef.current = 0;
    historyRef.current = [];
    setConfidence(0);
  }, []);

  const addSpace = useCallback(() => {
    setTranslatedText((prev) => prev + " ");
  }, []);

  const backspace = useCallback(() => {
    setTranslatedText((prev) => prev.slice(0, -1));
  }, []);

  return {
    currentGesture,
    translatedText,
    isProcessing,
    confidence,
    isModelLoading,
    modelError,
    handDetected,
    processVideoFrame,
    clearText,
    addSpace,
    backspace,
    gestures: ASL_GESTURES,
  };
};
