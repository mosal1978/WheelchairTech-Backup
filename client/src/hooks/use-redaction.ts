import { useState, useEffect } from 'react';
import type { RedactionOptions } from '@shared/redaction';

// Hook to manage redaction settings on the frontend
export function useRedaction() {
  const [redactionEnabled, setRedactionEnabled] = useState(true);
  const [userRole, setUserRole] = useState<string>('technician');
  const [redactionOptions, setRedactionOptions] = useState<RedactionOptions>({
    redactCustomerNames: true,
    redactPhoneNumbers: true,
    redactEmailAddresses: true,
    redactAddresses: true,
    redactNotes: false,
    showPartialInfo: true,
  });

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('redactionSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setRedactionEnabled(settings.enabled ?? true);
      setUserRole(settings.userRole ?? 'technician');
      setRedactionOptions(settings.options ?? redactionOptions);
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = (enabled: boolean, role: string, options: RedactionOptions) => {
    const settings = {
      enabled,
      userRole: role,
      options,
    };
    localStorage.setItem('redactionSettings', JSON.stringify(settings));
    setRedactionEnabled(enabled);
    setUserRole(role);
    setRedactionOptions(options);
  };

  // Toggle redaction on/off
  const toggleRedaction = () => {
    const newEnabled = !redactionEnabled;
    saveSettings(newEnabled, userRole, redactionOptions);
  };

  // Update user role
  const updateUserRole = (role: string) => {
    // Update redaction options based on role
    let newOptions: RedactionOptions;
    switch (role) {
      case 'admin':
      case 'manager':
        newOptions = {
          redactCustomerNames: false,
          redactPhoneNumbers: false,
          redactEmailAddresses: false,
          redactAddresses: false,
          redactNotes: false,
          showPartialInfo: true,
        };
        break;
      
      case 'senior_technician':
        newOptions = {
          redactCustomerNames: false,
          redactPhoneNumbers: true,
          redactEmailAddresses: true,
          redactAddresses: true,
          redactNotes: false,
          showPartialInfo: true,
        };
        break;
      
      case 'technician':
        newOptions = {
          redactCustomerNames: true,
          redactPhoneNumbers: true,
          redactEmailAddresses: true,
          redactAddresses: true,
          redactNotes: false,
          showPartialInfo: true,
        };
        break;
      
      case 'viewer':
      default:
        newOptions = {
          redactCustomerNames: true,
          redactPhoneNumbers: true,
          redactEmailAddresses: true,
          redactAddresses: true,
          redactNotes: true,
          showPartialInfo: false,
        };
        break;
    }
    
    saveSettings(redactionEnabled, role, newOptions);
  };

  return {
    redactionEnabled,
    userRole,
    redactionOptions,
    toggleRedaction,
    updateUserRole,
    saveSettings,
  };
}