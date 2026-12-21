
import { Company } from './company.model';

export interface User {
  id: string;
  avatar?: string;
  fullName: string;
  email: string;
  role: string;
  active: boolean;
  phone?: string;
  createdAt: string;
  updatedAt: string;
  password: string;
}

export interface Customer extends User{
  company?: Company;
}