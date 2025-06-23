import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, Grid, BarChart3 } from "lucide-react";

interface ViewToggleProps {
  currentView: "detailed" | "visual" | "charts";
  onViewChange: (view: "detailed" | "visual" | "charts") => void;
}

export default function ViewToggle({ currentView, onViewChange }: ViewToggleProps) {
  return (
    <Card className="shadow-lg border-0 mb-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-center space-x-4">
          <span className="text-sm font-medium text-gray-700">Ansicht wählen:</span>
          
          <div className="flex bg-gray-100 rounded-lg p-1">
            <Button
              variant={currentView === "detailed" ? "default" : "ghost"}
              size="sm"
              onClick={() => onViewChange("detailed")}
              className={`flex items-center space-x-2 ${
                currentView === "detailed" 
                  ? "bg-white shadow-sm text-blue-600" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Grid className="w-4 h-4" />
              <span>Alle Details</span>
            </Button>
            
            <Button
              variant={currentView === "visual" ? "default" : "ghost"}
              size="sm"
              onClick={() => onViewChange("visual")}
              className={`flex items-center space-x-2 ${
                currentView === "visual" 
                  ? "bg-white shadow-sm text-green-600" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Einfache Ansicht</span>
            </Button>

            <Button
              variant={currentView === "charts" ? "default" : "ghost"}
              size="sm"
              onClick={() => onViewChange("charts")}
              className={`flex items-center space-x-2 ${
                currentView === "charts" 
                  ? "bg-white shadow-sm text-purple-600" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Diagramme</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}