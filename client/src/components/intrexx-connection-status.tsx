import { useIntrexx } from "@/hooks/use-intrexx";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { 
  Cloud, 
  CloudOff, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Database,
  Settings
} from "lucide-react";

export default function IntrexxConnectionStatus() {
  const {
    isConnected,
    connectionError,
    connectionStatus,
    isTestingConnection,
    isIntrexxEnabled,
    setIsIntrexxEnabled,
    refetchConnection,
  } = useIntrexx();

  const getStatusIcon = () => {
    if (isTestingConnection) {
      return <RefreshCw className="w-5 h-5 animate-spin text-blue-500" />;
    }
    
    if (!isIntrexxEnabled) {
      return <CloudOff className="w-5 h-5 text-gray-500" />;
    }
    
    if (isConnected) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    
    if (connectionError) {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
    
    return <AlertTriangle className="w-5 h-5 text-orange-500" />;
  };

  const getStatusColor = () => {
    if (!isIntrexxEnabled) return 'bg-gray-500';
    if (isConnected) return 'bg-green-500';
    if (connectionError) return 'bg-red-500';
    return 'bg-orange-500';
  };

  const getStatusText = () => {
    if (!isIntrexxEnabled) return 'Deaktiviert';
    if (isTestingConnection) return 'Teste Verbindung...';
    if (isConnected) return 'Verbunden';
    if (connectionError) return 'Verbindungsfehler';
    return 'Unbekannt';
  };

  return (
    <Card className="shadow-lg border-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Database className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-bold text-gray-900">Intrexx Integration</h3>
          </div>
          <div className="flex items-center space-x-3">
            <Badge className={`${getStatusColor()} text-white text-sm px-3 py-1`}>
              {getStatusIcon()}
              <span className="ml-2">{getStatusText()}</span>
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Integration Toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <Cloud className="w-5 h-5 text-blue-600" />
            <div>
              <div className="font-medium">Intrexx Datenaustausch</div>
              <div className="text-sm text-gray-600">
                Echte Kundendaten aus Intrexx laden
              </div>
            </div>
          </div>
          <Switch
            checked={isIntrexxEnabled}
            onCheckedChange={setIsIntrexxEnabled}
          />
        </div>

        {/* Connection Details */}
        {isIntrexxEnabled && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Verbindungsstatus:</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon()}
                <span className="text-sm text-gray-600">{getStatusText()}</span>
              </div>
            </div>

            {connectionStatus?.message && (
              <div className="p-3 bg-blue-50 rounded border">
                <div className="text-sm text-blue-800">
                  {connectionStatus.message}
                </div>
                {connectionStatus.timestamp && (
                  <div className="text-xs text-blue-600 mt-1">
                    Letzte Prüfung: {new Date(connectionStatus.timestamp).toLocaleString('de-DE')}
                  </div>
                )}
              </div>
            )}

            {/* Test Connection Button */}
            <Button
              onClick={() => refetchConnection()}
              disabled={isTestingConnection}
              variant="outline"
              size="sm"
              className="w-full"
            >
              {isTestingConnection ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Settings className="w-4 h-4 mr-2" />
              )}
              Verbindung testen
            </Button>
          </div>
        )}

        {/* Configuration Hint */}
        <div className="text-xs text-gray-600 p-3 bg-gray-100 rounded">
          <strong>Konfiguration:</strong> Intrexx-Verbindungsdaten werden über Umgebungsvariablen 
          (INTREXX_BASE_URL, INTREXX_API_KEY, INTREXX_USERNAME, INTREXX_PASSWORD) konfiguriert.
        </div>

        {/* Features when connected */}
        {isConnected && isIntrexxEnabled && (
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-sm font-medium text-green-800 mb-2">
              Verfügbare Intrexx-Funktionen:
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <div className="flex items-center text-green-700">
                <CheckCircle className="w-3 h-3 mr-2" />
                Kundendaten automatisch laden
              </div>
              <div className="flex items-center text-green-700">
                <CheckCircle className="w-3 h-3 mr-2" />
                Reparaturaufträge synchronisieren
              </div>
              <div className="flex items-center text-green-700">
                <CheckCircle className="w-3 h-3 mr-2" />
                Status-Updates an Intrexx senden
              </div>
              <div className="flex items-center text-green-700">
                <CheckCircle className="w-3 h-3 mr-2" />
                Echtzeit-Datenaustausch
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}