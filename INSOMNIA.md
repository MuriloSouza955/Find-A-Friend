# Testando a API com Insomnia

Este guia explica como testar a API Find-A-Friend usando o Insomnia.

## Importando a Configuração

1. Abra o Insomnia
2. Clique em **Application** → **Preferences** → **Data** → **Import Data**
3. Selecione o arquivo `insomnia.json` deste projeto
4. Ou arraste e solte o arquivo `insomnia.json` diretamente no Insomnia

## Configuração Inicial

### 1. Configurar a URL Base

A URL base está configurada como `http://localhost:3333` por padrão. Se sua API estiver rodando em outra porta, você pode alterar:

1. Clique no dropdown de ambiente (canto superior direito)
2. Selecione **Manage Environments**
3. Edite a variável `base_url` conforme necessário

### 2. Obter Token de Autenticação

Para testar endpoints que requerem autenticação:

1. Execute a requisição **"Login ORG"** primeiro
2. Copie o `token` da resposta
3. Cole o token na variável `auth_token` do ambiente:
   - Clique no dropdown de ambiente
   - Selecione **Manage Environments**
   - Cole o token no campo `auth_token`

**Dica:** Você pode usar o template response do Insomnia para automatizar isso. Veja a seção "Automação" abaixo.

## Endpoints Disponíveis

### ORGs

#### 1. Criar ORG
- **Método:** POST
- **URL:** `/orgs`
- **Body:** JSON com dados da ORG
- **Autenticação:** Não requerida

**Exemplo de Body:**
```json
{
  "name": "ORG Teste",
  "email": "teste@example.com",
  "password": "123456",
  "address": "Rua Teste, 123 - São Paulo",
  "whatsapp": "11999999999"
}
```

#### 2. Login ORG
- **Método:** POST
- **URL:** `/sessions`
- **Body:** JSON com email e senha
- **Autenticação:** Não requerida

**Exemplo de Body:**
```json
{
  "email": "teste@example.com",
  "password": "123456"
}
```

**Resposta:** Retorna um `token` que deve ser usado nas requisições autenticadas.

### Pets

#### 1. Criar Pet
- **Método:** POST
- **URL:** `/pets`
- **Body:** JSON com dados do pet
- **Autenticação:** Requerida (Bearer Token)

**Exemplo de Body:**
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

**Campos opcionais:** `description`, `age`, `size`, `energy`, `independence`, `environment`

#### 2. Buscar Pet por ID
- **Método:** GET
- **URL:** `/pets/:id`
- **Autenticação:** Não requerida

Substitua `:id` pelo ID do pet ou use a variável `{{ _.pet_id }}` no Insomnia.

#### 3. Listar Pets
- **Método:** GET
- **URL:** `/pets`
- **Query Parameters:**
  - `city` (obrigatório): Cidade para filtrar
  - `name` (opcional): Nome do pet (busca parcial, case-insensitive)
  - `age` (opcional): "puppy" | "adult" | "senior"
  - `size` (opcional): "small" | "medium" | "large"
  - `energy` (opcional): "low" | "medium" | "high"
  - `independence` (opcional): "low" | "medium" | "high"
  - `environment` (opcional): "indoor" | "outdoor" | "both"
- **Autenticação:** Não requerida

**Exemplos de URL:**
```
GET /pets?city=São Paulo&age=adult&size=large
GET /pets?city=São Paulo&name=Rex
GET /pets?city=São Paulo&name=Rex&age=adult
```

## Automação com Templates de Resposta

Você pode configurar o Insomnia para automaticamente salvar o token após o login:

1. Abra a requisição **"Login ORG"**
2. Vá para a aba **Tests** ou **Response**
3. Adicione um script para salvar o token:

```javascript
// No Insomnia, vá em Response → Set Environment Variable
const response = await insomnia.response.json();
if (response.token) {
  insomnia.environment.set('auth_token', response.token);
}
```

## Fluxo de Teste Recomendado

1. **Criar uma ORG** usando "Criar ORG"
2. **Fazer login** usando "Login ORG" e salvar o token
3. **Criar um pet** usando "Criar Pet" (com o token configurado)
4. **Listar pets** usando "Listar Pets" com filtros
5. **Buscar pet específico** usando "Buscar Pet por ID"

## Variáveis de Ambiente

O arquivo de configuração inclui as seguintes variáveis:

- `base_url`: URL base da API (padrão: `http://localhost:3333`)
- `auth_token`: Token JWT para autenticação (preencher após login)
- `pet_id`: ID de um pet para testes (preencher após criar um pet)

## Dicas

- Use o **Response History** do Insomnia para ver respostas anteriores
- Use **Duplicate Request** para criar variações de requisições
- Configure **Environments** diferentes para desenvolvimento, staging e produção
- Use **Pre-request Scripts** para gerar dados dinâmicos
- Use **Tests** para validar respostas automaticamente

## Troubleshooting

### Erro 401 (Unauthorized)
- Verifique se o token está configurado corretamente
- Certifique-se de que o token não expirou (validade: 7 dias)
- Verifique se o header `Authorization` está no formato: `Bearer {token}`

### Erro 400 (Bad Request)
- Verifique se todos os campos obrigatórios estão presentes
- Verifique se os tipos de dados estão corretos
- Verifique se os valores enum estão corretos (age, size, energy, etc.)

### Erro 404 (Not Found)
- Verifique se a URL está correta
- Verifique se o servidor está rodando
- Verifique se a porta está correta (padrão: 3333)

### Erro 409 (Conflict)
- Email já cadastrado (ao criar ORG)
- Verifique se está tentando criar uma ORG com email duplicado

