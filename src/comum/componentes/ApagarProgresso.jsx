import { motion } from 'motion/react'
import { useState, useSyncExternalStore } from 'react'
import { inscrever as inscreverEstrelas, totalAtual } from '../estrelas'
import { apagarProgresso, mudarProgresso } from '../progresso/estado'
import { NIVEIS_POR_MUNDO, abrirTudo, apagarNivel, estrelasDosNiveis, tudoAberto } from '../progresso/mundos'
import { perfilAtivo, resumoDoProgresso } from '../progresso/progresso'
import { porExtenso } from '../progresso/textos'
import { MASCOTES } from '../progresso/config'
import CabecaMascote from './CabecaMascote'
import { useProgresso } from './useProgresso'
import styles from './ApagarProgresso.module.css'

/**
 * A parte só para adultos (dentro da janela das Definições): abrir ou fechar
 * todos os níveis do mundo de cada mascote, e apagar o progresso.
 * Passos:
 * 1. 'adulto': escrever um número que aparece por extenso ("setenta e três").
 *    Quem ainda não lê não passa daqui.
 * 2. 'menu': um interruptor por mascote com mundo (tudo aberto / tudo fechado,
 *    por omissão fechado; não mexe nas estrelas) e o botão para apagar.
 * 3. 'escolher': apagar tudo, ou só um nível do mundo da mascote escolhida
 *    (escolhe-se a mascote e o nível, ex.: o nível 2 da Ilha do Sapo; os
 *    níveis a seguir também se apagam).
 * 4. 'confirmar' (tudo) ou 'confirmarNivel': mostra o que se vai perder;
 *    "Cancelar" é o botão grande.
 * Tudo: apaga as estrelas, as peças, os projetos e o total ⭐ (o nível de
 * dificuldade e a mascote ficam). Um nível: só as estrelas desse nível e dos seguintes.
 *
 * Props:
 * - numero: o número a escrever (20 a 99; escolhido por quem abre)
 * - aoCancelar: volta às Definições
 * - aoApagar: depois de apagar (fecha e volta aos jogos)
 */
function ApagarProgresso({ numero, aoCancelar, aoApagar }) {
  const progresso = useProgresso()
  const [passo, setPasso] = useState('adulto')
  const [nivelEscolhido, setNivelEscolhido] = useState(null) // o nível a apagar (1 a 5)
  // A mascote de quem se apaga um nível (começa na que está escolhida no jogo)
  const [mascoteId, setMascoteId] = useState(() => (progresso ? perfilAtivo(progresso).mascoteAtiva : null) ?? MASCOTES[0].id)
  const mascote = MASCOTES.find((m) => m.id === mascoteId) ?? MASCOTES[0]
  const [escrito, setEscrito] = useState('')
  const [errou, setErrou] = useState(0) // conta os erros (para o abanão repetir)
  const estrelas = useSyncExternalStore(inscreverEstrelas, totalAtual)

  function verificar(evento) {
    evento.preventDefault() // o formulário não recarrega a página
    if (Number(escrito.trim()) === numero) {
      setPasso('menu')
    } else {
      setErrou((n) => n + 1)
      setEscrito('')
    }
  }

  function apagar() {
    apagarProgresso()
    aoApagar()
  }

  function apagarSoONivel() {
    mudarProgresso((p) => apagarNivel(p, mascoteId, nivelEscolhido))
    aoApagar()
  }

  // As estrelas de cada nível do mundo da mascote escolhida (ex.: [100, 35, 0, 0, 0])
  const doMundo = progresso ? estrelasDosNiveis(progresso, mascoteId) : Array(NIVEIS_POR_MUNDO).fill(0)
  // Apagar o nível N apaga também os seguintes: as estrelas que se perdem
  const aPerder = (n) => doMundo.slice(n - 1).reduce((soma, e) => soma + e, 0)

  if (passo === 'menu') {
    return (
      <div className={styles.caixa}>
        <h2 className={styles.titulo}>🔒 Só para adultos</h2>
        <p className={styles.frase}>Os níveis de cada mascote:</p>
        {MASCOTES.filter((m) => m.mundo).map((m) => {
          const aberto = progresso ? tudoAberto(progresso, m.id) : false
          return (
            <button
              key={m.id}
              type="button"
              role="switch"
              aria-checked={aberto}
              className={`${styles.interruptor} ${aberto ? styles.ligado : ''}`}
              onClick={() => mudarProgresso((p) => abrirTudo(p, m.id, !aberto))}
            >
              <span>
                <span className={styles.cabeca} aria-hidden="true">
                  <CabecaMascote mascote={m} />
                </span>{' '}
                {m.nome}
              </span>
              <span>{aberto ? '🔓 Desbloqueados' : '🔒 Bloqueados'}</span>
            </button>
          )
        })}
        <p className={styles.nota}>Bloqueados: cada nível abre com 100 ⭐ no anterior. As estrelas não se perdem.</p>
        <div className={styles.botoes}>
          <button type="button" className={styles.cancelar} onClick={aoCancelar}>
            Pronto
          </button>
          <button type="button" className={styles.apagar} onClick={() => setPasso('escolher')}>
            🗑️ Apagar o progresso
          </button>
        </div>
      </div>
    )
  }

  if (passo === 'escolher') {
    return (
      <div className={styles.caixa}>
        <h2 className={styles.titulo}>O que queres apagar?</h2>

        {/* 1. A mascote (o mundo) */}
        <p className={styles.frase}>Só um nível. Escolhe a mascote:</p>
        <div className={styles.mascotes} role="radiogroup" aria-label="Escolhe a mascote">
          {MASCOTES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={m.id === mascoteId}
              className={`${styles.mascote} ${m.id === mascoteId ? styles.mascoteEscolhida : ''}`}
              onClick={() => setMascoteId(m.id)}
            >
              <span className={styles.cabeca} aria-hidden="true">
                <CabecaMascote mascote={m} />
              </span>{' '}
              {m.nome}
            </button>
          ))}
        </div>

        {/* 2. O nível do mundo dessa mascote */}
        {mascote && (
          <>
            <p className={styles.frase}>E o nível do mundo d{mascote.chamada}:</p>
            <div className={styles.niveis} role="group" aria-label="Escolhe o nível">
              {doMundo.map((estrelasDoNivel, i) => {
                const numero = i + 1
                const vazio = aPerder(numero) === 0 // nada para apagar daqui para a frente
                return (
                  <button
                    key={numero}
                    type="button"
                    className={styles.nivel}
                    disabled={vazio}
                    onClick={() => {
                      setNivelEscolhido(numero)
                      setPasso('confirmarNivel')
                    }}
                  >
                    <span className={styles.nivelNumero}>{numero}</span>
                    <span className={styles.nivelEstrelas}>⭐ {estrelasDoNivel}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}

        <div className={styles.botoes}>
          <button type="button" className={styles.cancelar} onClick={() => setPasso('menu')} autoFocus>
            Cancelar
          </button>
          <button type="button" className={styles.apagar} onClick={() => setPasso('confirmar')}>
            Apagar tudo
          </button>
        </div>
      </div>
    )
  }

  if (passo === 'confirmarNivel') {
    const perdidas = aPerder(nivelEscolhido)
    const ultimo = nivelEscolhido === NIVEIS_POR_MUNDO
    return (
      <div className={styles.caixa}>
        <h2 className={styles.titulo}>
          Apagar o nível {nivelEscolhido} d{mascote.chamada}?
        </h2>
        <p className={styles.frase}>
          Vão ser apagadas as estrelas do nível <strong>{nivelEscolhido}</strong>
          {ultimo ? '' : ` e dos níveis a seguir (${nivelEscolhido + 1} a ${NIVEIS_POR_MUNDO})`}:
        </p>
        <ul className={styles.lista}>
          <li>
            ⭐ {perdidas} {perdidas === 1 ? 'estrela' : 'estrelas'}
          </li>
        </ul>
        <p className={styles.nota}>
          Os níveis de antes, as peças e o total de estrelas ficam. A criança volta a jogar o nível{' '}
          {nivelEscolhido} desde o início. Não dá para desfazer.
        </p>
        <div className={styles.botoes}>
          <button type="button" className={styles.cancelar} onClick={() => setPasso('escolher')} autoFocus>
            Cancelar
          </button>
          <button type="button" className={styles.apagar} onClick={apagarSoONivel}>
            Apagar o nível {nivelEscolhido}
          </button>
        </div>
      </div>
    )
  }

  if (passo === 'adulto') {
    return (
      <form className={`${styles.caixa} ${styles.adulto}`} onSubmit={verificar}>
        <h2 className={styles.titulo}>🔒 Só para adultos</h2>
        <label className={styles.frase} htmlFor="apagar-numero">
          Para continuar, escreve em algarismos o número:
          <strong className={styles.numero}>{porExtenso(numero)}</strong>
        </label>
        <motion.input
          key={errou}
          id="apagar-numero"
          className={`${styles.campo} ${errou ? styles.campoErrado : ''}`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={2}
          value={escrito}
          onChange={(e) => setEscrito(e.target.value.replace(/\D/g, ''))}
          animate={errou ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
          transition={{ duration: 0.4 }}
          aria-invalid={errou > 0}
          autoFocus
        />
        <div className={styles.botoes}>
          <button type="button" className={styles.cancelar} onClick={aoCancelar}>
            Cancelar
          </button>
          <button type="submit" className={styles.continuar} disabled={escrito.length === 0}>
            Continuar
          </button>
        </div>
      </form>
    )
  }

  const { pecas, projetos } = progresso ? resumoDoProgresso(progresso) : { pecas: 0, projetos: 0 }

  return (
    <div className={styles.caixa}>
      <h2 className={styles.titulo}>Apagar o progresso?</h2>
      <p className={styles.frase}>Vai ser apagado:</p>
      <ul className={styles.lista}>
        <li>
          ⭐ {estrelas} {estrelas === 1 ? 'estrela' : 'estrelas'}
        </li>
        <li>
          🧱 {pecas} {pecas === 1 ? 'peça' : 'peças'}
        </li>
        <li>
          🏠 {projetos} {projetos === 1 ? 'projeto acabado' : 'projetos acabados'}
        </li>
      </ul>
      <p className={styles.nota}>O nível e a mascote escolhida ficam. Não dá para desfazer.</p>
      <div className={styles.botoes}>
        <button type="button" className={styles.cancelar} onClick={() => setPasso('escolher')} autoFocus>
          Cancelar
        </button>
        <button type="button" className={styles.apagar} onClick={apagar}>
          Apagar tudo
        </button>
      </div>
    </div>
  )
}

export default ApagarProgresso
