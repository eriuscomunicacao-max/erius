# OrçaGrafica

Gestão para gráficas e comunicação visual: orçamentos (PDF), ordens de serviço, clientes/pedidos, gastos, fluxo de caixa, materiais e o "Meu Assessor" (envelopes do dinheiro recebido).
Next.js 14 + Supabase (Auth, Postgres com RLS, Storage) + Vercel.

## Subir em 4 passos

1. **Supabase**: crie um projeto novo. No SQL Editor, cole `supabase/schema.sql` inteiro e rode (começa zerado, sem dados).
   - Authentication > URL Configuration: coloque a URL do site (Vercel) em *Site URL*.
   - Authentication > Providers > Email: deixe a confirmação de e-mail ligada (recomendado).
2. **Git**: `git init`, confira que `.env*` não aparece em `git status`, e suba para um repositório novo.
3. **Vercel**: importe o repositório e adicione as variáveis (veja `.env.example`):
   - `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings > API)
   - `SUPABASE_SERVICE_ROLE_KEY` (mesma tela; só servidor) e as variáveis da Cakto (veja **Assinatura** abaixo)
4. Abra o site, **crie a conta**, informe o nome da empresa e complete logo, cores e dados em **Configurações**.

Local: `npm install`, copie `.env.example` para `.env.local`, preencha e rode `npm run dev`.

## Segurança (como funciona)

- **Isolamento por empresa no banco**: toda tabela tem `empresa_id` e RLS (`tenant_isolation`). O app usa a chave **anon + sessão do usuário**, então o banco barra qualquer acesso a dados de outra empresa, mesmo mexendo na URL ou chamando a API pelo navegador.
- **IDs em UUID** (não dá pra adivinhar `/os/1`). O número da OS/orçamento exibido (#0001) é um sequencial por empresa.
- FKs compostas `(id, empresa_id)` impedem ligar registros de empresas diferentes.
- A chave pública (`anon`) não tem permissão em nenhuma tabela. Só usuário logado.
- Logo em bucket **privado**, cada empresa só acessa a própria pasta. Envio valida o conteúdo real do arquivo (PNG/JPG, até 2 MB).
- `middleware.ts` valida a sessão no servidor do Supabase em toda rota (exceto login e cadastro).
- A chave do Supabase aparece no navegador por design (anon key); a proteção é o RLS. **Nunca** use `service_role` com `NEXT_PUBLIC_`.
- `.env*` está no `.gitignore`.

## Personalização por empresa

Em **Configurações**: nome, CNPJ, telefone, e-mail, endereço, **logo** e **duas cores**. Os PDFs (orçamento, OS e relatório) usam logo, dados e cores da empresa.

## Olhinho

O botão de olho no cabeçalho oculta todos os valores em R$ (inclusive eixos e tooltips dos gráficos). A escolha fica salva no navegador.

## Materiais

Tela **Materiais**: nome, unidade (un, m, m², folha, milheiro, kg...), custo, fornecedor e estoque. Serve para gráfica digital e offset.

## Assinatura, teste grátis e Cakto

- Toda conta nova ganha **3 dias de teste grátis**. Acabou o teste sem pagar, o app bloqueia tudo (middleware **e** banco) e mostra só a tela **Assinatura**. Os dados continuam salvos e podem ser lidos; só não dá pra criar/alterar.
- O pagamento é um **Pix gerado dentro do app pela API da Cakto** (QR Code e copia e cola, com confirmação automática na tela). Cada mês o cliente paga um novo Pix pelo botão da tela Assinatura. O acesso vale até o pagamento + 1 mês + 3 dias de carência. Funcionário extra soma uma mensalidade por vaga (o Pix já sai com o valor certo).
- O usuário **não consegue** liberar o próprio acesso: a tabela `assinaturas` só é escrita pelo servidor (service_role).

### Configurar a Cakto
1. No SQL Editor do Supabase, rode `supabase/migracao-cakto.sql` (cria as colunas novas de `assinaturas`).
2. Na Cakto, em **Integrações > Cakto API**, crie uma **Chave de API** com os escopos `read`, `write`, `payments` e `orders`. Guarde o `client_id` e o `client_secret`.
3. No Netlify, adicione: `CAKTO_CLIENT_ID`, `CAKTO_CLIENT_SECRET`, `CAKTO_OFFER_ID` (id da oferta, o trecho do link antes do `_`, ex.: `dgiq4sa`), `PLANO_VALOR` (igual ao preço da oferta, só para exibir; ex.: `49`), `CAKTO_WEBHOOK_SECRET` e `SUPABASE_SERVICE_ROLE_KEY`. Faça um novo deploy.
4. Webhook (confirma o pagamento mesmo com a tela fechada): na Cakto, **Integrações > Webhooks**, URL `https://SEU-SITE/api/webhooks/cakto`, com os eventos `purchase_approved`, `subscription_renewed`, `refund` e `chargeback`. Mesmo sem o webhook, a tela de pagamento confere na Cakto a cada ~20 s.
5. Teste: crie uma conta, vá em Assinatura, preencha os dados, pague o Pix e veja o acesso liberar.

### Acesso livre (sem cobrança) para uma conta
No SQL Editor do Supabase (troque o e-mail):
```sql
update public.assinaturas set acesso_gratis = true, status = 'gratis'
where empresa_id in (select m.empresa_id from public.membros m join auth.users u on u.id = m.user_id where u.email = 'SEU@EMAIL.COM');
```

## Equipe (funcionários)

- Em **Equipe** o dono gera um link de convite (vale 7 dias, uso único). O funcionário cria o próprio login e entra de qualquer computador.
- O funcionário vê **só a tela Produção**: ordens de serviço em andamento com itens, quantidades, prazo, observações e o **arquivo de layout**. Ele pode mover a OS entre *aberta / em produção / pronta*. **Não vê valores, clientes, caixa, orçamentos, configurações nem assinatura.**
- A separação é garantida no **banco** (RLS + funções `producao_os`, `producao_itens`, `os_mudar_status`), não só no menu: mesmo chamando a API direto, o funcionário não lê nada além da produção.
- **Cobrança:** 1 funcionário incluso. Cada adicional soma o valor do plano na mensalidade (o próximo Pix já sai com o valor novo). Vagas adicionais só com assinatura ativa. Remover funcionário ou cancelar convite baixa a cobrança.
- **Arquivos de layout:** o dono anexa na OS (PNG, JPG, WEBP ou PDF, até 10 MB). O envio vai direto do navegador pro Storage (bucket privado `layouts`), e quem vê usa links temporários.
