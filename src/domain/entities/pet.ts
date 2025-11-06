export interface Pet {
  id: string
  name: string
  description?: string
  age?: 'puppy' | 'adult' | 'senior'
  size?: 'small' | 'medium' | 'large'
  energy?: 'low' | 'medium' | 'high'
  independence?: 'low' | 'medium' | 'high'
  environment?: 'indoor' | 'outdoor' | 'both'
  orgId: string
  createdAt: Date
  updatedAt: Date
}

export interface CreatePetData {
  name: string
  description?: string
  age?: 'puppy' | 'adult' | 'senior'
  size?: 'small' | 'medium' | 'large'
  energy?: 'low' | 'medium' | 'high'
  independence?: 'low' | 'medium' | 'high'
  environment?: 'indoor' | 'outdoor' | 'both'
  orgId: string
}

export interface PetFilters {
  city: string
  name?: string
  age?: 'puppy' | 'adult' | 'senior'
  size?: 'small' | 'medium' | 'large'
  energy?: 'low' | 'medium' | 'high'
  independence?: 'low' | 'medium' | 'high'
  environment?: 'indoor' | 'outdoor' | 'both'
}

