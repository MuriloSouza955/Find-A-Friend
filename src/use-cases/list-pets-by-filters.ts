import { PetsRepository } from '../domain/repositories/pets-repository'
import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { PetFilters } from '../domain/entities/pet'

export class ListPetsByFiltersUseCase {
  constructor(
    private petsRepository: PetsRepository,
    private orgsRepository: OrgsRepository
  ) {}

  async execute(filters: PetFilters) {
    if (!filters.city) {
      throw new Error('Cidade é obrigatória para listar pets')
    }

    const pets = await this.petsRepository.findByFilters(filters)

    const petsWithOrgInfo = await Promise.all(
      pets.map(async (pet) => {
        const org = await this.orgsRepository.findById(pet.orgId)

        return {
          id: pet.id,
          name: pet.name,
          description: pet.description,
          age: pet.age,
          size: pet.size,
          energy: pet.energy,
          independence: pet.independence,
          environment: pet.environment,
          org: {
            name: org?.name,
            address: org?.address,
            whatsapp: org?.whatsapp,
          },
        }
      })
    )

    return { pets: petsWithOrgInfo }
  }
}

