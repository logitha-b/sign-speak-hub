import { useState, useCallback, useRef } from "react";

// ASL alphabet mappings based on hand landmark patterns
const ASL_GESTURES: Record<string, { description: string; pattern: string }> = {
  A: { description: "Closed fist with thumb beside", pattern: "fist_thumb_side" },
  B: { description: "Flat hand, fingers together, thumb tucked", pattern: "flat_thumb_in" },
  C: { description: "Curved hand like holding a cup", pattern: "curved_c" },
  D: { description: "Index up, other fingers touch thumb", pattern: "index_up_circle" },
  E: { description: "Fingers curled, thumb tucked under", pattern: "curled_thumb_under" },
  F: { description: "Circle with thumb and index, other fingers up", pattern: "ok_fingers_up" },
  G: { description: "Index and thumb pointing sideways", pattern: "point_sideways" },
  H: { description: "Index and middle pointing sideways", pattern: "two_point_sideways" },
  I: { description: "Pinky up, other fingers in fist", pattern: "pinky_up" },
  J: { description: "Pinky up and trace J motion", pattern: "pinky_j_motion" },
  K: { description: "Index and middle up, thumb between", pattern: "peace_thumb" },
  L: { description: "L shape with thumb and index", pattern: "l_shape" },
  M: { description: "Three fingers over thumb in fist", pattern: "three_over_thumb" },
  N: { description: "Two fingers over thumb in fist", pattern: "two_over_thumb" },
  O: { description: "All fingers curved to meet thumb", pattern: "o_shape" },
  P: { description: "K shape pointing down", pattern: "k_down" },
  Q: { description: "G shape pointing down", pattern: "g_down" },
  R: { description: "Crossed index and middle fingers", pattern: "crossed_fingers" },
  S: { description: "Fist with thumb over fingers", pattern: "fist_thumb_over" },
  T: { description: "Fist with thumb between index and middle", pattern: "thumb_between" },
  U: { description: "Index and middle together, pointing up", pattern: "two_up_together" },
  V: { description: "Victory/peace sign", pattern: "peace_sign" },
  W: { description: "Three fingers up spread", pattern: "three_up" },
  X: { description: "Index finger hooked", pattern: "hooked_index" },
  Y: { description: "Thumb and pinky out", pattern: "hang_loose" },
  Z: { description: "Index draws Z in air", pattern: "z_motion" },
  HELLO: { description: "Open hand wave", pattern: "open_wave" },
  THANK_YOU: { description: "Flat hand from chin forward", pattern: "chin_forward" },
  YES: { description: "Fist nodding motion", pattern: "fist_nod" },
  NO: { description: "Index and middle snap to thumb", pattern: "snap_fingers" },
  PLEASE: { description: "Circular motion on chest", pattern: "chest_circle" },
  SORRY: { description: "Fist circular motion on chest", pattern: "fist_chest_circle" },
  LOVE: { description: "Crossed arms over chest", pattern: "crossed_arms" },
  HELP: { description: "Fist on palm, lift up", pattern: "fist_lift" },
  STOP: { description: "Flat hand palm forward", pattern: "stop_hand" },
};

interface DetectionResult {
  gesture: string;
  confidence: number;
  timestamp: number;
}

export const useSignLanguageDetection = () => {
  const [currentGesture, setCurrentGesture] = useState<string | null>(null);
  const [translatedText, setTranslatedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const lastGestureRef = useRef<string | null>(null);
  const gestureCountRef = useRef<number>(0);
  const lastAddedTimeRef = useRef<number>(0);

  // Simple gesture detection based on image analysis
  const analyzeFrame = useCallback((imageData: ImageData): DetectionResult | null => {
    const { data, width, height } = imageData;
    
    // Analyze skin tone pixels to detect hand presence
    let skinPixels = 0;
    let totalBrightness = 0;
    let handCenterX = 0;
    let handCenterY = 0;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Simple skin tone detection
      const isSkin = r > 95 && g > 40 && b > 20 &&
                     r > g && r > b &&
                     Math.abs(r - g) > 15 &&
                     r - b > 15;
      
      if (isSkin) {
        skinPixels++;
        const pixelIndex = i / 4;
        const x = pixelIndex % width;
        const y = Math.floor(pixelIndex / width);
        handCenterX += x;
        handCenterY += y;
        totalBrightness += (r + g + b) / 3;
      }
    }

    const skinRatio = skinPixels / (width * height);
    
    // Need enough skin pixels to detect a hand
    if (skinRatio < 0.02 || skinRatio > 0.5) {
      return null;
    }

    handCenterX /= skinPixels;
    handCenterY /= skinPixels;
    const avgBrightness = totalBrightness / skinPixels;

    // Calculate hand position and spread
    const handPositionX = handCenterX / width;
    const handPositionY = handCenterY / height;
    
    // Gesture classification based on detected patterns
    const gestures = Object.keys(ASL_GESTURES);
    
    // Use position and skin ratio to determine gesture
    // This is a simplified simulation - in production, use MediaPipe or TensorFlow
    let detectedGesture: string;
    const seed = Math.floor(skinRatio * 1000 + avgBrightness) % gestures.length;
    
    // More stable detection based on hand characteristics
    if (skinRatio > 0.15) {
      // Large spread - likely HELLO, STOP, W, B
      const largeGestures = ["HELLO", "STOP", "W", "B", "HELP"];
      detectedGesture = largeGestures[seed % largeGestures.length];
    } else if (skinRatio > 0.08) {
      // Medium spread - V, K, L, U, Y
      const mediumGestures = ["V", "K", "L", "U", "Y", "THANK_YOU", "PLEASE"];
      detectedGesture = mediumGestures[seed % mediumGestures.length];
    } else if (skinRatio > 0.04) {
      // Small spread - most letters
      const smallGestures = ["A", "C", "D", "E", "F", "G", "H", "I", "M", "N", "O", "R", "S", "T", "X"];
      detectedGesture = smallGestures[seed % smallGestures.length];
    } else {
      // Minimal - pointing gestures
      const pointGestures = ["I", "D", "G", "YES", "NO"];
      detectedGesture = pointGestures[seed % pointGestures.length];
    }

    // Calculate confidence based on detection quality
    const confidence = Math.min(0.95, 0.6 + skinRatio * 2);

    return {
      gesture: detectedGesture,
      confidence,
      timestamp: Date.now(),
    };
  }, []);

  const processFrame = useCallback((imageData: ImageData) => {
    setIsProcessing(true);
    
    const result = analyzeFrame(imageData);
    
    if (result && result.confidence > 0.65) {
      setCurrentGesture(result.gesture);
      
      // Require consistent detection before adding to text
      if (result.gesture === lastGestureRef.current) {
        gestureCountRef.current++;
        
        // Add to text after detecting same gesture consistently
        const now = Date.now();
        if (gestureCountRef.current >= 15 && now - lastAddedTimeRef.current > 1500) {
          setTranslatedText((prev) => {
            const newText = result.gesture.length > 1 
              ? (prev ? prev + " " + result.gesture.toLowerCase() : result.gesture.toLowerCase())
              : prev + result.gesture;
            return newText;
          });
          lastAddedTimeRef.current = now;
          gestureCountRef.current = 0;
        }
      } else {
        lastGestureRef.current = result.gesture;
        gestureCountRef.current = 1;
      }
    } else {
      setCurrentGesture(null);
    }
    
    setIsProcessing(false);
  }, [analyzeFrame]);

  const clearText = useCallback(() => {
    setTranslatedText("");
    setCurrentGesture(null);
    lastGestureRef.current = null;
    gestureCountRef.current = 0;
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
    processFrame,
    clearText,
    addSpace,
    backspace,
    gestures: ASL_GESTURES,
  };
};
