import { type RefObject } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScoreRing from './ScoreRing';
import type { BeerAnalysis } from '@/lib/types';

type Props = {
  imageUri: string;
  beer: BeerAnalysis;
  rating: number;
  review: string;
  cardRef: RefObject<View | null>;
};

/**
 * Card 4:5 mostrado na tela. Todas as medidas usam a unidade `u` (largura/360), então o
 * visual é idêntico em qualquer tamanho; a exportação reamostra para 1080×1350 (ver tela Analisar).
 */
export default function ShareCard({ imageUri, beer, rating, review, cardRef }: Props) {
  const { width: screen } = useWindowDimensions();
  const width = Math.min(360, screen - 32);
  const u = width / 360;

  return (
    <View
      ref={cardRef}
      collapsable={false}
      style={{ width, height: width * 1.25, backgroundColor: '#2B3A85', alignSelf: 'center', overflow: 'hidden' }}
    >
      {/* fundo em degradê simulado com duas faixas (evita dependência extra) */}
      <View style={{ position: 'absolute', inset: 0, backgroundColor: '#2B3A85' }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: width * 0.7, backgroundColor: '#2A1410' }} />

      <View style={{ height: width * 0.7 }}>
        <Image source={{ uri: imageUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        <View
          style={{
            position: 'absolute', left: 12 * u, bottom: 10 * u, flexDirection: 'row', alignItems: 'center',
            gap: 6 * u, backgroundColor: 'rgba(42,20,16,0.78)', borderRadius: 999,
            paddingVertical: 4 * u, paddingLeft: 5 * u, paddingRight: 12 * u,
          }}
        >
          <Image source={require('../../assets/logo.png')} style={{ width: 24 * u, height: 24 * u, borderRadius: 7 * u }} />
          <Text style={{ color: '#F8F4EC', fontWeight: '800', fontSize: 15 * u }}>Beerlyze</Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 18 * u, paddingTop: 14 * u, flex: 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 * u }}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={2} style={{ color: '#F8F4EC', fontWeight: '800', fontSize: 22 * u, lineHeight: 24 * u }}>
              {beer.name}
            </Text>
            <Text numberOfLines={1} style={{ color: 'rgba(248,244,236,0.8)', fontSize: 12 * u, marginTop: 3 * u }}>
              {beer.style}
              {beer.brewery ? ` · ${beer.brewery}` : ''}
            </Text>
          </View>
          <ScoreRing score={beer.score} size={52 * u} light />
        </View>

        <Text style={{ color: '#F8F4EC', fontSize: 12 * u, marginTop: 8 * u }}>
          {beer.abv != null ? `${beer.abv}% ABV` : '— ABV'}   {beer.ibu != null ? `${beer.ibu} IBU` : '— IBU'}   {beer.country}
        </Text>

        <View style={{ flexDirection: 'row', gap: 2 * u, marginTop: 8 * u }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Ionicons key={n} name={n <= rating ? 'star' : 'star-outline'} size={17 * u} color="#EEA903" />
          ))}
        </View>

        {review ? (
          <Text numberOfLines={3} style={{ color: 'rgba(248,244,236,0.92)', fontSize: 12 * u, marginTop: 6 * u }}>
            “{review}”
          </Text>
        ) : null}
      </View>
    </View>
  );
}
