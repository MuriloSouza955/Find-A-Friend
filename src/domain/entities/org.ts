export interface Org {
  id: string
  name: string
  email: string
  password: string
  address: string
  whatsapp: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateOrgData {
  name: string
  email: string
  password: string
  address: string
  whatsapp: string
}

export interface LoginOrgData {
  email: string
  password: string
}

