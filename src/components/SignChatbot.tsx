import { useState } from "react";
import { Send, MessageCircle, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

const ASL_SIGNS: Record<string, { description: string; emoji: string }> = {
  A: { description: "Closed fist with thumb beside", emoji: "✊" },
  B: { description: "Flat hand, fingers together", emoji: "🖐️" },
  C: { description: "Curved hand like a cup", emoji: "🤲" },
  D: { description: "Index up, others touch thumb", emoji: "☝️" },
  E: { description: "Fingers curled, thumb tucked", emoji: "✊" },
  F: { description: "Circle with thumb & index", emoji: "👌" },
  G: { description: "Index & thumb pointing sideways", emoji: "👉" },
  H: { description: "Index & middle pointing sideways", emoji: "✌️" },
  I: { description: "Pinky up, fist closed", emoji: "🤙" },
  J: { description: "Pinky up, trace J in air", emoji: "🤙" },
  K: { description: "Index & middle up, thumb between", emoji: "✌️" },
  L: { description: "L shape with thumb & index", emoji: "🤟" },
  M: { description: "Thumb under 3 fingers", emoji: "✊" },
  N: { description: "Thumb under 2 fingers", emoji: "✊" },
  O: { description: "All fingers curved to thumb", emoji: "👌" },
  P: { description: "K pointing down", emoji: "👇" },
  Q: { description: "G pointing down", emoji: "👇" },
  R: { description: "Crossed index & middle", emoji: "🤞" },
  S: { description: "Fist with thumb over fingers", emoji: "✊" },
  T: { description: "Thumb between index & middle", emoji: "✊" },
  U: { description: "Index & middle together up", emoji: "✌️" },
  V: { description: "Victory/peace sign", emoji: "✌️" },
  W: { description: "Three fingers up spread", emoji: "🖖" },
  X: { description: "Index finger bent like hook", emoji: "☝️" },
  Y: { description: "Thumb & pinky out", emoji: "🤙" },
  Z: { description: "Trace Z with index finger", emoji: "☝️" },
  HELLO: { description: "Wave hand near forehead", emoji: "👋" },
  "THANK YOU": { description: "Touch chin, move forward", emoji: "🙏" },
  PLEASE: { description: "Circle on chest", emoji: "🙏" },
  SORRY: { description: "Fist circles on chest", emoji: "😔" },
  YES: { description: "Fist nods up and down", emoji: "👍" },
  NO: { description: "Snap fingers together", emoji: "👎" },
  HELP: { description: "Fist on palm, lift up", emoji: "🆘" },
  LOVE: { description: "Arms crossed on chest", emoji: "❤️" },
  STOP: { description: "Palm facing out", emoji: "✋" },
  FRIEND: { description: "Hook index fingers", emoji: "🤝" },
  FAMILY: { description: "F shapes in circle", emoji: "👨‍👩‍👧‍👦" },
  WATER: { description: "W taps chin twice", emoji: "💧" },
  " ": { description: "Pause between words", emoji: "➖" },
};

interface Message {
  id: string;
  type: "user" | "bot";
  text: string;
  signs?: { char: string; emoji: string; description: string }[];
}

const SignChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      type: "bot",
      text: "Hi! 👋 Type any sentence and I'll show you how to sign it in ASL!",
    },
  ]);
  const [input, setInput] = useState("");

  const parseTextToSigns = (text: string) => {
    const upperText = text.toUpperCase();
    const signs: { char: string; emoji: string; description: string }[] = [];

    // First check for common words/phrases
    const words = upperText.split(/\s+/);
    
    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      
      // Check if it's a known phrase
      if (ASL_SIGNS[word]) {
        signs.push({
          char: word,
          emoji: ASL_SIGNS[word].emoji,
          description: ASL_SIGNS[word].description,
        });
      } else {
        // Spell out the word letter by letter
        for (const char of word) {
          if (ASL_SIGNS[char]) {
            signs.push({
              char,
              emoji: ASL_SIGNS[char].emoji,
              description: ASL_SIGNS[char].description,
            });
          }
        }
      }
      
      // Add space between words (except last word)
      if (i < words.length - 1) {
        signs.push({
          char: " ",
          emoji: "➖",
          description: "Pause between words",
        });
      }
    }

    return signs;
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      text: input,
    };

    const signs = parseTextToSigns(input);
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: "bot",
      text: `Here's how to sign "${input}":`,
      signs,
    };

    setMessages((prev) => [...prev, userMessage, botMessage]);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-[500px]">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal to-purple p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-background/20 flex items-center justify-center">
          <MessageCircle className="w-5 h-5 text-primary-foreground" />
        </div>
        <div>
          <h3 className="font-semibold text-primary-foreground">Sign Language Assistant</h3>
          <p className="text-xs text-primary-foreground/80">Type to see ASL signs</p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3 ${
                  msg.type === "user"
                    ? "bg-primary text-primary-foreground rounded-br-sm"
                    : "bg-secondary text-secondary-foreground rounded-bl-sm"
                }`}
              >
                <p className="text-sm">{msg.text}</p>
                
                {msg.signs && msg.signs.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      {msg.signs.map((sign, idx) => (
                        <div
                          key={idx}
                          className="bg-background/50 rounded-xl p-2 text-center min-w-[50px] group relative"
                        >
                          <span className="text-2xl">{sign.emoji}</span>
                          <p className="text-xs font-medium mt-1 text-foreground">
                            {sign.char === " " ? "•" : sign.char}
                          </p>
                          {/* Tooltip */}
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-foreground text-background text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                            {sign.description}
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      💡 Hover over each sign to see instructions
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-border bg-background/50">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a word or sentence..."
            className="flex-1"
          />
          <Button onClick={handleSend} size="icon" className="shrink-0">
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Try: "Hello", "Thank you", "I love you", or any word!
        </p>
      </div>
    </div>
  );
};

export default SignChatbot;
