export enum UserRole {
  ADMIN = 'ADMIN',
  DISTRIBUTOR = 'DISTRIBUTOR',
}

export interface User {
  uid: string; // Firebase Auth User ID
  username: string;
  role: UserRole;
  name: string;
}

export enum OrderStatus {
  IN_PROGRESS = 'جاري التنفيذ',
  UNDER_INSTALLATION = 'تحت التركيب',
  ACTIVATED = 'مفعل',
}

export enum LineType {
  LANDLINE = 'انترنت ارضي',
  HOME_4G = 'هوم فور جي',
}

export const packagesByType = {
  [LineType.LANDLINE]: ['140 جيجا', '200 جيجا', '300 جيجا'],
  [LineType.HOME_4G]: ['30 جيجا', '90 جيجا', '140 جيجا', '225 جيجا', '350 جيجا'],
};

// FIX: Define and export the CommissionSettings type.
export type CommissionSettings = {
  [key in LineType]?: {
    [pkg: string]: number;
  };
};


export interface LandlineOrder {
  id: string; // Firestore Document ID
  phoneNumber: string;
  customerName: string;
  lineType: LineType;
  package?: string;
  status: OrderStatus;
  commission: number;
  distributorId: string; // User UID
  distributorName: string;
  createdAt: string; // Stored as ISO string
}

export interface Notification {
  id: string;
  distributorId: string;
  orderId: string;
  orderPhoneNumber: string;
  message: string;
  isRead: boolean;
  createdAt: string; // ISO string
}
