// Automatic redaction utilities for sensitive information

export interface RedactionOptions {
  redactCustomerNames?: boolean;
  redactPhoneNumbers?: boolean;
  redactEmailAddresses?: boolean;
  redactAddresses?: boolean;
  redactNotes?: boolean;
  showPartialInfo?: boolean;
}

export const defaultRedactionOptions: RedactionOptions = {
  redactCustomerNames: true,
  redactPhoneNumbers: true,
  redactEmailAddresses: true,
  redactAddresses: true,
  redactNotes: false,
  showPartialInfo: true,
};

// Redact customer name - show first letter and last letter
export function redactCustomerName(name: string, showPartial: boolean = true): string {
  if (!name || name.length === 0) return name;
  
  if (!showPartial) {
    return "[KUNDE]";
  }
  
  if (name.length <= 2) {
    return name.charAt(0) + "*";
  }
  
  const words = name.split(' ');
  if (words.length === 1) {
    return name.charAt(0) + "*".repeat(name.length - 2) + name.charAt(name.length - 1);
  }
  
  // For multiple words, redact middle parts
  return words.map(word => {
    if (word.length <= 2) return word;
    return word.charAt(0) + "*".repeat(word.length - 2) + word.charAt(word.length - 1);
  }).join(' ');
}

// Redact phone number - show only area code
export function redactPhoneNumber(phone: string, showPartial: boolean = true): string {
  if (!phone || phone.length === 0) return phone;
  
  if (!showPartial) {
    return "[TELEFON]";
  }
  
  // Extract area code (first 4-5 digits including 0)
  const areaCodeMatch = phone.match(/^(\d{4,5})/);
  if (areaCodeMatch) {
    return areaCodeMatch[1] + "-*****";
  }
  
  return phone.substring(0, 4) + "*".repeat(Math.max(0, phone.length - 4));
}

// Redact email address - show domain only
export function redactEmailAddress(email: string, showPartial: boolean = true): string {
  if (!email || email.length === 0) return email;
  
  if (!showPartial) {
    return "[E-MAIL]";
  }
  
  const atIndex = email.indexOf('@');
  if (atIndex === -1) {
    return "*".repeat(email.length);
  }
  
  const domain = email.substring(atIndex);
  return "***" + domain;
}

// Redact sensitive content in notes
export function redactNotes(notes: string, showPartial: boolean = true): string {
  if (!notes || notes.length === 0) return notes;
  
  if (!showPartial) {
    return "[NOTIZEN REDACTED]";
  }
  
  // Pattern to match potential sensitive information
  let redacted = notes;
  
  // Redact phone numbers in notes
  redacted = redacted.replace(/\b\d{4,5}[-\s]?\d{5,7}\b/g, "[TELEFON]");
  
  // Redact email addresses in notes
  redacted = redacted.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, "[E-MAIL]");
  
  // Redact potential names (capitalized words that might be names)
  redacted = redacted.replace(/\b[A-Z][a-z]+ [A-Z][a-z]+\b/g, "[NAME]");
  
  return redacted;
}

// Main redaction function for repair items
export function redactRepairItem(item: any, options: RedactionOptions = defaultRedactionOptions): any {
  const redacted = { ...item };
  
  if (options.redactCustomerNames && redacted.customerName) {
    redacted.customerName = redactCustomerName(redacted.customerName, options.showPartialInfo);
  }
  
  if (options.redactPhoneNumbers && redacted.customerPhone) {
    redacted.customerPhone = redactPhoneNumber(redacted.customerPhone, options.showPartialInfo);
  }
  
  if (options.redactEmailAddresses && redacted.customerEmail) {
    redacted.customerEmail = redactEmailAddress(redacted.customerEmail, options.showPartialInfo);
  }
  
  if (options.redactNotes && redacted.notes) {
    redacted.notes = redactNotes(redacted.notes, options.showPartialInfo);
  }
  
  return redacted;
}

// Check if user has permission to view sensitive data
export function hasViewPermission(userRole: string): boolean {
  const allowedRoles = ['admin', 'manager', 'senior_technician'];
  return allowedRoles.includes(userRole);
}

// Get redaction level based on user role
export function getRedactionOptions(userRole: string): RedactionOptions {
  switch (userRole) {
    case 'admin':
    case 'manager':
      return {
        redactCustomerNames: false,
        redactPhoneNumbers: false,
        redactEmailAddresses: false,
        redactAddresses: false,
        redactNotes: false,
        showPartialInfo: true,
      };
    
    case 'senior_technician':
      return {
        redactCustomerNames: false,
        redactPhoneNumbers: true,
        redactEmailAddresses: true,
        redactAddresses: true,
        redactNotes: false,
        showPartialInfo: true,
      };
    
    case 'technician':
      return {
        redactCustomerNames: true,
        redactPhoneNumbers: true,
        redactEmailAddresses: true,
        redactAddresses: true,
        redactNotes: false,
        showPartialInfo: true,
      };
    
    case 'viewer':
    default:
      return {
        redactCustomerNames: true,
        redactPhoneNumbers: true,
        redactEmailAddresses: true,
        redactAddresses: true,
        redactNotes: true,
        showPartialInfo: false,
      };
  }
}