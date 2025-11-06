import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { CreateOrgData } from '../domain/entities/org'
import bcrypt from 'bcryptjs'

export class CreateOrgUseCase {
  constructor(private orgsRepository: OrgsRepository) {}

  async execute(data: CreateOrgData) {
    const orgExists = await this.orgsRepository.findByEmail(data.email)

    if (orgExists) {
      throw new Error('Email já cadastrado')
    }

    const hashedPassword = await bcrypt.hash(data.password, 8)

    const org = await this.orgsRepository.create({
      ...data,
      password: hashedPassword,
    })

    return {
      org: {
        id: org.id,
        name: org.name,
        email: org.email,
        address: org.address,
        whatsapp: org.whatsapp,
        createdAt: org.createdAt,
      },
    }
  }
}

