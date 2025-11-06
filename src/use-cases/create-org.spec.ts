import { describe, it, expect, beforeEach, vi } from 'vitest'
import { CreateOrgUseCase } from './create-org'
import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { Org } from '../domain/entities/org'
import bcrypt from 'bcryptjs'

vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn(),
  },
}))

describe('CreateOrgUseCase', () => {
  let createOrgUseCase: CreateOrgUseCase
  let orgsRepository: OrgsRepository

  beforeEach(() => {
    orgsRepository = {
      create: vi.fn(),
      findByEmail: vi.fn(),
      findById: vi.fn(),
    } as any

    createOrgUseCase = new CreateOrgUseCase(orgsRepository)
  })

  it('deve criar uma nova ORG', async () => {
    const orgData = {
      name: 'ORG Teste',
      email: 'teste@example.com',
      password: '123456',
      address: 'Rua Teste, 123',
      whatsapp: '11999999999',
    }

    const hashedPassword = 'hashed_password'
    const createdOrg: Org = {
      id: '1',
      ...orgData,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    vi.mocked(orgsRepository.findByEmail).mockResolvedValue(null)
    vi.mocked(bcrypt.hash).mockResolvedValue(hashedPassword as never)
    vi.mocked(orgsRepository.create).mockResolvedValue(createdOrg)

    const result = await createOrgUseCase.execute(orgData)

    expect(result.org).toMatchObject({
      id: '1',
      name: orgData.name,
      email: orgData.email,
      address: orgData.address,
      whatsapp: orgData.whatsapp,
    })
    expect(result.org.password).toBeUndefined()
    expect(orgsRepository.findByEmail).toHaveBeenCalledWith(orgData.email)
    expect(bcrypt.hash).toHaveBeenCalledWith(orgData.password, 8)
    expect(orgsRepository.create).toHaveBeenCalledWith({
      ...orgData,
      password: hashedPassword,
    })
  })

  it('não deve criar uma ORG com email já cadastrado', async () => {
    const orgData = {
      name: 'ORG Teste',
      email: 'teste@example.com',
      password: '123456',
      address: 'Rua Teste, 123',
      whatsapp: '11999999999',
    }

    const existingOrg: Org = {
      id: '1',
      ...orgData,
      password: 'hashed',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    vi.mocked(orgsRepository.findByEmail).mockResolvedValue(existingOrg)

    await expect(createOrgUseCase.execute(orgData)).rejects.toThrow(
      'Email já cadastrado'
    )
  })
})

