import { Hand } from "lucide-react";

interface GestureCardProps {
  letter: string;
  description: string;
  emoji?: string;
  isCommonWord?: boolean;
}

const GestureCard = ({ letter, description, emoji, isCommonWord }: GestureCardProps) => {
  return (
    <div className="group glass-card rounded-2xl p-6 shadow-card hover:shadow-glow transition-all duration-300 hover:-translate-y-1 cursor-pointer">
      <div className="flex items-start gap-4">
        <div 
          className={`w-16 h-16 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${
            isCommonWord 
              ? "bg-gradient-to-br from-purple to-purple-light" 
              : "bg-gradient-to-br from-teal to-teal-light"
          }`}
        >
          {emoji ? (
            <span className="text-3xl" role="img" aria-label={letter}>
              {emoji}
            </span>
          ) : isCommonWord ? (
            <Hand className="w-8 h-8 text-primary-foreground" />
          ) : (
            <span className="text-2xl font-bold text-primary-foreground">{letter}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-foreground mb-1 flex items-center gap-2">
            {isCommonWord ? letter : `Letter ${letter}`}
            {!emoji && (
              <span className="text-xs bg-secondary px-2 py-0.5 rounded-full text-secondary-foreground">
                ASL
              </span>
            )}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default GestureCard;
