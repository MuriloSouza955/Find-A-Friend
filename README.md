# Find-A-Friend API

API REST para sistema de adoção de animais desenvolvida seguindo os princípios SOLID e com testes automatizados.

## Funcionalidades

- ✅ Cadastro de ORG (organização)
- ✅ Login de ORG no sistema
- ✅ Cadastro de pet
- ✅ Listagem de pets por cidade
- ✅ Filtragem de pets por características (idade, porte, energia, independência, ambiente)
- ✅ Visualização de detalhes de um pet específico

## Regras de Negócio

- A informação da cidade é obrigatória para listar os pets
- Uma ORG deve, obrigatoriamente, ter um endereço e um número de WhatsApp
- Todo pet cadastrado precisa estar vinculado a uma ORG
- O contato do usuário interessado em adotar um pet será feito diretamente com a ORG via WhatsApp
- Todos os filtros de características do pet, com exceção da cidade, são opcionais
- Para que uma ORG tenha acesso administrativo à aplicação, ela deve estar logada

## Tecnologias

- Node.js
- TypeScript
- Express
- Prisma (SQLite)
- Vitest (testes)
- Zod (validação)
- bcryptjs (hash de senhas)
- jsonwebtoken (autenticação)

## Estrutura do Projeto

O projeto segue os princípios SOLID:

```
src/
├── domain/              # Camada de domínio
│   ├── entities/       # Entidades do domínio
│   └── repositories/   # Interfaces dos repositórios (Dependency Inversion)
├── repositories/        # Implementações dos repositórios
│   └── prisma/
├── use-cases/          # Casos de uso (Single Responsibility)
├── http/               # Camada HTTP
│   ├── controllers/   # Controllers
│   ├── routes/        # Rotas
│   ├── middlewares/   # Middlewares (autenticação, validação)
│   └── validators/    # Schemas de validação (Zod)
├── database/          # Configuração do banco de dados
└── server.ts          # Arquivo principal
```

## Instalação

1. Clone o repositório
2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:

```bash
cp .env.example .env
```

Edite o arquivo `.env` e configure:
- `DATABASE_URL`: URL do banco de dados (SQLite por padrão)
- `JWT_SECRET`: Chave secreta para JWT

4. Execute as migrations:

```bash
npx prisma migrate dev
```

5. Gere o cliente Prisma:

```bash
npx prisma generate
```

## Executando a aplicação

### Desenvolvimento

```bash
npm run dev
```

### Produção

```bash
npm run build
npm start
```

## Testes

### Testes Unitários

Execute os testes unitários:

```bash
npm test
```

Execute os testes com cobertura:

```bash
npm run test:coverage
```

### Testes E2E

Execute os testes end-to-end:

```bash
npm run test:e2e
```

Os testes e2e cobrem:
- Cadastro de ORG (sucesso e validações)
- Autenticação de ORG (sucesso e falhas)
- Cadastro de pet (com e sem autenticação)
- Listagem de pets por cidade
- Filtragem de pets por características
- Busca de pet por ID

Os testes e2e utilizam um banco de dados SQLite isolado para cada execução, garantindo que não haja interferência entre testes.

### CI/CD

O projeto possui integração contínua configurada com GitHub Actions. Os testes são executados automaticamente em cada push e pull request nas branches `master` e `main`, testando em múltiplas versões do Node.js (18.x e 20.x).

Para verificar o status dos testes, acesse a aba "Actions" no repositório do GitHub.

## Endpoints da API

### ORGs

#### POST /orgs
Cadastra uma nova ORG.

**Body:**
```json
{
  "name": "ORG Teste",
  "email": "teste@example.com",
  "password": "123456",
  "address": "Rua Teste, 123 - São Paulo",
  "whatsapp": "11999999999"
}
```

#### POST /sessions
Autentica uma ORG e retorna um token JWT.

**Body:**
```json
{
  "email": "teste@example.com",
  "password": "123456"
}
```

**Response:**
```json
{
  "token": "jwt_token",
  "org": {
    "id": "uuid",
    "name": "ORG Teste",
    "email": "teste@example.com",
    "address": "Rua Teste, 123 - São Paulo",
    "whatsapp": "11999999999"
  }
}
```

### Pets

#### POST /pets
Cadastra um novo pet. **Requer autenticação.**

**Headers:**
```
Authorization: Bearer {token}
```

**Body:**
```json
{
  "name": "Rex",
  "description": "Cachorro muito amigável",
  "age": "adult",
  "size": "large",
  "energy": "high",
  "independence": "medium",
  "environment": "outdoor"
}
```

#### GET /pets/:id
Retorna os detalhes de um pet específico.

**Response:**
```json
{
  "pet": {
    "id": "uuid",
    "name": "Rex",
    "description": "Cachorro muito amigável",
    "age": "adult",
    "size": "large",
    "energy": "high",
    "independence": "medium",
    "environment": "outdoor",
    "org": {
      "name": "ORG Teste",
      "address": "Rua Teste, 123 - São Paulo",
      "whatsapp": "11999999999"
    }
  }
}
```

#### GET /pets
Lista pets filtrados por cidade e características opcionais.

**Query Parameters:**
- `city` (obrigatório): Cidade para filtrar
- `age` (opcional): "puppy" | "adult" | "senior"
- `size` (opcional): "small" | "medium" | "large"
- `energy` (opcional): "low" | "medium" | "high"
- `independence` (opcional): "low" | "medium" | "high"
- `environment` (opcional): "indoor" | "outdoor" | "both"

**Exemplo:**
```
GET /pets?city=São Paulo&age=adult&size=large
```

**Response:**
```json
{
  "pets": [
    {
      "id": "uuid",
      "name": "Rex",
      "description": "Cachorro muito amigável",
      "age": "adult",
      "size": "large",
      "energy": "high",
      "independence": "medium",
      "environment": "outdoor",
      "org": {
        "name": "ORG Teste",
        "address": "Rua Teste, 123 - São Paulo",
        "whatsapp": "11999999999"
      }
    }
  ]
}
```

## Princípios SOLID Aplicados

- **Single Responsibility**: Cada classe tem uma única responsabilidade (use cases, controllers, repositories)
- **Open/Closed**: Extensível através de interfaces e injeção de dependências
- **Liskov Substitution**: Repositórios implementam interfaces, permitindo substituição
- **Interface Segregation**: Interfaces específicas para cada repositório
- **Dependency Inversion**: Dependências são injetadas através de interfaces, não de implementações concretas

## Testes

Os testes estão organizados por caso de uso e cobrem:
- Criação de ORG
- Autenticação de ORG
- Criação de pet
- Listagem de pets por filtros
- Busca de pet por ID

Os testes utilizam mocks para isolar as dependências e seguir o princípio de Dependency Inversion.

