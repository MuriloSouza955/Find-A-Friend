import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import { PrismaClient } from '@prisma/client'
import { createApp } from '../../app'
import { setupTestDatabase, cleanupTestDatabase } from '../../test/setup-e2e'

describe('ORGs Routes E2E', () => {
  let app: any
  let prisma: PrismaClient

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
  })

  describe('POST /orgs', () => {
    it('deve criar uma nova ORG', async () => {
      const orgData = {
        name: 'ORG Teste',
        email: 'teste@example.com',
        password: '123456',
        address: 'Rua Teste, 123 - São Paulo',
        whatsapp: '11999999999',
      }

      const response = await request(app).post('/orgs').send(orgData)

      expect(response.status).toBe(201)
      expect(response.body.org).toMatchObject({
        name: orgData.name,
        email: orgData.email,
        address: orgData.address,
        whatsapp: orgData.whatsapp,
      })
      expect(response.body.org.id).toBeDefined()
      expect(response.body.org.password).toBeUndefined()
      expect(response.body.org.createdAt).toBeDefined()
    })

    it('não deve criar uma ORG com email duplicado', async () => {
      const orgData = {
        name: 'ORG Teste',
        email: 'teste@example.com',
        password: '123456',
        address: 'Rua Teste, 123 - São Paulo',
        whatsapp: '11999999999',
      }

      await request(app).post('/orgs').send(orgData)
      const response = await request(app).post('/orgs').send(orgData)

      expect(response.status).toBe(409)
      expect(response.body.error).toBe('Email já cadastrado')
    })

    it('não deve criar uma ORG sem campos obrigatórios', async () => {
      const orgData = {
        name: 'ORG Teste',
        email: 'teste@example.com',
      }

      const response = await request(app).post('/orgs').send(orgData)

      expect(response.status).toBe(400)
      expect(response.body.error).toBe('Dados inválidos')
    })

    it('não deve criar uma ORG com email inválido', async () => {
      const orgData = {
        name: 'ORG Teste',
        email: 'email-invalido',
        password: '123456',
        address: 'Rua Teste, 123',
        whatsapp: '11999999999',
      }

      const response = await request(app).post('/orgs').send(orgData)

      expect(response.status).toBe(400)
      expect(response.body.error).toBe('Dados inválidos')
    })
  })

  describe('POST /sessions', () => {
    it('deve autenticar uma ORG com credenciais válidas', async () => {
      const orgData = {
        name: 'ORG Teste',
        email: 'teste@example.com',
        password: '123456',
        address: 'Rua Teste, 123 - São Paulo',
        whatsapp: '11999999999',
      }

      await request(app).post('/orgs').send(orgData)

      const response = await request(app).post('/sessions').send({
        email: orgData.email,
        password: orgData.password,
      })

      expect(response.status).toBe(200)
      expect(response.body.token).toBeDefined()
      expect(response.body.org).toMatchObject({
        name: orgData.name,
        email: orgData.email,
        address: orgData.address,
        whatsapp: orgData.whatsapp,
      })
      expect(response.body.org.password).toBeUndefined()
    })

    it('não deve autenticar com email inexistente', async () => {
      const response = await request(app).post('/sessions').send({
        email: 'inexistente@example.com',
        password: '123456',
      })

      expect(response.status).toBe(401)
      expect(response.body.error).toBe('Credenciais inválidas')
    })

    it('não deve autenticar com senha incorreta', async () => {
      const orgData = {
        name: 'ORG Teste',
        email: 'teste@example.com',
        password: '123456',
        address: 'Rua Teste, 123 - São Paulo',
        whatsapp: '11999999999',
      }

      await request(app).post('/orgs').send(orgData)

      const response = await request(app).post('/sessions').send({
        email: orgData.email,
        password: 'senha_errada',
      })

      expect(response.status).toBe(401)
      expect(response.body.error).toBe('Credenciais inválidas')
    })

    it('não deve autenticar sem email', async () => {
      const response = await request(app).post('/sessions').send({
        password: '123456',
      })

      expect(response.status).toBe(400)
      expect(response.body.error).toBe('Dados inválidos')
    })
  })
})

