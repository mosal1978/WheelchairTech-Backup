import { useRedaction } from "@/hooks/use-redaction";
import { Badge } from "@/components/ui/badge";
import { Shield, Eye, EyeOff } from "lucide-react";

interface PrivacyIndicatorProps {
  size?: "sm" | "lg";
  showLabel?: boolean;
}

export default function PrivacyIndicator({ size = "sm", showLabel = true }: PrivacyIndicatorProps) {
  const { redactionEnabled, userRole } = useRedaction();

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
      case 'manager':
        return 'bg-red-500';
      case 'senior_technician':
        return 'bg-orange-500';
      case 'technician':
        return 'bg-blue-500';
      case 'viewer':
      default:
        return 'bg-gray-500';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Admin';
      case 'manager':
        return 'Manager';
      case 'senior_technician':
        return 'Senior';
      case 'technician':
        return 'Tech';
      case 'viewer':
      default:
        return 'View';
    }
  };

  const iconSize = size === "lg" ? "w-5 h-5" : "w-4 h-4";
  const badgeSize = size === "lg" ? "text-sm px-3 py-1" : "text-xs px-2 py-1";

  return (
    <div className="flex items-center space-x-2">
      <Badge className={`${getRoleColor(userRole)} text-white ${badgeSize}`}>
        <Shield className={`${iconSize} mr-1`} />
        {getRoleLabel(userRole)}
      </Badge>
      
      {showLabel && (
        <Badge 
          variant={redactionEnabled ? "default" : "destructive"}
          className={badgeSize}
        >
          {redactionEnabled ? (
            <EyeOff className={`${iconSize} mr-1`} />
          ) : (
            <Eye className={`${iconSize} mr-1`} />
          )}
          {redactionEnabled ? "Geschützt" : "Ungeschützt"}
        </Badge>
      )}
    </div>
  );
}