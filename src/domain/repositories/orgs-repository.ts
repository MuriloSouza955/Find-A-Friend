import { Org, CreateOrgData } from '../entities/org'

export interface OrgsRepository {
  create(data: CreateOrgData): Promise<Org>
  findByEmail(email: string): Promise<Org | null>
  findById(id: string): Promise<Org | null>
}

