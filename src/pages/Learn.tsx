import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Search, BookOpen, MessageCircle, Hand } from "lucide-react";
import Header from "@/components/Header";
import GestureCard from "@/components/GestureCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ASL_ALPHABET = [
  { letter: "A", description: "Make a fist with your thumb resting against the side of your index finger." },
  { letter: "B", description: "Hold your hand flat with fingers together and thumb tucked across your palm." },
  { letter: "C", description: "Curve your hand like you're holding a cup, with all fingers together." },
  { letter: "D", description: "Touch your thumb to your middle, ring, and pinky fingers while pointing your index finger up." },
  { letter: "E", description: "Curl all your fingers down and tuck your thumb underneath them." },
  { letter: "F", description: "Touch your thumb to your index finger in a circle, with other fingers extended up." },
  { letter: "G", description: "Point your index finger and thumb sideways, parallel to each other." },
  { letter: "H", description: "Point your index and middle fingers sideways together." },
  { letter: "I", description: "Make a fist with only your pinky finger extended upward." },
  { letter: "J", description: "Make the 'I' sign and trace a 'J' shape in the air with your pinky." },
  { letter: "K", description: "Point your index and middle fingers up in a V, with your thumb between them." },
  { letter: "L", description: "Extend your thumb and index finger to form an 'L' shape." },
  { letter: "M", description: "Make a fist with your thumb tucked under your first three fingers." },
  { letter: "N", description: "Make a fist with your thumb tucked under your first two fingers." },
  { letter: "O", description: "Curve all fingers to meet your thumb, forming an 'O' shape." },
  { letter: "P", description: "Point your index and middle fingers down with thumb between, like a 'K' pointing down." },
  { letter: "Q", description: "Point your index finger and thumb down, like a 'G' pointing down." },
  { letter: "R", description: "Cross your index finger over your middle finger." },
  { letter: "S", description: "Make a fist with your thumb wrapped over your fingers." },
  { letter: "T", description: "Make a fist with your thumb tucked between your index and middle fingers." },
  { letter: "U", description: "Hold your index and middle fingers up together, pointing upward." },
  { letter: "V", description: "Make a peace sign with your index and middle fingers spread apart." },
  { letter: "W", description: "Hold up your index, middle, and ring fingers spread apart." },
  { letter: "X", description: "Make a fist with your index finger bent like a hook." },
  { letter: "Y", description: "Extend your thumb and pinky finger out, keeping other fingers in a fist." },
  { letter: "Z", description: "Point your index finger and trace a 'Z' shape in the air." },
];

const COMMON_WORDS = [
  { letter: "HELLO", description: "Open your hand flat and wave it side to side near your forehead, like a salute." },
  { letter: "THANK_YOU", description: "Touch your fingers to your chin and move your hand forward and down." },
  { letter: "PLEASE", description: "Place your flat hand on your chest and move it in a circular motion." },
  { letter: "SORRY", description: "Make a fist and rub it in a circle on your chest." },
  { letter: "YES", description: "Make a fist and nod it up and down, like a nodding head." },
  { letter: "NO", description: "Extend your index and middle finger and snap them to your thumb." },
  { letter: "HELP", description: "Place your fist on your flat palm and lift both hands upward." },
  { letter: "LOVE", description: "Cross your arms over your chest, with fists near your shoulders." },
  { letter: "STOP", description: "Hold your flat hand with palm facing outward, like a stop signal." },
];

const Learn = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"alphabet" | "words">("alphabet");

  const filteredAlphabet = ASL_ALPHABET.filter(
    (item) =>
      item.letter.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredWords = COMMON_WORDS.filter(
    (item) =>
      item.letter.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Helmet>
        <title>Learn ASL Signs - SignSpeak Gesture Library</title>
        <meta
          name="description"
          content="Learn American Sign Language with our comprehensive gesture library. Master the ASL alphabet and common words with detailed instructions."
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Header />

        <main className="container mx-auto px-4 pt-24 pb-12">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-4">
              <BookOpen className="w-4 h-4" />
              Gesture Library
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
              Learn <span className="gradient-text">Sign Language</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Master the American Sign Language alphabet and common words.
              Each gesture includes detailed instructions to help you communicate effectively.
            </p>
          </div>

          {/* Search and Tabs */}
          <div className="max-w-4xl mx-auto mb-8 space-y-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search signs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-lg rounded-xl"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant={activeTab === "alphabet" ? "default" : "outline"}
                onClick={() => setActiveTab("alphabet")}
                className="gap-2 flex-1 sm:flex-none"
              >
                <Hand className="w-4 h-4" />
                Alphabet (A-Z)
              </Button>
              <Button
                variant={activeTab === "words" ? "default" : "outline"}
                onClick={() => setActiveTab("words")}
                className="gap-2 flex-1 sm:flex-none"
              >
                <MessageCircle className="w-4 h-4" />
                Common Words
              </Button>
            </div>
          </div>

          {/* Gesture Grid */}
          <div className="max-w-6xl mx-auto">
            {activeTab === "alphabet" ? (
              <>
                <h2 className="text-xl font-semibold mb-6 text-foreground">
                  ASL Alphabet ({filteredAlphabet.length} signs)
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredAlphabet.map((item, index) => (
                    <div
                      key={item.letter}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 0.03}s` }}
                    >
                      <GestureCard
                        letter={item.letter}
                        description={item.description}
                      />
                    </div>
                  ))}
                </div>
                {filteredAlphabet.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      No alphabet signs found matching "{searchQuery}"
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold mb-6 text-foreground">
                  Common Words & Phrases ({filteredWords.length} signs)
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredWords.map((item, index) => (
                    <div
                      key={item.letter}
                      className="animate-fade-in"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <GestureCard
                        letter={item.letter}
                        description={item.description}
                        isCommonWord
                      />
                    </div>
                  ))}
                </div>
                {filteredWords.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">
                      No word signs found matching "{searchQuery}"
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Tips Section */}
          <div className="max-w-4xl mx-auto mt-16 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <div className="gradient-border p-8 rounded-2xl">
              <h2 className="text-2xl font-bold mb-6 gradient-text">Tips for Learning</h2>
              <div className="grid sm:grid-cols-2 gap-6">
                {[
                  {
                    title: "Practice Daily",
                    description: "Spend at least 15 minutes each day practicing signs to build muscle memory.",
                  },
                  {
                    title: "Use a Mirror",
                    description: "Practice in front of a mirror to see how your signs look to others.",
                  },
                  {
                    title: "Start Simple",
                    description: "Master the alphabet first before moving on to words and phrases.",
                  },
                  {
                    title: "Be Patient",
                    description: "Learning any language takes time. Celebrate small victories!",
                  },
                ].map((tip, index) => (
                  <div key={index}>
                    <h3 className="font-semibold text-foreground mb-1">{tip.title}</h3>
                    <p className="text-sm text-muted-foreground">{tip.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default Learn;
