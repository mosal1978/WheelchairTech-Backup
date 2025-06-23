import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import type { RepairItem } from "@shared/schema";
import Header from "@/components/header";
import DashboardStats from "@/components/dashboard-stats";
import AdvancedProductCategory from "@/components/advanced-product-category";
import InteractiveWorkflowBoard from "@/components/interactive-workflow-board";
import EnhancedWeeklyOverview from "@/components/enhanced-weekly-overview";
import AdvancedQuickActions from "@/components/advanced-quick-actions";
import ViewToggle from "@/components/view-toggle";
import VisualBoard from "@/components/visual-board";
import ChartsView from "@/components/charts-view";
import EnhancedActionButtons from "@/components/enhanced-action-buttons";
import SimpleDashboard from "@/components/simple-dashboard";
import TeamOverviewDashboard from "@/components/team-overview-dashboard";
import TechnicianWorkloadDisplay from "@/components/technician-workload-display";
import RedactionControls from "@/components/redaction-controls";
import IntrexxConnectionStatus from "@/components/intrexx-connection-status";
import MobileNavigation from "@/components/mobile-navigation";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<"detailed" | "visual" | "charts">("visual");
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();

  // Check if mobile device and redirect
  useEffect(() => {
    const isMobile = window.innerWidth <= 768 || /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) {
      setLocation("/mobile");
    }
  }, [setLocation]);

  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });

  const { data: dailyStats } = useQuery({
    queryKey: ["/api/stats/daily"],
  });

  // Filter items based on search query
  const filteredItems = searchQuery
    ? repairItems.filter(
        (item) =>
          item.rmaNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.productModel.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.customerName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : repairItems;

  const manualItems = filteredItems.filter((item) => item.productType === "manual");
  const powerItems = filteredItems.filter((item) => item.productType === "power");
  const empulseItems = filteredItems.filter((item) => item.productType === "empulse");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Lade Dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        <DashboardStats stats={dailyStats} />
        
        <ViewToggle currentView={currentView} onViewChange={setCurrentView} />
        
        <EnhancedActionButtons />

        {currentView === "detailed" && (
          <>
            {/* Interactive Workflow Board */}
            <InteractiveWorkflowBoard productType="all" />
            
            {/* Product Categories */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <AdvancedProductCategory
                type="manual"
                title="Manuelle Rollstühle"
                icon="wheelchair"
                items={manualItems}
                iconColor="text-white"
                bgColor="bg-blue-100"
              />
              
              <AdvancedProductCategory
                type="power"
                title="Elektro-Rollstühle"
                icon="battery-full"
                items={powerItems}
                iconColor="text-white"
                bgColor="bg-purple-100"
              />
              
              <AdvancedProductCategory
                type="empulse"
                title="Empulse Produkte"
                icon="bolt"
                items={empulseItems}
                iconColor="text-white"
                bgColor="bg-green-100"
              />
            </div>
            
            <EnhancedWeeklyOverview />
            <AdvancedQuickActions />
          </>
        )}

        {currentView === "visual" && <TeamOverviewDashboard />}

        {currentView === "charts" && <ChartsView />}

        {/* Mobile Navigation */}
        <MobileNavigation />
      </div>
    </div>
  );
}
