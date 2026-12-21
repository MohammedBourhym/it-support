import { Company } from "./company.model";
import { User } from "./user.model";

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'PENDING' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  impact: 'INDIVIDUAL' | 'DEPARTMENT' | 'ORGANIZATION';
  customerId: string;
  assignedTo: string[];
  lastUpdatedBy?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  attachments: string[];
}

export interface EnrichedTicket extends Ticket{
   agents: User[];
   company: Company;
   creator: String;
}