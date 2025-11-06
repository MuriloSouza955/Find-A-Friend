import { describe, it, expect, beforeEach, vi } from 'vitest'
import { GetPetByIdUseCase } from './get-pet-by-id'
import { PetsRepository } from '../domain/repositories/pets-repository'
import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { Pet } from '../domain/entities/pet'
import { Org } from '../domain/entities/org'

describe('GetPetByIdUseCase', () => {
  let getPetByIdUseCase: GetPetByIdUseCase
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

    getPetByIdUseCase = new GetPetByIdUseCase(petsRepository, orgsRepository)
  })

  it('deve retornar um pet por ID', async () => {
    const pet: Pet = {
      id: 'pet-1',
      name: 'Rex',
      description: 'Cachorro muito amigável',
      age: 'adult',
      size: 'large',
      orgId: 'org-1',
      createdAt: new Date(),
      updatedAt: new Date(),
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

    vi.mocked(petsRepository.findById).mockResolvedValue(pet)
    vi.mocked(orgsRepository.findById).mockResolvedValue(org)

    const result = await getPetByIdUseCase.execute('pet-1')

    expect(result.pet).toMatchObject({
      id: 'pet-1',
      name: 'Rex',
      description: 'Cachorro muito amigável',
      age: 'adult',
      size: 'large',
      org: {
        name: org.name,
        address: org.address,
        whatsapp: org.whatsapp,
      },
    })
    expect(petsRepository.findById).toHaveBeenCalledWith('pet-1')
    expect(orgsRepository.findById).toHaveBeenCalledWith('org-1')
  })

  it('não deve retornar pet inexistente', async () => {
    vi.mocked(petsRepository.findById).mockResolvedValue(null)

    await expect(getPetByIdUseCase.execute('pet-inexistente')).rejects.toThrow(
      'Pet não encontrado'
    )
  })
})

