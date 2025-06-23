import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Monitor, Smartphone, ArrowLeft } from "lucide-react";

export default function MobileNavigation() {
  const [location] = useLocation();
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50 md:hidden">
      <div className="grid grid-cols-2 gap-2 p-4">
        <Link href="/">
          <Button 
            variant={location === "/" ? "default" : "outline"}
            className="w-full flex items-center justify-center space-x-2"
          >
            <Monitor className="w-4 h-4" />
            <span>Desktop</span>
          </Button>
        </Link>
        
        <Link href="/mobile">
          <Button 
            variant={location === "/mobile" ? "default" : "outline"}
            className="w-full flex items-center justify-center space-x-2"
          >
            <Smartphone className="w-4 h-4" />
            <span>Mobile</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}