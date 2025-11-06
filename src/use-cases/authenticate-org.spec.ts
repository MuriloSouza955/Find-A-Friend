import { describe, it, expect, beforeEach, vi } from 'vitest'
import { AuthenticateOrgUseCase } from './authenticate-org'
import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { Org } from '../domain/entities/org'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

vi.mock('bcryptjs', () => ({
  default: {
    compare: vi.fn(),
  },
}))

vi.mock('jsonwebtoken', () => ({
  default: {
    sign: vi.fn(),
  },
}))

describe('AuthenticateOrgUseCase', () => {
  let authenticateOrgUseCase: AuthenticateOrgUseCase
  let orgsRepository: OrgsRepository

  beforeEach(() => {
    orgsRepository = {
      create: vi.fn(),
      findByEmail: vi.fn(),
      findById: vi.fn(),
    } as any

    authenticateOrgUseCase = new AuthenticateOrgUseCase(orgsRepository)
  })

  it('deve autenticar uma ORG com credenciais válidas', async () => {
    const loginData = {
      email: 'teste@example.com',
      password: '123456',
    }

    const org: Org = {
      id: '1',
      name: 'ORG Teste',
      email: loginData.email,
      password: 'hashed_password',
      address: 'Rua Teste, 123',
      whatsapp: '11999999999',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const token = 'jwt_token'

    vi.mocked(orgsRepository.findByEmail).mockResolvedValue(org)
    vi.mocked(bcrypt.compare).mockResolvedValue(true as never)
    vi.mocked(jwt.sign).mockReturnValue(token as never)

    const result = await authenticateOrgUseCase.execute(loginData)

    expect(result.token).toBe(token)
    expect(result.org).toMatchObject({
      id: org.id,
      name: org.name,
      email: org.email,
      address: org.address,
      whatsapp: org.whatsapp,
    })
    expect(result.org.password).toBeUndefined()
    expect(orgsRepository.findByEmail).toHaveBeenCalledWith(loginData.email)
    expect(bcrypt.compare).toHaveBeenCalledWith(loginData.password, org.password)
  })

  it('não deve autenticar com email inexistente', async () => {
    const loginData = {
      email: 'inexistente@example.com',
      password: '123456',
    }

    vi.mocked(orgsRepository.findByEmail).mockResolvedValue(null)

    await expect(authenticateOrgUseCase.execute(loginData)).rejects.toThrow(
      'Credenciais inválidas'
    )
  })

  it('não deve autenticar com senha incorreta', async () => {
    const loginData = {
      email: 'teste@example.com',
      password: 'senha_errada',
    }

    const org: Org = {
      id: '1',
      name: 'ORG Teste',
      email: loginData.email,
      password: 'hashed_password',
      address: 'Rua Teste, 123',
      whatsapp: '11999999999',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    vi.mocked(orgsRepository.findByEmail).mockResolvedValue(org)
    vi.mocked(bcrypt.compare).mockResolvedValue(false as never)

    await expect(authenticateOrgUseCase.execute(loginData)).rejects.toThrow(
      'Credenciais inválidas'
    )
  })
})

