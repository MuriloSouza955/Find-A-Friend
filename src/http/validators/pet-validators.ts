import { z } from 'zod'

export const createPetSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  description: z.string().optional(),
  age: z.enum(['puppy', 'adult', 'senior']).optional(),
  size: z.enum(['small', 'medium', 'large']).optional(),
  energy: z.enum(['low', 'medium', 'high']).optional(),
  independence: z.enum(['low', 'medium', 'high']).optional(),
  environment: z.enum(['indoor', 'outdoor', 'both']).optional(),
})

export const listPetsSchema = z.object({
  city: z.string().min(1, 'Cidade é obrigatória'),
  name: z.string().optional(),
  age: z.enum(['puppy', 'adult', 'senior']).optional(),
  size: z.enum(['small', 'medium', 'large']).optional(),
  energy: z.enum(['low', 'medium', 'high']).optional(),
  independence: z.enum(['low', 'medium', 'high']).optional(),
  environment: z.enum(['indoor', 'outdoor', 'both']).optional(),
})

