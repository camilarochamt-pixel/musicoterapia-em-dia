import type { ReactNode } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, estilos as ui, Tela, TituloSecao } from '@/components/ui';
import { AUTORA, GOATCOUNTER, INSTAGRAM, NOME_APP, PROFISSAO } from '@/constants/site';
import { useCores } from '@/constants/theme';

function P({ children }: { children: ReactNode }) {
  const c = useCores();
  return <Text style={[estilos.p, { color: c.texto }]}>{children}</Text>;
}

function B({ children }: { children: ReactNode }) {
  return <Text style={{ fontWeight: '700' }}>{children}</Text>;
}

export default function Sobre() {
  const c = useCores();
  return (
    <Tela>
      <Text style={[ui.tituloSerif, estilos.titulo, { color: c.texto }]}>Sobre</Text>
      <P>
        O <B>{NOME_APP}</B> traz todo dia, em português, um resumo dos artigos científicos novos sobre musicoterapia e
        intervenções musicais em saúde.
      </P>

      <TituloSecao>Como funciona</TituloSecao>
      <Cartao>
        <P>
          Toda manhã buscamos publicações novas no <B>PubMed</B> e no <B>Europe PMC</B>, as duas maiores bases públicas de
          artigos da área da saúde.
        </P>
        <P>
          Os resumos são escritos por <B>inteligência artificial (Claude)</B> a partir do resumo oficial (abstract) de
          cada artigo e organizados por tema. Os três mais relevantes do dia viram destaque, com prioridade para ensaios
          clínicos, revisões sistemáticas e estudos maiores.
        </P>
      </Cartao>

      <TituloSecao>Aviso importante</TituloSecao>
      <Cartao estilo={{ backgroundColor: c.destaqueSuave, borderColor: c.destaqueSuave }}>
        <P>
          Este conteúdo é <B>informativo e educacional</B>. Não substitui a leitura do artigo completo nem a avaliação e a
          orientação de um profissional.
        </P>
        <P>
          Resumos feitos por IA podem ter imprecisões. Antes de usar uma informação na prática clínica, confira sempre o
          artigo original: cada resumo tem o link para ele.
        </P>
      </Cartao>

      <TituloSecao>Colocar na tela do celular</TituloSecao>
      <Cartao>
        <P>
          <B>iPhone:</B> abra esta página no Safari, toque em <B>Compartilhar</B> (o quadrado com a seta para cima) e
          depois em <B>Adicionar à Tela de Início</B>.
        </P>
        <P>
          <B>Android:</B> abra no Chrome, toque no menu <B>⋮</B> e depois em <B>Instalar app</B> ou{' '}
          <B>Adicionar à tela inicial</B>.
        </P>
        <P>O ícone aparece junto com os seus apps e abre direto no resumo do dia.</P>
      </Cartao>

      <TituloSecao>Privacidade</TituloSecao>
      <Cartao>
        <P>
          Não pedimos cadastro e não coletamos dados pessoais. Seus favoritos ficam guardados só no seu aparelho.
        </P>
        {GOATCOUNTER ? (
          <P>
            Contamos as visitas de forma anônima, com o <B>GoatCounter</B>, sem cookies, só para saber quantas pessoas usam
            a página.
          </P>
        ) : null}
      </Cartao>

      {AUTORA || INSTAGRAM ? (
        <>
          <TituloSecao>Quem faz</TituloSecao>
          <Cartao>
            {AUTORA ? (
              <P>
                O {NOME_APP} é um projeto de <B>{AUTORA}</B>
                {PROFISSAO ? `, ${PROFISSAO}` : ''}.
              </P>
            ) : null}
            {INSTAGRAM ? (
              <>
                <P>Sugestões, dúvidas ou um artigo que ficou de fora? Fale comigo no Instagram.</P>
                <View style={{ marginTop: 4 }}>
                  <Botao
                    texto={`@${INSTAGRAM}`}
                    icone="abrir"
                    principal
                    aoTocar={() => Linking.openURL(`https://www.instagram.com/${INSTAGRAM}/`)}
                  />
                </View>
              </>
            ) : null}
          </Cartao>
        </>
      ) : null}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: 32, lineHeight: 38, marginBottom: 12 },
  p: { fontSize: 15.5, lineHeight: 23, marginBottom: 8 },
});
