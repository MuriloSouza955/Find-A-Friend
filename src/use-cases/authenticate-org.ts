import { OrgsRepository } from '../domain/repositories/orgs-repository'
import { LoginOrgData } from '../domain/entities/org'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export class AuthenticateOrgUseCase {
  constructor(private orgsRepository: OrgsRepository) {}

  async execute(data: LoginOrgData) {
    const org = await this.orgsRepository.findByEmail(data.email)

    if (!org) {
      throw new Error('Credenciais inválidas')
    }

    const passwordMatch = await bcrypt.compare(data.password, org.password)

    if (!passwordMatch) {
      throw new Error('Credenciais inválidas')
    }

    const token = jwt.sign({ orgId: org.id }, process.env.JWT_SECRET || 'secret', {
      expiresIn: '7d',
    })

    return {
      token,
      org: {
        id: org.id,
        name: org.name,
        email: org.email,
        address: org.address,
        whatsapp: org.whatsapp,
      },
    }
  }
}

