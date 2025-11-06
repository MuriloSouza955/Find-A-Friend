import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import { PrismaClient } from '@prisma/client'
import { createApp } from '../../app'
import { setupTestDatabase, cleanupTestDatabase } from '../../test/setup-e2e'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

describe('Pets Routes E2E', () => {
  let app: any
  let prisma: PrismaClient
  let authToken: string
  let orgId: string

  beforeAll(async () => {
    prisma = await setupTestDatabase()
    app = createApp(prisma)
  })

  afterAll(async () => {
    await cleanupTestDatabase(prisma)
  })

  beforeEach(async () => {
    try {
      await prisma.pet.deleteMany()
    } catch (error) {
      // Ignorar se a tabela não existir ainda
    }
    try {
      await prisma.org.deleteMany()
    } catch (error) {
      // Ignorar se a tabela não existir ainda
    }

    // Criar uma ORG para os testes
    const hashedPassword = await bcrypt.hash('123456', 8)
    const org = await prisma.org.create({
      data: {
        name: 'ORG Teste',
        email: 'teste@example.com',
        password: hashedPassword,
        address: 'Rua Teste, 123 - São Paulo',
        whatsapp: '11999999999',
      },
    })

    orgId = org.id
    authToken = jwt.sign({ orgId: org.id }, process.env.JWT_SECRET || 'secret')
  })

  describe('POST /pets', () => {
    it('deve criar um novo pet com autenticação', async () => {
      const petData = {
        name: 'Rex',
        description: 'Cachorro muito amigável',
        age: 'adult',
        size: 'large',
        energy: 'high',
        independence: 'medium',
        environment: 'outdoor',
      }

      const response = await request(app)
        .post('/pets')
        .set('Authorization', `Bearer ${authToken}`)
        .send(petData)

      expect(response.status).toBe(201)
      expect(response.body.pet).toMatchObject({
        name: petData.name,
        description: petData.description,
        age: petData.age,
        size: petData.size,
        energy: petData.energy,
        independence: petData.independence,
        environment: petData.environment,
        orgId: orgId,
      })
      expect(response.body.pet.id).toBeDefined()
      expect(response.body.pet.createdAt).toBeDefined()
    })

    it('não deve criar um pet sem autenticação', async () => {
      const petData = {
        name: 'Rex',
        description: 'Cachorro muito amigável',
      }

      const response = await request(app).post('/pets').send(petData)

      expect(response.status).toBe(401)
      expect(response.body.error).toBe('Token não fornecido')
    })

    it('não deve criar um pet com token inválido', async () => {
      const petData = {
        name: 'Rex',
        description: 'Cachorro muito amigável',
      }

      const response = await request(app)
        .post('/pets')
        .set('Authorization', 'Bearer token_invalido')
        .send(petData)

      expect(response.status).toBe(401)
      expect(response.body.error).toBe('Token inválido')
    })

    it('não deve criar um pet sem nome', async () => {
      const petData = {
        description: 'Cachorro muito amigável',
      }

      const response = await request(app)
        .post('/pets')
        .set('Authorization', `Bearer ${authToken}`)
        .send(petData)

      expect(response.status).toBe(400)
      expect(response.body.error).toBe('Dados inválidos')
    })
  })

  describe('GET /pets/:id', () => {
    it('deve retornar os detalhes de um pet', async () => {
      const pet = await prisma.pet.create({
        data: {
          name: 'Rex',
          description: 'Cachorro muito amigável',
          age: 'adult',
          size: 'large',
          orgId: orgId,
        },
      })

      const response = await request(app).get(`/pets/${pet.id}`)

      expect(response.status).toBe(200)
      expect(response.body.pet).toMatchObject({
        id: pet.id,
        name: 'Rex',
        description: 'Cachorro muito amigável',
        age: 'adult',
        size: 'large',
        org: {
          name: 'ORG Teste',
          address: 'Rua Teste, 123 - São Paulo',
          whatsapp: '11999999999',
        },
      })
    })

    it('não deve retornar um pet inexistente', async () => {
      const response = await request(app).get('/pets/inexistente-id')

      expect(response.status).toBe(404)
      expect(response.body.error).toBe('Pet não encontrado')
    })
  })

  describe('GET /pets', () => {
    beforeEach(async () => {
      // Criar pets para os testes
      await prisma.pet.createMany({
        data: [
          {
            name: 'Rex',
            age: 'adult',
            size: 'large',
            energy: 'high',
            orgId: orgId,
          },
          {
            name: 'Bolinha',
            age: 'puppy',
            size: 'small',
            energy: 'medium',
            orgId: orgId,
          },
          {
            name: 'Max',
            age: 'adult',
            size: 'medium',
            energy: 'low',
            orgId: orgId,
          },
        ],
      })
    })

    it('deve listar pets por cidade', async () => {
      const response = await request(app).get('/pets').query({ city: 'São Paulo' })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      expect(response.body.pets.length).toBeGreaterThan(0)
      expect(response.body.pets[0]).toHaveProperty('id')
      expect(response.body.pets[0]).toHaveProperty('name')
      expect(response.body.pets[0]).toHaveProperty('org')
      expect(response.body.pets[0].org).toHaveProperty('whatsapp')
    })

    it('não deve listar pets sem cidade', async () => {
      const response = await request(app).get('/pets')

      expect(response.status).toBe(400)
      expect(response.body.error).toBe('Parâmetros inválidos')
    })

    it('deve filtrar pets por idade', async () => {
      const response = await request(app)
        .get('/pets')
        .query({ city: 'São Paulo', age: 'adult' })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      response.body.pets.forEach((pet: any) => {
        expect(pet.age).toBe('adult')
      })
    })

    it('deve filtrar pets por porte', async () => {
      const response = await request(app)
        .get('/pets')
        .query({ city: 'São Paulo', size: 'large' })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      response.body.pets.forEach((pet: any) => {
        expect(pet.size).toBe('large')
      })
    })

    it('deve filtrar pets por energia', async () => {
      const response = await request(app)
        .get('/pets')
        .query({ city: 'São Paulo', energy: 'high' })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      response.body.pets.forEach((pet: any) => {
        expect(pet.energy).toBe('high')
      })
    })

    it('deve filtrar pets por múltiplas características', async () => {
      const response = await request(app)
        .get('/pets')
        .query({
          city: 'São Paulo',
          age: 'adult',
          size: 'large',
          energy: 'high',
        })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      response.body.pets.forEach((pet: any) => {
        expect(pet.age).toBe('adult')
        expect(pet.size).toBe('large')
        expect(pet.energy).toBe('high')
      })
    })

    it('deve retornar array vazio quando não há pets na cidade', async () => {
      const response = await request(app)
        .get('/pets')
        .query({ city: 'Rio de Janeiro' })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      expect(response.body.pets.length).toBe(0)
    })

    it('deve filtrar pets por nome', async () => {
      const response = await request(app)
        .get('/pets')
        .query({ city: 'São Paulo', name: 'Rex' })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      response.body.pets.forEach((pet: any) => {
        expect(pet.name.toLowerCase()).toContain('rex')
      })
    })

    it('deve filtrar pets por nome parcial', async () => {
      const response = await request(app)
        .get('/pets')
        .query({ city: 'São Paulo', name: 'Max' })

      expect(response.status).toBe(200)
      expect(response.body.pets).toBeInstanceOf(Array)
      response.body.pets.forEach((pet: any) => {
        expect(pet.name.toLowerCase()).toContain('max')
      })
    })
  })
})

