import { PetsRepository } from '../domain/repositories/pets-repository'
import { OrgsRepository } from '../domain/repositories/orgs-repository'

export class GetPetByIdUseCase {
  constructor(
    private petsRepository: PetsRepository,
    private orgsRepository: OrgsRepository
  ) {}

  async execute(petId: string) {
    const pet = await this.petsRepository.findById(petId)

    if (!pet) {
      throw new Error('Pet não encontrado')
    }

    const org = await this.orgsRepository.findById(pet.orgId)

    if (!org) {
      throw new Error('ORG não encontrada')
    }

    return {
      pet: {
        id: pet.id,
        name: pet.name,
        description: pet.description,
        age: pet.age,
        size: pet.size,
        energy: pet.energy,
        independence: pet.independence,
        environment: pet.environment,
        org: {
          name: org.name,
          address: org.address,
          whatsapp: org.whatsapp,
        },
      },
    }
  }
}

