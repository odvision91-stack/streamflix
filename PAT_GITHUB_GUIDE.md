# Guia de Uso de Personal Access Token (PAT) do GitHub

Este guia explica o que é um Personal Access Token (PAT) do GitHub, por que ele é importante para a segurança e como você pode gerá-lo e usá-lo para autenticar suas operações Git via linha de comando.

## O que é um Personal Access Token (PAT)?

Um **Personal Access Token (PAT)** é uma alternativa segura à sua senha do GitHub para autenticação ao usar a API do GitHub ou a linha de comando Git. Em vez de usar sua senha, que concede acesso total à sua conta, um PAT pode ser configurado com permissões específicas (escopos), limitando o que ele pode fazer. Isso é crucial para a segurança, especialmente ao trabalhar com repositórios públicos ou em ambientes onde sua senha não deve ser exposta.

## Por que usar um PAT?

- **Segurança Aprimorada**: Você pode revogar um PAT a qualquer momento sem alterar sua senha principal do GitHub.
- **Controle de Permissões**: Defina exatamente o que o token pode acessar (por exemplo, apenas repositórios, ou apenas gists).
- **Automação**: Ideal para scripts e automações que precisam interagir com o GitHub sem a necessidade de intervenção manual de senha.

## Como Gerar um Personal Access Token (PAT)

Siga estes passos para gerar um novo PAT no GitHub:

1. **Acesse as Configurações do Desenvolvedor**: 
   - Faça login no seu GitHub.
   - Clique na sua foto de perfil no canto superior direito e selecione **"Settings"** (Configurações).
   - No menu lateral esquerdo, clique em **"Developer settings"** (Configurações do desenvolvedor).
   - Clique em **"Personal access tokens"** (Tokens de acesso pessoal) e depois em **"Tokens (classic)"**.

2. **Gere um Novo Token**: 
   - Clique em **"Generate new token"** (Gerar novo token) e selecione **"Generate new token (classic)"**.

3. **Configure o Token**: 
   - **Note**: Dê um nome descritivo ao seu token (ex: `streamflix-cli-access`).
   - **Expiration**: Defina um prazo de validade para o token (recomendado para segurança).
   - **Select scopes**: Marque as permissões necessárias. Para a maioria das operações de push/pull em repositórios, você precisará de:
     - `repo` (para acesso total a repositórios privados e públicos)
     - `workflow` (se você planeja usar GitHub Actions)

4. **Gere o Token**: 
   - Clique em **"Generate token"** (Gerar token) na parte inferior da página.

5. **Salve o Token**: 
   - **IMPORTANTE**: Copie o token gerado imediatamente. Ele só será exibido uma vez e você não poderá recuperá-lo depois de sair da página. Guarde-o em um local seguro (como um gerenciador de senhas).

## Como Usar o PAT com Git na Linha de Comando

Quando você for solicitado a inserir seu nome de usuário e senha ao fazer um `git push` ou `git pull`, use seu PAT no lugar da senha.

```bash
# Exemplo de push para o GitHub
git push -u origin main

# Quando solicitado:
# Username for 'https://github.com': SEU_USUARIO_GITHUB
# Password for 'https://SEU_USUARIO_GITHUB@github.com': SEU_PERSONAL_ACCESS_TOKEN_AQUI
```

Alternativamente, você pode configurar o Git para armazenar suas credenciais, incluindo o PAT, para evitar digitá-lo repetidamente. O GitHub CLI é a maneira recomendada de fazer isso, pois ele gerencia as credenciais de forma segura.

### Usando o GitHub CLI (Recomendado)

1. **Instale o GitHub CLI**: Siga as instruções em [cli.github.com](https://cli.github.com/).

2. **Faça Login**: 
   ```bash
   gh auth login
   ```
   Siga as instruções na tela. Ele irá abrir uma página no seu navegador para autenticação e, em seguida, configurará suas credenciais automaticamente.

Com o GitHub CLI configurado, você não precisará mais digitar seu PAT manualmente para cada operação Git.

## Referências

- [Criando um personal access token - GitHub Docs](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token) [1]
- [Sobre a autenticação no GitHub - GitHub Docs](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/about-authentication-to-github) [2]
- [GitHub CLI](https://cli.github.com/) [3]
