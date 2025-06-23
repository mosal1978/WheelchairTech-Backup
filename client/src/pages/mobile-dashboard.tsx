import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { RepairItem } from "@shared/schema";
import { statusLabels, statusColors } from "@shared/schema";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Phone, 
  Mail, 
  Search, 
  Clock, 
  User, 
  Wrench,
  CheckCircle,
  AlertTriangle,
  Package,
  Plus,
  Filter
} from "lucide-react";
import AddRmaDialog from "@/components/add-rma-dialog";
import QuickEntryDialog from "@/components/quick-entry-dialog";
import RmaStatusUpdate from "@/components/rma-status-update";
import MobileNavigation from "@/components/mobile-navigation";
import MobileStatusCard from "@/components/mobile-status-card";

export default function MobileDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTechnician, setFilterTechnician] = useState("all");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showQuickDialog, setShowQuickDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<RepairItem | null>(null);
  const [showStatusDialog, setShowStatusDialog] = useState(false);

  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/stats/daily"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-lg font-medium text-gray-600">Lade Dashboard...</div>
        </div>
      </div>
    );
  }

  // Filter items based on search and technician
  const filteredItems = repairItems.filter(item => {
    const matchesSearch = !searchQuery || 
      item.rmaNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.productModel.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTechnician = filterTechnician === "all" || 
      item.assignedTechnician === filterTechnician;
    
    return matchesSearch && matchesTechnician;
  });

  // Group items by status for mobile view
  const itemsByStatus = filteredItems.reduce((acc, item) => {
    const status = item.status;
    if (!acc[status]) acc[status] = [];
    acc[status].push(item);
    return acc;
  }, {} as Record<string, RepairItem[]>);



  // Get unique technicians for filter
  const technicians = Array.from(new Set(repairItems.map(item => item.assignedTechnician).filter(Boolean)));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-900">
              Techniker Dashboard
            </h1>
            <Button
              onClick={() => setShowQuickDialog(true)}
              size="sm"
              className="bg-green-600 hover:bg-green-700"
            >
              <Plus className="w-4 h-4 mr-1" />
              Schnell
            </Button>
          </div>
          
          {/* Search Bar */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="RMA, Kunde oder Modell suchen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-10 text-base"
            />
          </div>

          {/* Technician Filter */}
          <div className="flex space-x-2 overflow-x-auto pb-2">
            <Button
              variant={filterTechnician === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterTechnician("all")}
              className="whitespace-nowrap"
            >
              Alle
            </Button>
            {technicians.map(tech => (
              <Button
                key={tech}
                variant={filterTechnician === tech ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterTechnician(tech)}
                className="whitespace-nowrap text-xs"
              >
                {tech?.replace(' (Power)', '').replace(' (Manual/Empulse)', '') || 'Unbekannt'}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-4 py-4 bg-white border-b">
        <div className="grid grid-cols-4 gap-3">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats?.inProgress || 0}</div>
            <div className="text-xs text-gray-600">In Arbeit</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{filteredItems.filter(i => i.status === 'waiting_parts').length}</div>
            <div className="text-xs text-gray-600">Warten</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats?.completed || 0}</div>
            <div className="text-xs text-gray-600">Fertig</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {filteredItems.filter(i => i.priority === 'urgent' || i.priority === 'high').length}
            </div>
            <div className="text-xs text-gray-600">Eilig</div>
          </div>
        </div>
      </div>

      {/* Mobile Item List */}
      <div className="px-4 py-4 space-y-3">
        {filteredItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <div className="text-lg font-medium">Keine Aufträge gefunden</div>
            <div className="text-sm">Versuchen Sie andere Suchbegriffe</div>
          </div>
        ) : (
          filteredItems.map((item) => (
            <MobileStatusCard
              key={item.id}
              item={item}
              onClick={() => {
                setSelectedItem(item);
                setShowStatusDialog(true);
              }}
            />
          ))
        )}
      </div>

      {/* Dialogs */}
      <QuickEntryDialog 
        open={showQuickDialog} 
        onOpenChange={setShowQuickDialog}
      />

      <AddRmaDialog 
        open={showAddDialog} 
        onOpenChange={setShowAddDialog}
      />
      
      <RmaStatusUpdate
        item={selectedItem}
        open={showStatusDialog}
        onOpenChange={setShowStatusDialog}
      />

      {/* Mobile Navigation */}
      <MobileNavigation />
      
      {/* Bottom Padding for Navigation */}
      <div className="h-20 md:hidden"></div>
    </div>
  );
}