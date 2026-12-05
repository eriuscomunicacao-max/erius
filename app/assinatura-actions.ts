"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/supabase";
import { adminDb } from "@/lib/supabase-admin";
import { getEmpresa } from "@/lib/empresa";
import { getAssinatura } from "@/lib/assinatura";

const voltar = (msg: string): never => redirect(`/assinatura?erro=${encodeURIComponent(msg)}`);

/** Valida CPF (11) ou CNPJ (14) pelos dígitos verificadores. */
function documentoValido(d: string) {
  if (!/^\d+$/.test(d) || /^(\d)\1+$/.test(d)) return false;
  const dig = (base: string, pesos: number[]) => {
    const s = base.split("").reduce((t, n, i) => t + Number(n) * pesos[i], 0);
    const r = (s * 10) % 11;
    return r === 10 ? 0 : r;
  };
  if (d.length === 11) {
    const p1 = [10, 9, 8, 7, 6, 5, 4, 3, 2], p2 = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2];
    return dig(d.slice(0, 9), p1) === Number(d[9]) && dig(d.slice(0, 10), p2) === Number(d[10]);
  }
  if (d.length === 14) {
    const p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2], p2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    return dig(d.slice(0, 12), p1) === Number(d[12]) && dig(d.slice(0, 13), p2) === Number(d[13]);
  }
  return false;
}

export async function iniciarAssinatura(fd: FormData) {
  const emp = await getEmpresa();
  const a = await getAssinatura();
  if (!a) return voltar("Assinatura não encontrada. Saia e entre de novo.");

  const nome = String(fd.get("nome") ?? "").trim() || emp.nome;
  const email = String(fd.get("email") ?? "").trim();
  const doc = String(fd.get("cpf_cnpj") ?? "").replace(/\D/g, "");
  const telefone = String(fd.get("telefone") ?? "").replace(/\D/g, "");
  if (!email.includes("@")) return voltar("Informe um e-mail válido.");
  if (!documentoValido(doc)) return voltar("CPF ou CNPJ inválido. Confira os números.");
  if (telefone.length < 10 || telefone.length > 13) return voltar("Informe um WhatsApp válido com DDD.");

  const { error } = await adminDb()
    .from("assinaturas")
    .update({ cakto_nome: nome, cakto_email: email, cakto_doc: doc, cakto_telefone: telefone })
    .eq("empresa_id", emp.id);
  if (error) {
    console.error("iniciarAssinatura:", error.message);
    return voltar("Não foi possível salvar seus dados agora. Tente de novo.");
  }
  redirect("/assinatura/pagar");
}

export async function abrirCobranca() {
  await getEmpresa();
  const a = await getAssinatura();
  if (!a?.cakto_doc) return voltar("Você ainda não iniciou uma assinatura.");
  redirect("/assinatura/pagar?renovar=1");
}

/** Cada mensalidade é um Pix avulso, então "cancelar" só deixa de oferecer a renovação: o acesso segue até o fim do período pago. */
export async function cancelarMinhaAssinatura() {
  const emp = await getEmpresa();
  const a = await getAssinatura();
  if (!a?.cakto_doc) return voltar("Você não tem assinatura ativa.");
  const { error } = await adminDb().from("assinaturas").update({ status: "cancelado" }).eq("empresa_id", emp.id);
  if (error) {
    console.error("cancelar:", error.message);
    return voltar("Não foi possível cancelar agora. Tente de novo em instantes.");
  }
  revalidatePath("/assinatura");
  redirect("/assinatura?ok=" + encodeURIComponent("Assinatura cancelada. Você continua com acesso até o fim do período já pago."));
}

export async function sairDaTelaAssinatura() {
  await db().auth.signOut();
  redirect("/login");
}
