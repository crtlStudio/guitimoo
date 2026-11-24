// ============================================================
// Memória da Casinha dos números, guardada no telemóvel: para cada idade
// ('5-6', '7-8'; no Fácil não há casinha), { nivel, certasSeguidas, historico }.
// As funções vêm da "fábrica" memoriaDeJogo.js, com a chave da casinha.
// ============================================================
import { HISTORICO, NIVEIS, ajustarNivel, assinaturaDaCasinha, sortearConta } from './casinha'
import { criarMemoria } from './memoriaDeJogo'

export const { repararProgresso, lerProgresso, proximaConta, registarConta } = criarMemoria({
  chave: 'sapo:casinha',
  niveis: NIVEIS,
  historico: HISTORICO,
  sortearConta,
  ajustarNivel,
  assinatura: assinaturaDaCasinha,
})
