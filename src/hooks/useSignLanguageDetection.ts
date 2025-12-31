import { useState, useCallback, useRef } from "react";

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
  J: { description: "Pinky up and trace J motion", emoji: "🤙" },
  K: { description: "Index and middle up, thumb between", emoji: "✌️" },
  L: { description: "L shape with thumb and index", emoji: "🤟" },
  M: { description: "Three fingers over thumb in fist", emoji: "✊" },
  N: { description: "Two fingers over thumb in fist", emoji: "✊" },
  O: { description: "All fingers curved to meet thumb", emoji: "👌" },
  P: { description: "K shape pointing down", emoji: "👇" },
  Q: { description: "G shape pointing down", emoji: "👇" },
  R: { description: "Crossed index and middle fingers", emoji: "🤞" },
  S: { description: "Fist with thumb over fingers", emoji: "✊" },
  T: { description: "Fist with thumb between index and middle", emoji: "✊" },
  U: { description: "Index and middle together, pointing up", emoji: "✌️" },
  V: { description: "Victory/peace sign", emoji: "✌️" },
  W: { description: "Three fingers up spread", emoji: "🖖" },
  X: { description: "Index finger hooked", emoji: "☝️" },
  Y: { description: "Thumb and pinky out", emoji: "🤙" },
  Z: { description: "Index draws Z in air", emoji: "☝️" },
  HELLO: { description: "Open hand wave", emoji: "👋" },
  THANK_YOU: { description: "Flat hand from chin forward", emoji: "🙏" },
  YES: { description: "Fist nodding motion", emoji: "👍" },
  NO: { description: "Index and middle snap to thumb", emoji: "👎" },
  PLEASE: { description: "Circular motion on chest", emoji: "🙏" },
  SORRY: { description: "Fist circular motion on chest", emoji: "😔" },
  LOVE: { description: "Crossed arms over chest", emoji: "❤️" },
  HELP: { description: "Fist on palm, lift up", emoji: "🆘" },
  STOP: { description: "Flat hand palm forward", emoji: "✋" },
};

interface HandRegion {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  area: number;
  density: number;
}

export const useSignLanguageDetection = () => {
  const [currentGesture, setCurrentGesture] = useState<string | null>(null);
  const [translatedText, setTranslatedText] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [confidence, setConfidence] = useState(0);
  
  const lastGestureRef = useRef<string | null>(null);
  const gestureCountRef = useRef<number>(0);
  const lastAddedTimeRef = useRef<number>(0);
  const frameCountRef = useRef<number>(0);
  const historyRef = useRef<string[]>([]);

  // Detect skin pixels using YCbCr color space (more robust)
  const isSkinPixel = useCallback((r: number, g: number, b: number): boolean => {
    // Convert RGB to YCbCr
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    
    // Skin color range in YCbCr space (works for most skin tones)
    const isSkinYCbCr = y > 80 && cb > 77 && cb < 127 && cr > 133 && cr < 173;
    
    // Also check RGB rules for additional coverage
    const isSkinRGB = (
      r > 95 && g > 40 && b > 20 &&
      Math.max(r, g, b) - Math.min(r, g, b) > 15 &&
      Math.abs(r - g) > 15 && r > g && r > b
    );
    
    // Additional rule for darker skin tones
    const isDarkerSkin = (
      r > 60 && r < 180 && g > 40 && g < 150 && b > 20 && b < 130 &&
      r > g && r > b && (r - g) > 5
    );
    
    return isSkinYCbCr || isSkinRGB || isDarkerSkin;
  }, []);

  // Analyze frame to find hand region
  const analyzeFrame = useCallback((imageData: ImageData): { gesture: string; confidence: number; handRegion: HandRegion | null } | null => {
    const { data, width, height } = imageData;
    
    // Create binary skin mask
    const skinMask: boolean[] = new Array(width * height).fill(false);
    let skinPixelCount = 0;
    let sumX = 0, sumY = 0;
    let minX = width, maxX = 0, minY = height, maxY = 0;
    
    // Sample pixels (every 2nd pixel for performance)
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        const i = (y * width + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        if (isSkinPixel(r, g, b)) {
          skinMask[y * width + x] = true;
          skinPixelCount++;
          sumX += x;
          sumY += y;
          minX = Math.min(minX, x);
          maxX = Math.max(maxX, x);
          minY = Math.min(minY, y);
          maxY = Math.max(maxY, y);
        }
      }
    }
    
    const totalPixels = (width * height) / 4; // Compensate for 2x2 sampling
    const skinRatio = skinPixelCount / totalPixels;
    
    // Need minimum hand coverage
    if (skinPixelCount < 500 || skinRatio < 0.02) {
      return null;
    }
    
    // Too much skin (probably face + body visible)
    if (skinRatio > 0.5) {
      return null;
    }
    
    const handWidth = maxX - minX;
    const handHeight = maxY - minY;
    const handArea = handWidth * handHeight;
    
    // Hand must be reasonable size
    if (handWidth < 40 || handHeight < 40 || handWidth > width * 0.8 || handHeight > height * 0.8) {
      return null;
    }
    
    const centerX = sumX / skinPixelCount;
    const centerY = sumY / skinPixelCount;
    const aspectRatio = handWidth / handHeight;
    const density = (skinPixelCount * 4) / handArea; // Skin density in bounding box
    
    const handRegion: HandRegion = {
      centerX,
      centerY,
      width: handWidth,
      height: handHeight,
      area: handArea,
      density
    };
    
    // Calculate features for gesture classification
    const relativeY = centerY / height;
    const relativeX = centerX / width;
    const compactness = density;
    
    // Gesture classification based on hand shape characteristics
    let detectedGesture: string;
    let gestureConfidence: number;
    
    // High density (compact) = closed hand gestures
    if (compactness > 0.6) {
      if (aspectRatio > 1.1) {
        detectedGesture = "S"; // Fist
        gestureConfidence = 0.75 + compactness * 0.1;
      } else if (aspectRatio < 0.8) {
        detectedGesture = "A"; // Vertical fist
        gestureConfidence = 0.7 + compactness * 0.1;
      } else {
        detectedGesture = "E"; // Curled fingers
        gestureConfidence = 0.65;
      }
    }
    // Medium-high density = semi-open gestures
    else if (compactness > 0.4) {
      if (aspectRatio > 1.3) {
        detectedGesture = "C"; // Cup shape
        gestureConfidence = 0.7;
      } else if (aspectRatio < 0.7) {
        detectedGesture = "O"; // Circle
        gestureConfidence = 0.7;
      } else if (relativeY < 0.4) {
        detectedGesture = "D"; // Index up
        gestureConfidence = 0.68;
      } else {
        detectedGesture = "F"; // OK sign
        gestureConfidence = 0.65;
      }
    }
    // Medium density = partially spread fingers
    else if (compactness > 0.25) {
      if (aspectRatio > 1.4) {
        detectedGesture = "H"; // Two fingers side
        gestureConfidence = 0.7;
      } else if (aspectRatio > 1.1) {
        detectedGesture = "V"; // Peace sign
        gestureConfidence = 0.72;
      } else if (aspectRatio < 0.6) {
        detectedGesture = "I"; // Pinky up
        gestureConfidence = 0.68;
      } else if (relativeY < 0.35) {
        detectedGesture = "L"; // L shape
        gestureConfidence = 0.7;
      } else {
        detectedGesture = "Y"; // Thumb + pinky
        gestureConfidence = 0.65;
      }
    }
    // Lower density = spread hand
    else if (compactness > 0.15) {
      if (aspectRatio > 1.2) {
        detectedGesture = "W"; // Three fingers spread
        gestureConfidence = 0.72;
      } else if (aspectRatio > 0.9) {
        detectedGesture = "B"; // Flat palm
        gestureConfidence = 0.75;
      } else {
        detectedGesture = "STOP"; // Palm forward
        gestureConfidence = 0.7;
      }
    }
    // Very low density = wide spread or wave
    else {
      if (aspectRatio > 1.3) {
        detectedGesture = "HELLO"; // Wave
        gestureConfidence = 0.75;
      } else {
        detectedGesture = "B"; // Open palm
        gestureConfidence = 0.68;
      }
    }
    
    // Adjust confidence based on hand size and position
    if (handArea > 15000) gestureConfidence += 0.05;
    if (relativeX > 0.3 && relativeX < 0.7) gestureConfidence += 0.03;
    if (relativeY > 0.2 && relativeY < 0.8) gestureConfidence += 0.03;
    
    gestureConfidence = Math.min(0.95, gestureConfidence);
    
    return {
      gesture: detectedGesture,
      confidence: gestureConfidence,
      handRegion
    };
  }, [isSkinPixel]);

  const processFrame = useCallback((imageData: ImageData) => {
    frameCountRef.current++;
    
    // Process every 2nd frame for balance between responsiveness and performance
    if (frameCountRef.current % 2 !== 0) return;
    
    setIsProcessing(true);
    
    const result = analyzeFrame(imageData);
    
    if (result && result.confidence > 0.55) {
      setCurrentGesture(result.gesture);
      setConfidence(Math.round(result.confidence * 100));
      
      // Track gesture history for stability
      historyRef.current.push(result.gesture);
      if (historyRef.current.length > 10) {
        historyRef.current.shift();
      }
      
      // Check if gesture is stable (same gesture appears frequently in history)
      const gestureCounts: Record<string, number> = {};
      historyRef.current.forEach(g => {
        gestureCounts[g] = (gestureCounts[g] || 0) + 1;
      });
      
      const mostCommon = Object.entries(gestureCounts).reduce(
        (a, b) => (b[1] > a[1] ? b : a),
        ['', 0] as [string, number]
      );
      
      // If gesture is stable and held
      if (result.gesture === lastGestureRef.current) {
        gestureCountRef.current++;
        
        const now = Date.now();
        // Add to text after holding gesture for ~1 second
        if (gestureCountRef.current >= 15 && now - lastAddedTimeRef.current > 800) {
          // Only add if it's the dominant gesture
          if (mostCommon[0] === result.gesture && mostCommon[1] >= 5) {
            setTranslatedText((prev) => {
              const gesture = result.gesture;
              if (gesture.length > 1) {
                return prev ? prev + " " + gesture.toLowerCase().replace("_", " ") : gesture.toLowerCase().replace("_", " ");
              }
              return prev + gesture;
            });
            lastAddedTimeRef.current = now;
            gestureCountRef.current = 0;
            historyRef.current = [];
          }
        }
      } else {
        lastGestureRef.current = result.gesture;
        gestureCountRef.current = 1;
      }
    } else {
      setCurrentGesture(null);
      setConfidence(0);
      // Keep some history even when no hand detected for brief moments
      if (historyRef.current.length > 0) {
        historyRef.current.pop();
      }
    }
    
    setIsProcessing(false);
  }, [analyzeFrame]);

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
    processFrame,
    clearText,
    addSpace,
    backspace,
    gestures: ASL_GESTURES,
  };
};
