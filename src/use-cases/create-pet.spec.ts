import { describe, it, expect, beforeEach, vi } from 'vitest'
import { CreatePetUseCase } from './create-pet'
import { PetsRepository } from '../domain/repositories/pets-repository'
import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { Pet, CreatePetData } from '../domain/entities/pet'
import { Org } from '../domain/entities/org'

describe('CreatePetUseCase', () => {
  let createPetUseCase: CreatePetUseCase
  let petsRepository: PetsRepository
  let orgsRepository: OrgsRepository

  beforeEach(() => {
    petsRepository = {
      create: vi.fn(),
      findById: vi.fn(),
      findByFilters: vi.fn(),
    } as any

    orgsRepository = {
      create: vi.fn(),
      findByEmail: vi.fn(),
      findById: vi.fn(),
    } as any

    createPetUseCase = new CreatePetUseCase(petsRepository, orgsRepository)
  })

  it('deve criar um novo pet', async () => {
    const petData: CreatePetData = {
      name: 'Rex',
      description: 'Cachorro muito amigável',
      age: 'adult',
      size: 'large',
      energy: 'high',
      independence: 'medium',
      environment: 'outdoor',
      orgId: 'org-1',
    }

    const org: Org = {
      id: 'org-1',
      name: 'ORG Teste',
      email: 'teste@example.com',
      password: 'hashed',
      address: 'Rua Teste, 123',
      whatsapp: '11999999999',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const createdPet: Pet = {
      id: 'pet-1',
      ...petData,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    vi.mocked(orgsRepository.findById).mockResolvedValue(org)
    vi.mocked(petsRepository.create).mockResolvedValue(createdPet)

    const result = await createPetUseCase.execute(petData)

    expect(result.pet).toMatchObject({
      id: 'pet-1',
      name: petData.name,
      description: petData.description,
      age: petData.age,
      size: petData.size,
      energy: petData.energy,
      independence: petData.independence,
      environment: petData.environment,
      orgId: petData.orgId,
    })
    expect(orgsRepository.findById).toHaveBeenCalledWith(petData.orgId)
    expect(petsRepository.create).toHaveBeenCalledWith(petData)
  })

  it('não deve criar um pet com ORG inexistente', async () => {
    const petData: CreatePetData = {
      name: 'Rex',
      orgId: 'org-inexistente',
    }

    vi.mocked(orgsRepository.findById).mockResolvedValue(null)

    await expect(createPetUseCase.execute(petData)).rejects.toThrow(
      'ORG não encontrada'
    )
  })
})

