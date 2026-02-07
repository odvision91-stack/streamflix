# Streamflix - Agregador de Mídia Estilo Netflix

Streamflix é um aplicativo móvel, construído com React Native e Expo, que funciona como um agregador de links de mídia, especialmente do Google Drive, apresentando-os em uma interface inspirada na Netflix.

## Funcionalidades

- **Interface Estilo Netflix**: Navegação intuitiva com organização de conteúdo em trilhos e um design familiar.
- **Agregador de Links do Google Drive**: Converte automaticamente links do Google Drive para um formato de streaming direto.
- **Cadastro de Usuários**: Sistema de cadastro e login via email, mantendo a compatibilidade com o login OAuth do Manus.
- **Adição de Conteúdo**: Usuários cadastrados podem adicionar novos vídeos ao catálogo.
- **Responsividade**: Layout otimizado para diferentes tamanhos de tela e orientação de paisagem forçada no player de vídeo para melhor experiência.

## Tecnologias Utilizadas

- **Frontend**: React Native, Expo, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, tRPC
- **Banco de Dados**: Drizzle ORM com MySQL
- **Autenticação**: Gerenciamento de sessão com JWT e armazenamento seguro de tokens.

## Pré-requisitos

- Node.js (versão 22 ou superior)
- pnpm (instalado globalmente)
- Expo CLI (instalado globalmente)
- Um servidor de banco de dados MySQL

## Instalação

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/streamflix.git
   cd streamflix
   ```

2. Instale as dependências:
   ```bash
   pnpm install
   ```

3. Configure as variáveis de ambiente:
   - Renomeie o arquivo `.env.example` para `.env`.
   - Preencha as variáveis com as suas credenciais (banco de dados, chaves de API, etc.).

4. Execute as migrações do banco de dados:
   ```bash
   pnpm db:push
   ```

## Como Executar

Para iniciar o ambiente de desenvolvimento (servidor e aplicação): 

```bash
pnpm dev
```

- O servidor backend iniciará na porta especificada.
- O aplicativo Expo iniciará e você poderá abri-lo em um emulador/simulador ou em seu dispositivo físico usando o aplicativo Expo Go.

## Guias Adicionais

Para ajudar no processo de publicação e configuração, incluímos os seguintes guias:

- **GUIA_PUBLICACAO_GITHUB.md**: Passo a passo detalhado para subir este projeto para o seu GitHub.
- **PAT_GITHUB_GUIDE.md**: Instruções sobre como gerar e usar o Personal Access Token (PAT) para autenticação segura.
