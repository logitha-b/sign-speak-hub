import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Hand, BookOpen, Home } from "lucide-react";

const Header = () => {
  const location = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal to-purple flex items-center justify-center shadow-soft group-hover:shadow-glow transition-all duration-300">
              <Hand className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold gradient-text">SignSpeak</span>
          </Link>

          <nav className="flex items-center gap-2">
            <Link to="/">
              <Button
                variant={location.pathname === "/" ? "default" : "ghost"}
                size="sm"
                className="gap-2"
              >
                <Home className="w-4 h-4" />
                Translate
              </Button>
            </Link>
            <Link to="/learn">
              <Button
                variant={location.pathname === "/learn" ? "default" : "ghost"}
                size="sm"
                className="gap-2"
              >
                <BookOpen className="w-4 h-4" />
                Learn Signs
              </Button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
