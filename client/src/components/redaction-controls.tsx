import { useRedaction } from "@/hooks/use-redaction";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Shield, Eye, EyeOff, User, Settings } from "lucide-react";

export default function RedactionControls() {
  const { 
    redactionEnabled, 
    userRole, 
    redactionOptions, 
    toggleRedaction, 
    updateUserRole 
  } = useRedaction();

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
      case 'manager':
        return 'bg-red-500 text-white';
      case 'senior_technician':
        return 'bg-orange-500 text-white';
      case 'technician':
        return 'bg-blue-500 text-white';
      case 'viewer':
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'manager':
        return 'Manager';
      case 'senior_technician':
        return 'Senior Techniker';
      case 'technician':
        return 'Techniker';
      case 'viewer':
      default:
        return 'Betrachter';
    }
  };

  return (
    <Card className="shadow-lg border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Shield className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">Datenschutz-Einstellungen</h3>
          </div>
          <Badge className={getRoleColor(userRole)}>
            <User className="w-4 h-4 mr-1" />
            {getRoleLabel(userRole)}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Redaction Toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            {redactionEnabled ? (
              <EyeOff className="w-5 h-5 text-green-600" />
            ) : (
              <Eye className="w-5 h-5 text-red-600" />
            )}
            <div>
              <div className="font-medium">Automatische Datenreduzierung</div>
              <div className="text-sm text-gray-600">
                Sensible Kundendaten automatisch verbergen
              </div>
            </div>
          </div>
          <Switch
            checked={redactionEnabled}
            onCheckedChange={toggleRedaction}
          />
        </div>

        {/* Role Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Benutzerrolle (bestimmt Sichtbarkeitsgrad)
          </label>
          <Select value={userRole} onValueChange={updateUserRole}>
            <SelectTrigger className="h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span>Administrator - Vollzugriff</span>
                </div>
              </SelectItem>
              <SelectItem value="manager">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded"></div>
                  <span>Manager - Vollzugriff</span>
                </div>
              </SelectItem>
              <SelectItem value="senior_technician">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-orange-500 rounded"></div>
                  <span>Senior Techniker - Namen sichtbar</span>
                </div>
              </SelectItem>
              <SelectItem value="technician">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded"></div>
                  <span>Techniker - Teilweise reduziert</span>
                </div>
              </SelectItem>
              <SelectItem value="viewer">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-gray-500 rounded"></div>
                  <span>Betrachter - Stark reduziert</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Current Redaction Status */}
        <div className="p-4 bg-blue-50 rounded-lg border">
          <div className="text-sm font-medium text-blue-800 mb-2">
            Aktuelle Datenschutz-Einstellungen:
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className={`p-2 rounded ${redactionOptions.redactCustomerNames ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              Kundennamen: {redactionOptions.redactCustomerNames ? 'Reduziert' : 'Sichtbar'}
            </div>
            <div className={`p-2 rounded ${redactionOptions.redactPhoneNumbers ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              Telefon: {redactionOptions.redactPhoneNumbers ? 'Reduziert' : 'Sichtbar'}
            </div>
            <div className={`p-2 rounded ${redactionOptions.redactEmailAddresses ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              E-Mail: {redactionOptions.redactEmailAddresses ? 'Reduziert' : 'Sichtbar'}
            </div>
            <div className={`p-2 rounded ${redactionOptions.redactNotes ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              Notizen: {redactionOptions.redactNotes ? 'Reduziert' : 'Sichtbar'}
            </div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="text-xs text-gray-600 p-3 bg-gray-100 rounded">
          <strong>Datenschutz-Hinweis:</strong> Diese Einstellungen gelten nur für die Anzeige in diesem Dashboard. 
          Vollständige Kundendaten bleiben in den Hauptsystemen (Intrexx, ServiceNow) verfügbar.
        </div>
      </CardContent>
    </Card>
  );
}