import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

import { Carregando } from '@/components/Comum';
import { BarraVoltar, Tela } from '@/components/ui';
import { VistaDia } from '@/components/VistaDia';
import { useCores } from '@/constants/theme';
import { useFeed } from '@/lib/feed';

export default function TelaDia() {
  const c = useCores();
  const { data } = useLocalSearchParams<{ data: string }>();
  const { status, diaPorData } = useFeed();
  const dia = data ? diaPorData(data) : undefined;

  return (
    <Tela>
      <BarraVoltar />
      {dia ? (
        <VistaDia dia={dia} />
      ) : status === 'carregando' ? (
        <Carregando />
      ) : (
        <Text style={{ color: c.suave, fontSize: 15.5 }}>Esse dia não está mais na lista recente.</Text>
      )}
    </Tela>
  );
}
