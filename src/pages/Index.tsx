import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Play, Square, Sparkles, MessageCircle } from "lucide-react";
import Header from "@/components/Header";
import WebcamCapture from "@/components/WebcamCapture";
import TranslationOutput from "@/components/TranslationOutput";
import SignChatbot from "@/components/SignChatbot";
import { Button } from "@/components/ui/button";
import { useMediaPipeHands } from "@/hooks/useMediaPipeHands";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";

const Index = () => {
  const [isTranslating, setIsTranslating] = useState(false);
  const {
    currentGesture,
    translatedText,
    confidence,
    isModelLoading,
    modelError,
    handDetected,
    processVideoFrame,
    clearText,
    addSpace,
    backspace,
  } = useMediaPipeHands();

  const {
    isEnabled: isAudioEnabled,
    isSpeaking,
    toggle: toggleAudio,
    speak,
    speakImmediate,
    reset: resetSpeech,
  } = useTextToSpeech();

  // Auto-speak when new text is added
  useEffect(() => {
    if (isAudioEnabled && translatedText) {
      speak(translatedText);
    }
  }, [translatedText, isAudioEnabled, speak]);

  const handleToggleTranslation = () => {
    if (isTranslating) {
      setIsTranslating(false);
    } else {
      clearText();
      resetSpeech();
      setIsTranslating(true);
    }
  };

  const handleClear = () => {
    clearText();
    resetSpeech();
  };

  return (
    <>
      <Helmet>
        <title>SignSpeak - Real-Time Sign Language Translation</title>
        <meta
          name="description"
          content="Translate sign language to text and speech in real-time using your webcam. Learn ASL with our comprehensive gesture library."
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="container mx-auto px-4 pt-24 pb-12">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              AI-Powered with MediaPipe
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4">
              <span className="gradient-text">Sign Language</span>
              <br />
              to Text & Speech
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Break communication barriers with real-time sign language translation.
              Simply show your signs to the camera and watch them transform into words.
            </p>
          </div>

          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Webcam Section */}
            <div className="space-y-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              <WebcamCapture
                onVideoFrame={processVideoFrame}
                isActive={isTranslating}
                isModelLoading={isModelLoading}
                modelError={modelError}
                handDetected={handDetected}
              />
              <Button
                variant={isTranslating ? "destructive" : "gradient"}
                size="xl"
                onClick={handleToggleTranslation}
                className="w-full gap-3"
                disabled={isModelLoading}
              >
                {isModelLoading ? (
                  <>
                    <Sparkles className="w-5 h-5 animate-pulse" />
                    Loading AI Model...
                  </>
                ) : isTranslating ? (
                  <>
                    <Square className="w-5 h-5" />
                    Stop Translating
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Start Translating
                  </>
                )}
              </Button>
            </div>

            {/* Translation Output Section */}
            <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <TranslationOutput
                currentGesture={currentGesture}
                translatedText={translatedText}
                isAudioEnabled={isAudioEnabled}
                isSpeaking={isSpeaking}
                confidence={confidence}
                onToggleAudio={toggleAudio}
                onClear={handleClear}
                onAddSpace={addSpace}
                onBackspace={backspace}
                onSpeak={speakImmediate}
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-16 max-w-4xl mx-auto animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                {
                  step: "1",
                  title: "Enable Camera",
                  description: "Click 'Start Translating' to activate your webcam",
                  gradient: "from-teal to-teal-light",
                },
                {
                  step: "2",
                  title: "Show Signs",
                  description: "Hold your hand clearly in front of the camera",
                  gradient: "from-purple to-purple-light",
                },
                {
                  step: "3",
                  title: "Get Translation",
                  description: "See your signs converted to text and hear them spoken",
                  gradient: "from-coral to-coral-light",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="glass-card rounded-2xl p-6 text-center shadow-card"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center mx-auto mb-4`}
                  >
                    <span className="text-xl font-bold text-primary-foreground">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Text to Sign Chatbot */}
          <div className="mt-16 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-4">
                <MessageCircle className="w-4 h-4" />
                Text to Sign
              </div>
              <h2 className="text-2xl font-bold">Learn How to Sign</h2>
              <p className="text-muted-foreground mt-2">
                Type any word or sentence to see the ASL signs
              </p>
            </div>
            <SignChatbot />
          </div>

          {/* Supported Gestures */}
          <div className="mt-12 max-w-4xl mx-auto text-center">
            <p className="text-muted-foreground">
              Supported gestures: ✊ Fist, 🖐️ Open Palm, ✌️ Peace, 👍 Thumbs Up, 👎 Thumbs Down, 
              🤟 Love, 🤘 Rock, 👌 OK, 👆 Pointing, 🤙 Y, and more ASL letters!
            </p>
          </div>
        </main>
      </div>
    </>
  );
};

export default Index;
