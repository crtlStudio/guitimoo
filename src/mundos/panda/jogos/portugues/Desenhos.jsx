import ImagemPalavra from '../../../../comum/componentes/ImagemPalavra'

/**
 * Os desenhos do "Plural ou singular": 1 ou 2 (`segundo`). Com `genero`, é só
 * um, com o sinal do masculino (azul) ou do feminino (cor-de-rosa).
 */
function Desenhos({ imagem, segundo, genero }) {
  return (
    <>
      {/* (o \uFE0E pede o sinal em texto e não em emoji) */}
      {genero && <span style={{ color: segundo ? '#e0408f' : '#2f80d8' }}>{segundo ? '♀\uFE0E' : '♂\uFE0E'}</span>}
      <ImagemPalavra palavra={imagem} />
      {segundo && !genero && <ImagemPalavra palavra={imagem} />}
    </>
  )
}

export default Desenhos
