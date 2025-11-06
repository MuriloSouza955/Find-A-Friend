import { z } from 'zod'

export const createOrgSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  address: z.string().min(1, 'Endereço é obrigatório'),
  whatsapp: z.string().min(1, 'WhatsApp é obrigatório'),
})

export const loginOrgSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
})

