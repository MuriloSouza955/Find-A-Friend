import { describe, it, expect, beforeEach, vi } from 'vitest'
import { ListPetsByFiltersUseCase } from './list-pets-by-filters'
import { PetsRepository } from '../domain/repositories/pets-repository'
import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { Pet, PetFilters } from '../domain/entities/pet'
import { Org } from '../domain/entities/org'

describe('ListPetsByFiltersUseCase', () => {
  let listPetsByFiltersUseCase: ListPetsByFiltersUseCase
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

    listPetsByFiltersUseCase = new ListPetsByFiltersUseCase(
      petsRepository,
      orgsRepository
    )
  })

  it('deve listar pets por cidade', async () => {
    const filters: PetFilters = {
      city: 'São Paulo',
    }

    const org: Org = {
      id: 'org-1',
      name: 'ORG Teste',
      email: 'teste@example.com',
      password: 'hashed',
      address: 'Rua Teste, 123 - São Paulo',
      whatsapp: '11999999999',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const pets: Pet[] = [
      {
        id: 'pet-1',
        name: 'Rex',
        orgId: 'org-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    vi.mocked(petsRepository.findByFilters).mockResolvedValue(pets)
    vi.mocked(orgsRepository.findById).mockResolvedValue(org)

    const result = await listPetsByFiltersUseCase.execute(filters)

    expect(result.pets).toHaveLength(1)
    expect(result.pets[0]).toMatchObject({
      id: 'pet-1',
      name: 'Rex',
      org: {
        name: org.name,
        address: org.address,
        whatsapp: org.whatsapp,
      },
    })
    expect(petsRepository.findByFilters).toHaveBeenCalledWith(filters)
  })

  it('não deve listar pets sem cidade', async () => {
    const filters: PetFilters = {
      city: '',
    }

    await expect(listPetsByFiltersUseCase.execute(filters)).rejects.toThrow(
      'Cidade é obrigatória para listar pets'
    )
  })

  it('deve filtrar pets por características', async () => {
    const filters: PetFilters = {
      city: 'São Paulo',
      age: 'adult',
      size: 'large',
      energy: 'high',
    }

    const org: Org = {
      id: 'org-1',
      name: 'ORG Teste',
      email: 'teste@example.com',
      password: 'hashed',
      address: 'Rua Teste, 123 - São Paulo',
      whatsapp: '11999999999',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const pets: Pet[] = [
      {
        id: 'pet-1',
        name: 'Rex',
        age: 'adult',
        size: 'large',
        energy: 'high',
        orgId: 'org-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    vi.mocked(petsRepository.findByFilters).mockResolvedValue(pets)
    vi.mocked(orgsRepository.findById).mockResolvedValue(org)

    const result = await listPetsByFiltersUseCase.execute(filters)

    expect(result.pets).toHaveLength(1)
    expect(petsRepository.findByFilters).toHaveBeenCalledWith(filters)
  })
})

