import { createClient } from "@supabase/supabase-js";

/** Só use no servidor. Retorna true se a assinatura da Cakto está ativa e dentro do prazo. */
export async function temAcessoCakto(email?: string | null): Promise<boolean> {
  if (!email) return false;
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  const { data } = await supabase
    .from("cakto_assinaturas")
    .select("status, acesso_ate")
    .eq("email", email.toLowerCase())
    .maybeSingle();
  if (!data || data.status !== "ativo") return false;
  return !data.acesso_ate || new Date(data.acesso_ate).getTime() > Date.now();
}
