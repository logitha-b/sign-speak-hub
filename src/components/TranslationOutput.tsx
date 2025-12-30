import { Volume2, VolumeX, Trash2, Space, Delete, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TranslationOutputProps {
  currentGesture: string | null;
  translatedText: string;
  isAudioEnabled: boolean;
  isSpeaking: boolean;
  onToggleAudio: () => void;
  onClear: () => void;
  onAddSpace: () => void;
  onBackspace: () => void;
  onSpeak: (text: string) => void;
}

const TranslationOutput = ({
  currentGesture,
  translatedText,
  isAudioEnabled,
  isSpeaking,
  onToggleAudio,
  onClear,
  onAddSpace,
  onBackspace,
  onSpeak,
}: TranslationOutputProps) => {
  return (
    <div className="space-y-4">
      {/* Current Gesture Detection */}
      <div className="glass-card rounded-2xl p-6 shadow-card">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-coral to-coral-light flex items-center justify-center">
            <Hand className="w-5 h-5 text-accent-foreground" />
          </div>
          <h3 className="font-semibold text-foreground">Detected Gesture</h3>
        </div>
        <div className="min-h-[60px] flex items-center justify-center">
          {currentGesture ? (
            <div className="text-center animate-scale-in">
              <span className="text-4xl font-bold gradient-text">
                {currentGesture}
              </span>
              <p className="text-sm text-muted-foreground mt-1">
                Hold steady to add to translation
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-center">
              Show a sign to the camera...
            </p>
          )}
        </div>
      </div>

      {/* Translated Text */}
      <div className="glass-card rounded-2xl p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">Translation</h3>
          <div className="flex items-center gap-2">
            <Button
              variant={isAudioEnabled ? "gradient" : "outline"}
              size="sm"
              onClick={onToggleAudio}
              className="gap-2"
            >
              {isAudioEnabled ? (
                <>
                  <Volume2 className={`w-4 h-4 ${isSpeaking ? "animate-pulse" : ""}`} />
                  Audio On
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  Audio Off
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="min-h-[120px] bg-muted/50 rounded-xl p-4 mb-4">
          {translatedText ? (
            <p className="text-xl font-medium text-foreground leading-relaxed">
              {translatedText}
              <span className="animate-pulse text-primary">|</span>
            </p>
          ) : (
            <p className="text-muted-foreground italic">
              Your translated text will appear here...
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onAddSpace}
            className="gap-2"
          >
            <Space className="w-4 h-4" />
            Space
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={onBackspace}
            className="gap-2"
          >
            <Delete className="w-4 h-4" />
            Backspace
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="gap-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </Button>
          {translatedText && (
            <Button
              variant="coral"
              size="sm"
              onClick={() => onSpeak(translatedText)}
              className="gap-2 ml-auto"
            >
              <Volume2 className="w-4 h-4" />
              Read Aloud
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TranslationOutput;
