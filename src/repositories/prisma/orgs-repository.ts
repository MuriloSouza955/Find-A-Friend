import { PrismaClient } from '@prisma/client'
import { Org, CreateOrgData } from '../../domain/entities/org'
import { OrgsRepository } from '../../domain/repositories/orgs-repository'

export class PrismaOrgsRepository implements OrgsRepository {
  constructor(private prisma: PrismaClient) {}

  async create(data: CreateOrgData): Promise<Org> {
    const org = await this.prisma.org.create({
      data,
    })

    return {
      id: org.id,
      name: org.name,
      email: org.email,
      password: org.password,
      address: org.address,
      whatsapp: org.whatsapp,
      createdAt: org.createdAt,
      updatedAt: org.updatedAt,
    }
  }

  async findByEmail(email: string): Promise<Org | null> {
    const org = await this.prisma.org.findUnique({
      where: { email },
    })

    if (!org) return null

    return {
      id: org.id,
      name: org.name,
      email: org.email,
      password: org.password,
      address: org.address,
      whatsapp: org.whatsapp,
      createdAt: org.createdAt,
      updatedAt: org.updatedAt,
    }
  }

  async findById(id: string): Promise<Org | null> {
    const org = await this.prisma.org.findUnique({
      where: { id },
    })

    if (!org) return null

    return {
      id: org.id,
      name: org.name,
      email: org.email,
      password: org.password,
      address: org.address,
      whatsapp: org.whatsapp,
      createdAt: org.createdAt,
      updatedAt: org.updatedAt,
    }
  }
}

