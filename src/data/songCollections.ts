
//import type { Song } from './songs';

export type SongCollection =
  | 'Carnatic Classical'
  | 'Bharatanatyam Repertoire';

interface SongClassification {
  collection: SongCollection;
  repertoireType: string;
}

export const songClassifications: Record<
  string,
  SongClassification
> = {
  'bhagyada-lakshmi-baramma': {
    collection: 'Bharatanatyam Repertoire',
    repertoireType: 'Devaranama',
  },
  'krishna-nee-begane-baaro': {
    collection: 'Bharatanatyam Repertoire',
    repertoireType: 'Devaranama',
  },
  'alaipayuthey-kanna': {
    collection: 'Carnatic Classical',
    repertoireType: 'Kriti',
  },
  'chinnanchiru-kiliye': {
    collection: 'Bharatanatyam Repertoire',
    repertoireType: 'Kannamma Pattu',
  },
  'brahmam-okate': {
    collection: 'Bharatanatyam Repertoire',
    repertoireType: 'Sankirtana',
  },
  'jo-achyutananda': {
    collection: 'Bharatanatyam Repertoire',
    repertoireType: 'Keertana',
  },
  'nagumomu-ganaleni': {
    collection: 'Carnatic Classical',
    repertoireType: 'Kriti',
  },
  'chandana-charchita': {
    collection: 'Bharatanatyam Repertoire',
    repertoireType: 'Ashtapadi',
  },
  'bhavayami-gopalabalam': {
    collection: 'Bharatanatyam Repertoire',
    repertoireType: 'Keertana',
  },
  'bhogindra-shayinam': {
    collection: 'Carnatic Classical',
    repertoireType: 'Kriti',
  },
};
