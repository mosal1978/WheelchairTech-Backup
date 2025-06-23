import { Search, Accessibility, Calendar, User } from "lucide-react";
import { Input } from "@/components/ui/input";

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function Header({ searchQuery, onSearchChange }: HeaderProps) {
  const currentDate = new Date().toLocaleDateString("de-DE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <Accessibility className="text-sunrise-blue text-2xl" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Sunrise Medical Service</h1>
                <p className="text-sm text-gray-500">Malsch Servicezentrum</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Input
                type="text"
                placeholder="RMA suchen..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-64 pl-10 pr-4 py-2 focus:ring-2 focus:ring-sunrise-blue focus:border-transparent"
              />
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            </div>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4 text-sunrise-blue" />
              <span>{currentDate}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-sunrise-blue rounded-full flex items-center justify-center text-white text-sm font-medium">
                <User className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium text-gray-700">Max Techniker</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
