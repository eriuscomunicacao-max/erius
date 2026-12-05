-- =========================================================
-- Pagamento da assinatura pela Cakto (Pix dentro do app)
-- Rode inteiro no SQL Editor. Pode rodar mais de uma vez.
-- =========================================================
alter table public.assinaturas
  add column if not exists cakto_nome text,
  add column if not exists cakto_email text,
  add column if not exists cakto_doc text,
  add column if not exists cakto_telefone text,
  add column if not exists cakto_pedido_id text,
  add column if not exists cakto_pix_qr text,
  add column if not exists cakto_pix_expira timestamptz,
  add column if not exists cakto_pix_valor numeric(10,2),
  add column if not exists cakto_pix_quantidade integer,
  add column if not exists cakto_assinatura_id text,
  add column if not exists cakto_ultimo_pago text;

create index if not exists assinaturas_cakto_pedido_idx on public.assinaturas (cakto_pedido_id);
create index if not exists assinaturas_cakto_assinatura_idx on public.assinaturas (cakto_assinatura_id);
