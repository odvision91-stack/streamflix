# Guia de Publicação no GitHub

Este documento fornece instruções passo a passo para publicar o projeto Streamflix no GitHub.

## Pré-requisitos

Antes de começar, certifique-se de ter:

- Uma conta no GitHub (crie uma em [github.com](https://github.com) se ainda não tiver)
- Git instalado no seu computador
- O projeto Streamflix já inicializado como repositório Git (já feito neste projeto)

## Passos para Publicação

### 1. Criar um Novo Repositório no GitHub

1. Acesse [github.com](https://github.com) e faça login na sua conta
2. Clique no botão **"+"** no canto superior direito e selecione **"New repository"**
3. Preencha as informações do repositório:
   - **Repository name**: `streamflix` (ou o nome que preferir)
   - **Description**: "Agregador de mídia estilo Netflix para React Native"
   - **Visibility**: Escolha entre **Public** (público) ou **Private** (privado)
   - **NÃO** marque a opção "Initialize this repository with a README" (já temos um README)
4. Clique em **"Create repository"**

### 2. Conectar o Repositório Local ao GitHub

Após criar o repositório no GitHub, você verá uma página com instruções. Execute os seguintes comandos no terminal, dentro da pasta do projeto:

```bash
# Adicionar o repositório remoto (substitua SEU_USUARIO pelo seu nome de usuário do GitHub)
git remote add origin https://github.com/SEU_USUARIO/streamflix.git

# Enviar o código para o GitHub
git push -u origin main
```

Se solicitado, insira suas credenciais do GitHub. **Nota**: O GitHub exige o uso de um **Personal Access Token (PAT)** em vez da sua senha comum para autenticação via linha de comando. Consulte o arquivo `PAT_GITHUB_GUIDE.md` para o passo a passo de como gerar e usar seu token.

### 3. Verificar a Publicação

Após executar os comandos acima, atualize a página do repositório no GitHub. Você deverá ver todos os arquivos do projeto publicados.

## Instalação do Projeto por Outros Usuários

Agora que o projeto está no GitHub, qualquer pessoa pode instalá-lo seguindo estes passos:

### Clonar o Repositório

```bash
git clone https://github.com/SEU_USUARIO/streamflix.git
cd streamflix
```

### Instalar Dependências

```bash
pnpm install
```

### Configurar Variáveis de Ambiente

1. Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edite o arquivo `.env` e preencha com suas credenciais

### Executar o Projeto

```bash
pnpm dev
```

## Atualizações Futuras

Quando você fizer alterações no projeto e quiser atualizá-las no GitHub:

```bash
# Adicionar as alterações
git add .

# Fazer commit das alterações
git commit -m "Descrição das alterações"

# Enviar para o GitHub
git push
```

## Recursos Adicionais

- [Documentação do Git](https://git-scm.com/doc)
- [Guia do GitHub](https://docs.github.com)
- [Documentação do Expo](https://docs.expo.dev)

---

**Nota**: Lembre-se de nunca compartilhar suas credenciais ou chaves de API no repositório público. Use sempre o arquivo `.env` (que está no `.gitignore`) para armazenar informações sensíveis.
