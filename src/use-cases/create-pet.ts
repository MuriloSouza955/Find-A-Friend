import { PetsRepository } from '../domain/repositories/pets-repository'
import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { CreatePetData } from '../domain/entities/pet'

export class CreatePetUseCase {
  constructor(
    private petsRepository: PetsRepository,
    private orgsRepository: OrgsRepository
  ) {}

  async execute(data: CreatePetData) {
    const org = await this.orgsRepository.findById(data.orgId)

    if (!org) {
      throw new Error('ORG não encontrada')
    }

    const pet = await this.petsRepository.create(data)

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
        orgId: pet.orgId,
        createdAt: pet.createdAt,
      },
    }
  }
}

