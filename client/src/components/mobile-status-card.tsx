import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { RepairItem } from "@shared/schema";
import { statusLabels, statusColors } from "@shared/schema";
import { 
  Phone, 
  Mail, 
  User, 
  Clock, 
  Wrench,
  CheckCircle,
  AlertTriangle,
  Package 
} from "lucide-react";

interface MobileStatusCardProps {
  item: RepairItem;
  onClick: () => void;
}

export default function MobileStatusCard({ item, onClick }: MobileStatusCardProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'received': return <Package className="w-4 h-4" />;
      case 'in_progress': return <Wrench className="w-4 h-4" />;
      case 'waiting_parts': return <Clock className="w-4 h-4" />;
      case 'disinfected': return <CheckCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'shipped': return <Mail className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-red-500 bg-red-50';
      case 'high': return 'border-l-orange-500 bg-orange-50';
      case 'normal': return 'border-l-blue-500 bg-blue-50';
      case 'low': return 'border-l-gray-500 bg-gray-50';
      default: return 'border-l-blue-500 bg-blue-50';
    }
  };

  return (
    <Card 
      className={`border-l-4 ${getPriorityColor(item.priority)} shadow-sm hover:shadow-md transition-shadow cursor-pointer`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        {/* Header Row */}
        <div className="flex items-center justify-between mb-3">
          <div className="font-bold text-lg text-gray-900">
            {item.rmaNumber}
          </div>
          <Badge 
            className={`${statusColors[item.status] || 'bg-gray-500'} text-white text-xs px-2 py-1`}
          >
            <div className="flex items-center space-x-1">
              {getStatusIcon(item.status)}
              <span>{statusLabels[item.status]}</span>
            </div>
          </Badge>
        </div>

        {/* Customer & Product */}
        <div className="space-y-2 mb-3">
          <div className="flex items-center text-gray-700">
            <User className="w-4 h-4 mr-2 text-blue-600" />
            <span className="font-medium">{item.customerName}</span>
          </div>
          <div className="text-sm text-gray-600 pl-6">
            {item.productModel}
          </div>
        </div>

        {/* Technician & Time */}
        <div className="flex items-center justify-between mb-3 text-sm">
          <div className="flex items-center text-gray-600">
            <Wrench className="w-4 h-4 mr-1" />
            <span>{item.assignedTechnician?.replace(' (Power)', '').replace(' (Manual/Empulse)', '')}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Clock className="w-4 h-4 mr-1" />
            <span>{item.estimatedHours}h</span>
          </div>
        </div>

        {/* Priority Badge */}
        {(item.priority === 'urgent' || item.priority === 'high') && (
          <div className="flex items-center mb-3">
            <AlertTriangle className="w-4 h-4 mr-1 text-red-500" />
            <span className="text-red-600 text-sm font-medium">
              {item.priority === 'urgent' ? 'EILIG' : 'HOCH'}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs h-9"
            onClick={(e) => {
              e.stopPropagation();
              item.customerPhone && window.open(`tel:${item.customerPhone}`);
            }}
            disabled={!item.customerPhone}
          >
            <Phone className="w-3 h-3 mr-1" />
            Anruf
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs h-9"
            onClick={(e) => {
              e.stopPropagation();
              item.customerEmail && window.open(`mailto:${item.customerEmail}?subject=RMA ${item.rmaNumber}`);
            }}
            disabled={!item.customerEmail}
          >
            <Mail className="w-3 h-3 mr-1" />
            E-Mail
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}