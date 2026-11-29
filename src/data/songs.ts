// Song Explorer data: public-domain classical compositions for abhinaya study.
//
// Every lyric line carries a two-tier translation:
//   1. `words`   - word-to-word gloss (transliteration + literal English), in sung order
//   2. `meaning` - contextual line meaning, plus a `bhava` note for the dancer
//
// Transliteration conventions (kept consistent across languages):
//   long vowels ā ī ū ē ō; retroflex ṭ ḍ ṇ ḷ; sibilants ś ṣ; nasals ṅ ñ ṁ; vocalic ṛ;
//   'ch' for the palatal (च / చ / ಚ / ச), 'zh' for Tamil ழ.

export type SongLanguage = 'Kannada' | 'Tamil' | 'Telugu' | 'Sanskrit';

export interface WordGloss {
  /** Transliteration of the word, e.g. 'bhāgyada' */
  word: string;
  /** Literal English meaning */
  meaning: string;
}

export interface LyricLine {
  /** Line in original script (Kannada / Tamil / Telugu / Devanagari) */
  original: string;
  /** Romanized line */
  transliteration: string;
  /** Word-to-word breakdown covering every word of the transliteration, in order */
  words: WordGloss[];
  /** Line-by-line contextual English meaning */
  meaning: string;
  /** Dancer's note: emotion, perspective, suggested hastas or expressions */
  bhava: string;
}

export interface SongSection {
  name: 'Pallavi' | 'Anupallavi' | 'Charanam' | 'Charanam 2' | 'Ashtapadi' | 'Dhruva';
  lines: LyricLine[];
}

export interface Song {
  /** kebab-case slug */
  id: string;
  title: string;
  composer: string;
  /** e.g. '1484–1564' */
  composerEra: string;
  language: SongLanguage;
  raga: string;
  tala: string;
  category: 'Devotional' | 'Krishna' | 'Shringara' | 'Philosophical' | 'Lullaby' | 'Nature';
  /** Deity or theme, e.g. 'Lakshmi' */
  deity: string;
  /** e.g. 'Devaranama', 'Kriti', 'Keertana', 'Ashtapadi', 'Padam' */
  form: string;
  /** 2-3 sentence overview of the composition's story and why it is danced */
  summary: string;
  /** Dominant rasa, e.g. 'Bhakti', 'Shringara', 'Vatsalya' */
  rasa: string;
  /** 2-3 sentences of practical abhinaya guidance for the whole piece */
  danceNotes: string;
  sections: SongSection[];
}

const g = (word: string, meaning: string): WordGloss => ({ word, meaning });

export const songs: Song[] = [
  // ---------------------------------------------------------------------------
  // 1. Bhagyada Lakshmi Baramma
  // ---------------------------------------------------------------------------
  {
    id: 'bhagyada-lakshmi-baramma',
    title: 'Bhagyada Lakshmi Baramma',
    composer: 'Purandara Dasa',
    composerEra: '1484–1564',
    language: 'Kannada',
    raga: 'Madhyamavati',
    tala: 'Adi',
    category: 'Devotional',
    deity: 'Lakshmi',
    form: 'Devaranama',
    summary:
      'Purandara Dasa invites Lakshmi, goddess of fortune, to walk into the devotee\'s home step by step, her anklets ringing. Sung at Friday pujas and housewarmings across Karnataka, it is a favourite opening piece because its imagery of arrival, welcome and blessing is so vivid and visual.',
    rasa: 'Bhakti',
    danceNotes:
      'The whole piece is an invitation: keep the gaze lifted towards the threshold and the body slightly leaning forward in welcome. Build the image of Lakshmi gradually, from her feet and anklets to her radiance, and return to a soft, beckoning "bārammā" with Pataka or Ardhapataka drawing her in at every pallavi.',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'ಭಾಗ್ಯದ ಲಕ್ಷ್ಮೀ ಬಾರಮ್ಮಾ',
            transliteration: 'bhāgyada lakṣmī bārammā',
            words: [
              g('bhāgyada', 'of fortune'),
              g('lakṣmī', 'Lakshmi'),
              g('bārammā', 'come, O mother'),
            ],
            meaning: 'O Lakshmi, goddess of fortune, please come to us, mother.',
            bhava:
              'Stand at the doorway as the devotee; show Kapittha (Lakshmi holding lotuses) on both sides, then draw her in with a gentle beckoning Pataka and an expectant, lifted gaze.',
          },
          {
            original: 'ನಮ್ಮಮ್ಮ ನೀ ಸೌಭಾಗ್ಯದ ಲಕ್ಷ್ಮೀ ಬಾರಮ್ಮಾ',
            transliteration: 'nammamma nī saubhāgyada lakṣmī bārammā',
            words: [
              g('nammamma', 'our mother'),
              g('nī', 'you'),
              g('saubhāgyada', 'of auspicious prosperity'),
              g('lakṣmī', 'Lakshmi'),
              g('bārammā', 'come, O mother'),
            ],
            meaning: 'Our own mother, Lakshmi of all auspiciousness, please come.',
            bhava:
              'Bring the hands to the chest on "nammamma" to show intimacy and ownership ("our" mother); the face softens from reverence into affectionate pleading.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'ಹೆಜ್ಜೆಯ ಮೇಲೊಂದು ಹೆಜ್ಜೆಯನಿಕ್ಕುತ',
            transliteration: 'hejjeya mēlondu hejjeyanikkuta',
            words: [
              g('hejjeya', 'of a footstep'),
              g('mēlondu', 'one upon'),
              g('hejjeyan', 'a footstep'),
              g('ikkuta', 'placing'),
            ],
            meaning: 'Placing one gentle step after another, (come, mother).',
            bhava:
              'Show Alapadma blooming at floor level as each of Lakshmi\'s feet steps in; eyes follow the feet slowly, with wonder, as if watching each footprint appear on the threshold.',
          },
          {
            original: 'ಗೆಜ್ಜೆ ಕಾಲ್ಗಳ ಧ್ವನಿಯ ಮಾಡುತ',
            transliteration: 'gejje kālgaḷa dhvaniya māḍuta',
            words: [
              g('gejje', 'ankle-bells'),
              g('kālgaḷa', 'of the feet'),
              g('dhvaniya', 'the sound'),
              g('māḍuta', 'making'),
            ],
            meaning: 'Letting the bells on your feet ring as you walk.',
            bhava:
              'Tilt the head and bring a hand near the ear, listening with delight to the anklets; small rhythmic tattas can echo the jingling of the gejje.',
          },
          {
            original: 'ಸಜ್ಜನ ಸಾಧು ಪೂಜೆಯ ವೇಳೆಗೆ',
            transliteration: 'sajjana sādhu pūjeya vēḷege',
            words: [
              g('sajjana', 'good people'),
              g('sādhu', 'saintly'),
              g('pūjeya', 'of worship'),
              g('vēḷege', 'at the time'),
            ],
            meaning: 'At the hour when good and saintly people perform their worship.',
            bhava:
              'Depict the household puja: circle an imaginary lamp (aarti) with Hamsasya or Mukula, eyes calm and devotional.',
          },
          {
            original: 'ಮಜ್ಜಿಗೆಯೊಳಗಿನ ಬೆಣ್ಣೆಯಂತೆ',
            transliteration: 'majjigeyoḷagina beṇṇeyante',
            words: [
              g('majjige', 'buttermilk'),
              g('yoḷagina', 'that is within'),
              g('beṇṇeyante', 'like butter'),
            ],
            meaning: 'Come like butter rising from within buttermilk, the precious essence that surfaces when it is churned.',
            bhava:
              'Mime churning with both fists, then let butter rise and be gathered in Ardhachandra; the expression is of something treasured emerging naturally and effortlessly.',
          },
        ],
      },
      {
        name: 'Charanam 2',
        lines: [
          {
            original: 'ಕನಕ ವೃಷ್ಟಿಯ ಕರೆಯುತ ಬಾರೆ',
            transliteration: 'kanaka vṛṣṭiya kareyuta bāre',
            words: [
              g('kanaka', 'gold'),
              g('vṛṣṭiya', 'a rain of'),
              g('kareyuta', 'showering'),
              g('bāre', 'come'),
            ],
            meaning: 'Come, showering a rain of gold upon us.',
            bhava:
              'Let Mayura or Chatura fingers flutter downward from above the head to show a shower of gold coins; the face glows with abundance and gratitude.',
          },
          {
            original: 'ಮನಕಾಮನೆಯ ಸಿದ್ಧಿಯ ತೋರೆ',
            transliteration: 'manakāmaneya siddhiya tōre',
            words: [
              g('manakāmaneya', 'of the heart\'s desires'),
              g('siddhiya', 'the fulfilment'),
              g('tōre', 'show, grant'),
            ],
            meaning: 'Grant the fulfilment of the wishes held in our hearts.',
            bhava:
              'Hold Pushpaputa (cupped hands) at the chest as if offering up one\'s wishes; eyes lifted in hopeful prayer.',
          },
          {
            original: 'ದಿನಕರ ಕೋಟಿ ತೇಜದಿ ಹೊಳೆಯುವ',
            transliteration: 'dinakara kōṭi tējadi hoḷeyuva',
            words: [
              g('dinakara', 'the sun'),
              g('kōṭi', 'ten million'),
              g('tējadi', 'with the brilliance of'),
              g('hoḷeyuva', 'shining'),
            ],
            meaning: 'You who shine with the brilliance of ten million suns.',
            bhava:
              'Open both hands in Alapadma above the head and spread them outward to show dazzling light; eyes narrow slightly as though dazzled.',
          },
          {
            original: 'ಜನಕರಾಯನ ಕುಮಾರಿ ಬೇಗ',
            transliteration: 'janakarāyana kumāri bēga',
            words: [
              g('janakarāyana', 'of King Janaka'),
              g('kumāri', 'daughter'),
              g('bēga', 'quickly'),
            ],
            meaning: 'O daughter of King Janaka (Sita, Lakshmi incarnate), come quickly.',
            bhava:
              'Show a king (Shikhara with a crown gesture) and then a young princess; end with an urgent, loving "come quickly" beckon as the pallavi returns.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. Krishna Nee Begane Baaro
  // ---------------------------------------------------------------------------
  {
    id: 'krishna-nee-begane-baaro',
    title: 'Krishna Nee Begane Baaro',
    composer: 'Vyasatirtha',
    composerEra: '1460–1539',
    language: 'Kannada',
    raga: 'Yamuna Kalyani',
    tala: 'Misra Chapu',
    category: 'Krishna',
    deity: 'Krishna (Udupi Krishna)',
    form: 'Devaranama',
    summary:
      'Through Yashoda\'s eyes, the devotee begs little Krishna to come quickly and show his face, describing his anklets, waist-bells, rings and Vaijayanti garland. The closing verse recalls how he showed the whole universe inside his mouth to his mother, which makes this a staple of Bharatanatyam margams for its blend of tenderness and wonder.',
    rasa: 'Vatsalya',
    danceNotes:
      'Alternate between Yashoda (a mother calling her child, eyes searching, arms open) and Krishna himself (playful, dancing, decked in ornaments). Each charanam is an ornament-by-ornament description: build Krishna\'s form on your own body as you name each item. Many dancers end with the final verse (tāyige bāyalli jagavannu tōrida), where Yashoda looks into his mouth and sees the cosmos, a dramatic shift from affection to awe.',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'ಕೃಷ್ಣಾ ನೀ ಬೇಗನೆ ಬಾರೋ',
            transliteration: 'kṛṣṇā nī bēgane bārō',
            words: [
              g('kṛṣṇā', 'O Krishna'),
              g('nī', 'you'),
              g('bēgane', 'quickly'),
              g('bārō', 'come'),
            ],
            meaning: 'O Krishna, come to me quickly.',
            bhava:
              'As Yashoda, look around searching for the child, then call with an outstretched, beckoning Pataka; there is mild impatience mixed with deep affection.',
          },
        ],
      },
      {
        name: 'Anupallavi',
        lines: [
          {
            original: 'ಬೇಗನೆ ಬಾರೋ ಮುಖವನ್ನು ತೋರೋ',
            transliteration: 'bēgane bārō mukhavannu tōrō',
            words: [
              g('bēgane', 'quickly'),
              g('bārō', 'come'),
              g('mukhavannu', 'your face'),
              g('tōrō', 'show'),
            ],
            meaning: 'Come quickly and let me see your face.',
            bhava:
              'Frame an imaginary face with both hands (Alapadma or Hamsapaksha around the face), eyes yearning; the longing to see the child\'s face is the heart of the song.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'ಕಾಲಲಂದಿಗೆ ಗೆಜ್ಜೆ ನೀಲದ ಬಾವುಲಿ',
            transliteration: 'kālalandige gejje nīlada bāvuli',
            words: [
              g('kālal', 'on the feet'),
              g('andige', 'anklets'),
              g('gejje', 'tinkling bells'),
              g('nīlada', 'of sapphire (blue gem)'),
              g('bāvuli', 'ear ornament'),
            ],
            meaning: 'With anklets and bells on your feet and sapphire ornaments in your ears.',
            bhava:
              'Point to the ankles and tap the foot to make the bells ring, then touch the earlobes with Hamsasya to show the gem; delight in each ornament as a mother adorning her child.',
          },
          {
            original: 'ನೀಲವರ್ಣನೆ ನಾಟ್ಯವಾಡುತ ಬಾರೋ',
            transliteration: 'nīlavarṇane nāṭyavāḍuta bārō',
            words: [
              g('nīlavarṇane', 'O blue-hued one'),
              g('nāṭyavāḍuta', 'dancing'),
              g('bārō', 'come'),
            ],
            meaning: 'O dark-blue one, come to me dancing.',
            bhava:
              'Become Krishna for a few beats: playful little jumps and swaying steps with Mrigashirsha or Alapadma, then return as Yashoda, laughing as she watches him dance towards her.',
          },
        ],
      },
      {
        name: 'Charanam 2',
        lines: [
          {
            original: 'ಉಡಿಯಲ್ಲಿ ಉಡಿಗೆಜ್ಜೆ ಬೆರಳಲ್ಲಿ ಉಂಗುರ',
            transliteration: 'uḍiyalli uḍigejje beraḷalli ungura',
            words: [
              g('uḍiyalli', 'at the waist'),
              g('uḍigejje', 'girdle of bells'),
              g('beraḷalli', 'on the finger'),
              g('ungura', 'a ring'),
            ],
            meaning: 'A girdle of bells at your waist and a ring on your finger.',
            bhava:
              'Trace the waistband with both hands in Ardhachandra, then show a ring slipped on a finger with Sandamsha; the eyes sparkle with pride in the child\'s finery.',
          },
          {
            original: 'ಕೊರಳಲ್ಲಿ ಹಾಕಿದ ವೈಜಯಂತಿ ಮಾಲೆ',
            transliteration: 'koraḷalli hākida vaijayanti māle',
            words: [
              g('koraḷalli', 'around the neck'),
              g('hākida', 'worn'),
              g('vaijayanti', 'Vaijayanti (garland of victory)'),
              g('māle', 'garland'),
            ],
            meaning: 'And the Vaijayanti garland worn around your neck.',
            bhava:
              'Draw a long garland from the shoulders down to the knees with Katakamukha on both hands, finishing with a satisfied, adoring look.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. Alaipayuthey Kanna
  // ---------------------------------------------------------------------------
  {
    id: 'alaipayuthey-kanna',
    title: 'Alaipayuthey Kanna',
    composer: 'Oothukkadu Venkata Kavi',
    composerEra: 'c. 1700–1765',
    language: 'Tamil',
    raga: 'Kanada',
    tala: 'Adi',
    category: 'Krishna',
    deity: 'Krishna',
    form: 'Kriti',
    summary:
      'A gopi (or Radha) describes how her mind tosses like waves on hearing Krishna\'s flute, leaving her frozen like a statue and unaware of time. Its sensuous imagery of moonlight that burns like noon and eyes heavy with longing makes it one of the most loved pieces for portraying viraha (love in separation).',
    rasa: 'Shringara (Vipralambha)',
    danceNotes:
      'Portray a virahotkanthita nayika, restless and yearning for the absent Krishna. Keep the recurring "alaipāyudē" fluid, with undulating hands and a swaying torso suggesting waves, and contrast it with moments of total stillness when she stands transfixed. Let the eyes carry the piece: searching the horizon, brows knitting, finally drooping in a near-swoon.',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'அலைபாயுதே கண்ணா என் மனம் மிக அலைபாயுதே',
            transliteration: 'alaipāyudē kaṇṇā en manam miga alaipāyudē',
            words: [
              g('alaipāyudē', 'tosses like waves'),
              g('kaṇṇā', 'O Kanna (Krishna)'),
              g('en', 'my'),
              g('manam', 'mind'),
              g('miga', 'greatly'),
              g('alaipāyudē', 'tosses like waves'),
            ],
            meaning: 'O Krishna, my mind tosses restlessly like the waves, so very restlessly.',
            bhava:
              'Show waves with Pataka or Ardhapataka hands rolling forward, then bring a hand to the heart; the face is unsettled, eyes wandering, breath slightly quickened.',
          },
          {
            original: 'உன் ஆனந்த மோகன வேணுகானமதில் அலைபாயுதே',
            transliteration: 'un ānanda mōhana vēṇugānamadil alaipāyudē',
            words: [
              g('un', 'your'),
              g('ānanda', 'blissful'),
              g('mōhana', 'enchanting'),
              g('vēṇugānamadil', 'in the music of the flute'),
              g('alaipāyudē', 'tosses like waves'),
            ],
            meaning: 'It sways and tosses in the blissful, enchanting music of your flute.',
            bhava:
              'Play the flute with Mrigashirsha hands, then turn your head as if hearing it from afar; the eyes half-close in rapture before the waves of emotion return.',
          },
        ],
      },
      {
        name: 'Anupallavi',
        lines: [
          {
            original: 'நிலைபெயராது சிலை போலவே நின்ற',
            transliteration: 'nilaipeyarādu silai pōlavē ninra',
            words: [
              g('nilaipeyarādu', 'without moving from my place'),
              g('silai', 'a statue'),
              g('pōlavē', 'just like'),
              g('ninra', 'stood'),
            ],
            meaning: 'I stood rooted to the spot, like a statue.',
            bhava:
              'Freeze completely in a sculpturesque pose, perhaps leaning on a pillar, eyes fixed and unblinking; the stillness itself is the abhinaya.',
          },
          {
            original: 'நேரமாவதறியாமலே மிக வினோதமான முரளீதரா என் மனம் அலைபாயுதே',
            transliteration: 'nēramāvadariyāmalē miga vinōdamāna muraḷīdharā en manam alaipāyudē',
            words: [
              g('nēramāvadariyāmalē', 'unaware of time passing'),
              g('miga', 'most'),
              g('vinōdamāna', 'wondrous, playful'),
              g('muraḷīdharā', 'O bearer of the flute'),
              g('en', 'my'),
              g('manam', 'mind'),
              g('alaipāyudē', 'tosses like waves'),
            ],
            meaning: 'Unaware of how much time has passed, O wondrous flute-player, my mind tosses like the waves.',
            bhava:
              'Show the sun moving across the sky (Alapadma arcing overhead) while the nayika remains oblivious, then a fond, half-reproachful smile at the "wondrous" Muralidhara.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'தெளிந்த நிலவு பட்டப்பகல் போல் எரியுதே',
            transliteration: 'teḷinda nilavu paṭṭappagal pōl eriyudē',
            words: [
              g('teḷinda', 'clear, bright'),
              g('nilavu', 'moonlight'),
              g('paṭṭappagal', 'broad daylight'),
              g('pōl', 'like'),
              g('eriyudē', 'burns'),
            ],
            meaning: 'The clear moonlight burns me like the harsh midday sun.',
            bhava:
              'Show the moon with Ardhachandra or Chandrakala, then recoil as if scorched, shielding the face; the cool moon burning her is a classic sign of viraha.',
          },
          {
            original: 'உன் திக்கை நோக்கி என் இரு புருவம் நெறியுதே',
            transliteration: 'un dikkai nōkki en iru puruvam neriyudē',
            words: [
              g('un', 'your'),
              g('dikkai', 'direction'),
              g('nōkki', 'looking towards'),
              g('en', 'my'),
              g('iru', 'two'),
              g('puruvam', 'eyebrows'),
              g('neriyudē', 'knit, furrow'),
            ],
            meaning: 'Gazing in your direction, both my eyebrows knit with strain.',
            bhava:
              'Shade the eyes with Pataka and peer into the distance, eyebrows drawn together; a good place for subtle brow movements (bhru bheda).',
          },
          {
            original: 'கனிந்த உன் வேணுகானம் காற்றில் வருகுதே',
            transliteration: 'kaninda un vēṇugānam kātril varugudē',
            words: [
              g('kaninda', 'ripened, mellow'),
              g('un', 'your'),
              g('vēṇugānam', 'flute music'),
              g('kātril', 'on the breeze'),
              g('varugudē', 'comes'),
            ],
            meaning: 'Your mellow flute music comes floating on the breeze.',
            bhava:
              'Let the hands drift towards you like wind (Pataka waving gently), then cup the ear; the face lights up at the faint sound.',
          },
          {
            original: 'கண்கள் சொருகி ஒரு விதமாய் வருகுதே',
            transliteration: 'kaṇgaḷ sorugi oru vidamāy varugudē',
            words: [
              g('kaṇgaḷ', 'eyes'),
              g('sorugi', 'drooping, growing heavy'),
              g('oru', 'a, one'),
              g('vidamāy', 'strange manner'),
              g('varugudē', 'comes over (me)'),
            ],
            meaning: 'My eyes grow heavy and droop, and a strange feeling comes over me.',
            bhava:
              'Let the eyelids lower slowly and the body sway as if about to swoon; support the head with one hand, lost in the intoxication of love.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. Chinnanchiru Kiliye
  // ---------------------------------------------------------------------------
  {
    id: 'chinnanchiru-kiliye',
    title: 'Chinnanchiru Kiliye',
    composer: 'Subramania Bharati',
    composerEra: '1882–1921',
    language: 'Tamil',
    raga: 'Ragamalika',
    tala: 'Adi',
    category: 'Lullaby',
    deity: 'Kannamma (the beloved child)',
    form: 'Ragamalika song (Kannamma pattu)',
    summary:
      'Bharati addresses his little daughter Kannamma as a tiny parrot, a treasure-house and golden picture that talks, describing the joy that floods a parent at every sight of her. Bharati\'s works were nationalised by the Government of Tamil Nadu and are in the public domain, and this song is a favourite for portraying pure vatsalya.',
    rasa: 'Vatsalya',
    danceNotes:
      'Dance as the parent throughout: warm, unguarded smiles, eyes that follow a running child, arms ready to scoop her up. Each stanza is traditionally in a different raga, so let the mood shift slightly with each, from tender wonder to pride and sheer physical delight.',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'சின்னஞ்சிறு கிளியே கண்ணம்மா செல்வக் களஞ்சியமே',
            transliteration: 'chinnañjiru kiḷiyē kaṇṇammā selvak kaḷañjiyamē',
            words: [
              g('chinnañjiru', 'tiny little'),
              g('kiḷiyē', 'O parrot'),
              g('kaṇṇammā', 'Kannamma, my darling'),
              g('selvak', 'of wealth'),
              g('kaḷañjiyamē', 'O treasure-store'),
            ],
            meaning: 'O tiny little parrot, my Kannamma, my treasure-house of riches.',
            bhava:
              'Show a small parrot with Shukatunda, then cradle the child in your arms; the face melts with tenderness, eyes shining.',
          },
          {
            original: 'என்னைக் கலி தீர்த்தே உலகில் ஏற்றம் புரிய வந்தாய்',
            transliteration: 'ennaik kali tīrttē ulagil ētram puriya vandāy',
            words: [
              g('ennaik', 'my'),
              g('kali', 'sorrow, misery'),
              g('tīrttē', 'dispelling'),
              g('ulagil', 'in the world'),
              g('ētram', 'upliftment, glory'),
              g('puriya', 'to bring about'),
              g('vandāy', 'you came'),
            ],
            meaning: 'You came to dispel my sorrows and to bring glory and upliftment into the world.',
            bhava:
              'Brush away sorrow from the face with a sweep of Pataka, then raise the hands in Alapadma to show the world brightened; gratitude and hope in the eyes.',
          },
        ],
      },
      {
        name: 'Anupallavi',
        lines: [
          {
            original: 'பிள்ளைக் கனியமுதே கண்ணம்மா பேசும் பொற்சித்திரமே',
            transliteration: 'piḷḷaik kaniyamudē kaṇṇammā pēsum porchittiramē',
            words: [
              g('piḷḷaik', 'child'),
              g('kaniyamudē', 'O fruit-sweet nectar'),
              g('kaṇṇammā', 'Kannamma, my darling'),
              g('pēsum', 'that speaks'),
              g('porchittiramē', 'O golden picture'),
            ],
            meaning: 'My child, sweet as nectar from ripe fruit, Kannamma, you are a golden painting that talks.',
            bhava:
              'Taste something sweet (Hamsasya to the lips), then hold up a picture frame with both hands and watch it "speak", with amused astonishment at the chattering child.',
          },
          {
            original: 'அள்ளி அணைத்திடவே என் முன்னே ஆடி வரும் தேனே',
            transliteration: 'aḷḷi aṇaittiḍavē en munnē āḍi varum tēnē',
            words: [
              g('aḷḷi', 'scooping up'),
              g('aṇaittiḍavē', 'to embrace'),
              g('en', 'me'),
              g('munnē', 'before'),
              g('āḍi', 'dancing'),
              g('varum', 'who comes'),
              g('tēnē', 'O honey'),
            ],
            meaning: 'O honey, you come dancing before me, just so I will scoop you up and hug you.',
            bhava:
              'Show the toddler dancing towards you with small bouncing movements, then open the arms wide and gather her to your chest in a full embrace.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'ஓடி வருகையிலே கண்ணம்மா உள்ளம் குளிருதடீ',
            transliteration: 'ōḍi varugaiyilē kaṇṇammā uḷḷam kuḷirudaḍī',
            words: [
              g('ōḍi', 'running'),
              g('varugaiyilē', 'when you come'),
              g('kaṇṇammā', 'Kannamma, my darling'),
              g('uḷḷam', 'heart'),
              g('kuḷirudaḍī', 'is cooled, soothed (dear)'),
            ],
            meaning: 'When you come running to me, Kannamma, my heart is cooled and soothed.',
            bhava:
              'Watch the child run in from a distance, eyes tracking her; place both hands on the heart with a deep, contented exhale.',
          },
          {
            original: 'ஆடித் திரிதல் கண்டால் உன்னைப் போய் ஆவி தழுவுதடீ',
            transliteration: 'āḍit tiridal kaṇḍāl unnaip pōy āvi tazhuvudaḍī',
            words: [
              g('āḍit', 'playing'),
              g('tiridal', 'roaming about'),
              g('kaṇḍāl', 'when I see'),
              g('unnaip', 'you'),
              g('pōy', 'going (out to)'),
              g('āvi', 'my very soul'),
              g('tazhuvudaḍī', 'embraces (dear)'),
            ],
            meaning: 'When I see you playing and wandering about, my very soul goes out to embrace you.',
            bhava:
              'Follow the child\'s play around the stage with the eyes, then let the arms reach out involuntarily, as if the soul itself is drawn towards her.',
          },
        ],
      },
      {
        name: 'Charanam 2',
        lines: [
          {
            original: 'உச்சி தனை முகர்ந்தால் கருவம் ஓங்கி வளருதடீ',
            transliteration: 'uchchi tanai mugarndāl karuvam ōṅgi vaḷarudaḍī',
            words: [
              g('uchchi', 'crown of the head'),
              g('tanai', 'that'),
              g('mugarndāl', 'when I smell (kiss)'),
              g('karuvam', 'pride'),
              g('ōṅgi', 'rising high'),
              g('vaḷarudaḍī', 'grows (dear)'),
            ],
            meaning: 'When I kiss the crown of your head, my pride swells and grows.',
            bhava:
              'Bend to smell the child\'s head (a traditional gesture of love), then straighten up with chest lifted and a proud, beaming face.',
          },
          {
            original: 'மெச்சி உனை ஊரார் புகழ்ந்தால் மேனி சிலிர்க்குதடீ',
            transliteration: 'mechchi unai ūrār pugazhndāl mēni silirkkudaḍī',
            words: [
              g('mechchi', 'admiring'),
              g('unai', 'you'),
              g('ūrār', 'the townsfolk'),
              g('pugazhndāl', 'when they praise'),
              g('mēni', 'my body'),
              g('silirkkudaḍī', 'thrills, has goosebumps (dear)'),
            ],
            meaning: 'When the people of the town admire and praise you, my whole body thrills with joy.',
            bhava:
              'Show neighbours praising (Pataka raised from different directions), then run the hands along the arms to show goosebumps (romancha), glowing with a parent\'s pride.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 5. Brahmam Okate
  // ---------------------------------------------------------------------------
  {
    id: 'brahmam-okate',
    title: 'Brahmam Okate',
    composer: 'Annamacharya',
    composerEra: '1408–1503',
    language: 'Telugu',
    raga: 'Bowli',
    tala: 'Adi',
    category: 'Philosophical',
    deity: 'Venkateswara (the one Supreme)',
    form: 'Sankirtana',
    summary:
      'Set to a rousing folk refrain "tandanāna", Annamacharya declares that the Supreme Brahman is one, and that differences of king and servant or high and low caste are illusory before it. Danced as a celebration of equality, it gives the dancer vivid contrasting characters (king and servant, priest and outcaste) united by a single truth.',
    rasa: 'Shanta',
    danceNotes:
      'Use the tandanāna refrain for joyous, folk-flavoured nritta with bright footwork, then switch to crisp sanchari contrasts: portray the king and then the servant, the brahmin and then the outcaste, and bring both to the same gesture of sleep or the same earth. Return each time to a calm, all-embracing Alapadma or Shikhara pointing upward for "brahmam okaṭē".',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'తందనాన ఆహి తందనాన పురే తందనాన భళా తందనాన',
            transliteration: 'tandanāna āhi tandanāna purē tandanāna bhaḷā tandanāna',
            words: [
              g('tandanāna', 'rhythmic folk refrain'),
              g('āhi', 'ah! (exclamation of joy)'),
              g('tandanāna', 'rhythmic folk refrain'),
              g('purē', 'well done!'),
              g('tandanāna', 'rhythmic folk refrain'),
              g('bhaḷā', 'splendid!'),
              g('tandanāna', 'rhythmic folk refrain'),
            ],
            meaning: 'A joyous, rhythmic folk chant with exclamations of delight and approval.',
            bhava:
              'Pure celebration: bright, bouncing folk-style movements with clapping or Tripataka flourishes, and a broad, open smile shared with the audience.',
          },
          {
            original: 'బ్రహ్మమొకటే పరబ్రహ్మమొకటే',
            transliteration: 'brahmamokaṭē parabrahmamokaṭē',
            words: [
              g('brahmam', 'Brahman, the Absolute'),
              g('okaṭē', 'is one alone'),
              g('parabrahmam', 'the Supreme Brahman'),
              g('okaṭē', 'is one alone'),
            ],
            meaning: 'The Absolute is one; the Supreme Brahman is one and the same.',
            bhava:
              'Raise a single Shikhara or Suchi upward for "one", then open into a wide Alapadma encompassing everything; serene conviction in the face.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'కందువగు హీనాధికము లిందు లేవు',
            transliteration: 'kanduvagu hīnādhikamu lindu lēvu',
            words: [
              g('kanduvagu', 'so-called, apparent'),
              g('hīnādhikamu', 'lowness and highness'),
              g('lindu', '(they) here'),
              g('lēvu', 'do not exist'),
            ],
            meaning: 'The apparent distinctions of low and high do not exist here.',
            bhava:
              'Show "high" and "low" with Pataka held at two levels, then bring them level and shake the head gently: the distinction dissolves.',
          },
          {
            original: 'అందరికి శ్రీహరే అంతరాత్మ',
            transliteration: 'andariki śrīharē antarātma',
            words: [
              g('andariki', 'for everyone'),
              g('śrīharē', 'Sri Hari alone'),
              g('antarātma', 'is the indwelling soul'),
            ],
            meaning: 'For every being, Sri Hari alone is the soul that dwells within.',
            bhava:
              'Sweep the arm across the audience for "everyone", then show Vishnu (Shankha-Chakra) and bring the hands to the heart: the Lord resides inside all.',
          },
          {
            original: 'ఇందులో జంతుకుల మింతా ఒకటే',
            transliteration: 'indulō jantukulamu intā okaṭē',
            words: [
              g('indulō', 'in this (world)'),
              g('jantukulamu', 'the family of living beings'),
              g('intā', 'all of it'),
              g('okaṭē', 'is one'),
            ],
            meaning: 'In this world, the whole family of living creatures is one.',
            bhava:
              'Show a variety of creatures briefly (bird, deer, fish), then gather them all into one embracing gesture.',
          },
          {
            original: 'అందరికి శ్రీహరే అంతరాత్మ',
            transliteration: 'andariki śrīharē antarātma',
            words: [
              g('andariki', 'for everyone'),
              g('śrīharē', 'Sri Hari alone'),
              g('antarātma', 'is the indwelling soul'),
            ],
            meaning: 'For all of them, Sri Hari alone is the soul within.',
            bhava:
              'Repeat the refrain with deeper stillness the second time, letting the eyes close briefly in inner contemplation.',
          },
        ],
      },
      {
        name: 'Charanam 2',
        lines: [
          {
            original: 'నిండార రాజు నిద్రించు నిద్రయు నొకటే',
            transliteration: 'niṇḍāra rāju nidrinchu nidrayu nokaṭē',
            words: [
              g('niṇḍāra', 'fully, contentedly'),
              g('rāju', 'the king'),
              g('nidrinchu', 'sleeps'),
              g('nidrayu', 'the sleep'),
              g('nokaṭē', 'is the same'),
            ],
            meaning: 'The sleep in which the king sleeps contentedly is one and the same...',
            bhava:
              'Portray a king with a crown and regal posture, then let him lie back on a soft bed (Pataka under the cheek), eyes closing in luxurious sleep.',
          },
          {
            original: 'అండనే బంటు నిద్ర అదియు నొకటే',
            transliteration: 'aṇḍanē baṇṭu nidra adiyu nokaṭē',
            words: [
              g('aṇḍanē', 'right beside (him)'),
              g('baṇṭu', 'the servant'),
              g('nidra', 'sleep'),
              g('adiyu', 'that too'),
              g('nokaṭē', 'is the same'),
            ],
            meaning: '...as the sleep of the servant lying beside him; that sleep too is the same.',
            bhava:
              'Shift to a humble servant curled on the floor, then show both sleeping with the identical gesture to make the equality visible.',
          },
          {
            original: 'మెండైన బ్రాహ్మణుడు మెట్టు భూమి యొకటే',
            transliteration: 'meṇḍaina brāhmaṇuḍu meṭṭu bhūmi yokaṭē',
            words: [
              g('meṇḍaina', 'eminent, lofty'),
              g('brāhmaṇuḍu', 'the brahmin'),
              g('meṭṭu', 'treads upon'),
              g('bhūmi', 'the earth'),
              g('yokaṭē', 'is the same'),
            ],
            meaning: 'The earth trodden by the eminent brahmin is one...',
            bhava:
              'Show the brahmin with the sacred thread (Hamsasya tracing across the chest) walking with dignity, then point down to the ground beneath his feet.',
          },
          {
            original: 'చండాలుడుండేటి సరి భూమి యొకటే',
            transliteration: 'chaṇḍāluḍu uṇḍēṭi sari bhūmi yokaṭē',
            words: [
              g('chaṇḍāluḍu', 'the outcaste'),
              g('uṇḍēṭi', 'on which (he) dwells'),
              g('sari', 'equally, the very same'),
              g('bhūmi', 'the earth'),
              g('yokaṭē', 'is one'),
            ],
            meaning: '...and the earth on which the outcaste lives is exactly the same.',
            bhava:
              'Portray the outcaste with bowed head and humble gait on the same spot of ground, then touch the earth with reverence: the same Bhudevi bears them both.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 6. Jo Achyutananda
  // ---------------------------------------------------------------------------
  {
    id: 'jo-achyutananda',
    title: 'Jo Achyutananda',
    composer: 'Annamacharya',
    composerEra: '1408–1503',
    language: 'Telugu',
    raga: 'Navaroj',
    tala: 'Khanda Chapu',
    category: 'Lullaby',
    deity: 'Krishna',
    form: 'Keertana (Jola / Lali)',
    summary:
      'Annamacharya becomes Yashoda singing a lullaby to baby Krishna, lovingly teasing him as the butter thief of the cowherd homes while praising him as Achyuta and Govinda. Its gentle cradle-rocking rhythm makes it a classic piece for vatsalya abhinaya and a soothing close to a recital.',
    rasa: 'Vatsalya',
    danceNotes:
      'Keep a slow, rocking sway throughout, rocking the cradle (Dola or Pataka swinging) on every "jō jō". Alternate between the tender mother at the cradle and short, mischievous glimpses of Krishna playing in the gopis\' homes, always returning to sleepy, soft eyes.',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'జో అచ్యుతానంద జో జో ముకుందా',
            transliteration: 'jō achyutānanda jō jō mukundā',
            words: [
              g('jō', 'hush, sleep (lullaby sound)'),
              g('achyutānanda', 'O Achyuta, O bliss'),
              g('jō', 'hush, sleep'),
              g('jō', 'hush, sleep'),
              g('mukundā', 'O Mukunda'),
            ],
            meaning: 'Sleep, O Achyuta, O bliss; sleep, sleep, O Mukunda.',
            bhava:
              'Rock an imaginary cradle in slow Dola or with swinging Pataka hands; eyes soft and drowsy, head tilting with the sway.',
          },
          {
            original: 'రావె పరమానంద రామ గోవిందా',
            transliteration: 'rāve paramānanda rāma gōvindā',
            words: [
              g('rāve', 'come'),
              g('paramānanda', 'O supreme bliss'),
              g('rāma', 'Rama'),
              g('gōvindā', 'O Govinda'),
            ],
            meaning: 'Come, O supreme bliss, O Rama, O Govinda.',
            bhava:
              'Lift the baby from the cradle into your arms and rock him at the shoulder, patting his back gently with the palm.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'నందు నింటను జేరి నయము మీరంగ',
            transliteration: 'nandu niṇṭanu jēri nayamu mīraṅga',
            words: [
              g('nandu', 'Nanda\'s'),
              g('niṇṭanu', 'house'),
              g('jēri', 'having come to'),
              g('nayamu', 'gentle charm'),
              g('mīraṅga', 'overflowing'),
            ],
            meaning: 'Having come to Nanda\'s house, overflowing with gentle charm,',
            bhava:
              'Show the doorway of Nanda\'s home and the baby being carried in; the face is radiant at his charm.',
          },
          {
            original: 'చంద్రవదనలు నీకు సేవ చేయంగ',
            transliteration: 'chandravadanalu nīku sēva chēyaṅga',
            words: [
              g('chandravadanalu', 'moon-faced women'),
              g('nīku', 'to you'),
              g('sēva', 'service'),
              g('chēyaṅga', 'while doing'),
            ],
            meaning: 'while moon-faced maidens wait upon you,',
            bhava:
              'Frame the face with Ardhachandra for "moon-faced", then show the gopis fanning and feeding the child with graceful, attentive gestures.',
          },
          {
            original: 'అందముగ వారిండ్ల ఆడుచుండంగ',
            transliteration: 'andamuga vāriṇḍla āḍuchuṇḍaṅga',
            words: [
              g('andamuga', 'beautifully'),
              g('vāriṇḍla', 'in their homes'),
              g('āḍuchuṇḍaṅga', 'while you keep playing'),
            ],
            meaning: 'and while you play so beautifully in their homes,',
            bhava:
              'Become Krishna for a moment: playful toddler steps, peeking into pots; then return to the mother\'s amused smile.',
          },
          {
            original: 'మందలకు దొంగ మా ముద్దు రంగా',
            transliteration: 'mandalaku doṅga mā muddu raṅgā',
            words: [
              g('mandalaku', 'of the cowherd settlements'),
              g('doṅga', 'thief'),
              g('mā', 'our'),
              g('muddu', 'darling'),
              g('raṅgā', 'Ranga'),
            ],
            meaning: 'you are the thief of all the cowherd hamlets, our darling Ranga!',
            bhava:
              'Mock-scold with a wagging Suchi finger and raised eyebrows, then melt into a kiss on his cheek on "muddu raṅgā".',
          },
        ],
      },
      {
        name: 'Charanam 2',
        lines: [
          {
            original: 'అంగజుని గన్న మా యన్న యిటు రారా',
            transliteration: 'aṅgajuni ganna mā yanna yiṭu rārā',
            words: [
              g('aṅgajuni', 'Manmatha (the god of love)'),
              g('ganna', 'who begot'),
              g('mā', 'our'),
              g('yanna', 'dear one'),
              g('yiṭu', 'here'),
              g('rārā', 'come, dear'),
            ],
            meaning: 'O our dear one, father of Manmatha himself, come here to me.',
            bhava:
              'Show Manmatha with his sugarcane bow (Shikhara and Kapittha) and wonder that this baby is his father; then beckon the child with open arms.',
          },
          {
            original: 'బంగారు గిన్నెలో పాలు పోసేరా',
            transliteration: 'baṅgāru ginnelō pālu pōsērā',
            words: [
              g('baṅgāru', 'golden'),
              g('ginnelō', 'in a bowl'),
              g('pālu', 'milk'),
              g('pōsērā', '(I) have poured, dear'),
            ],
            meaning: 'I have poured milk for you in a golden bowl, my dear.',
            bhava:
              'Pour milk from a vessel into a bowl (Mukula pouring into Ardhachandra), then hold the bowl out coaxingly.',
          },
          {
            original: 'దొంగ నీవని సతులు పొంగుచున్నారా',
            transliteration: 'doṅga nīvani satulu poṅguchunnārā',
            words: [
              g('doṅga', 'thief'),
              g('nīvani', 'that you are'),
              g('satulu', 'the women'),
              g('poṅguchunnārā', 'are fuming, boiling over'),
            ],
            meaning: 'The women are all worked up, calling you a thief, my dear.',
            bhava:
              'Briefly mime the complaining gopis with hands on hips and indignant faces, then return as Yashoda, half-exasperated, half-amused.',
          },
          {
            original: 'ముంగిట నాడరా మోహనాకారా',
            transliteration: 'muṅgiṭa āḍarā mōhanākārā',
            words: [
              g('muṅgiṭa', 'in the front yard'),
              g('āḍarā', 'play, dear'),
              g('mōhanākārā', 'O enchanting form'),
            ],
            meaning: 'So play here in our own front yard, O enchanting one.',
            bhava:
              'Gesture to the courtyard close by, keeping the child within sight; end with an adoring gaze at his beautiful form as the "jō jō" lullaby resumes.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 7. Nagumomu Ganaleni
  // ---------------------------------------------------------------------------
  {
    id: 'nagumomu-ganaleni',
    title: 'Nagumomu Ganaleni',
    composer: 'Tyagaraja',
    composerEra: '1767–1847',
    language: 'Telugu',
    raga: 'Abheri',
    tala: 'Adi',
    category: 'Devotional',
    deity: 'Rama',
    form: 'Kriti',
    summary:
      'Tyagaraja pines for a glimpse of Rama\'s smiling face and asks why the Lord does not come to protect him, wondering if Garuda refused to carry him, or said the earth was too far from heaven. Its mix of longing, gentle complaint and surrender gives the dancer a rich bhakta perspective to explore.',
    rasa: 'Bhakti (Karuna)',
    danceNotes:
      'Dance as the bhakta whose love has turned into ache: eyes searching the sky, hands reaching up and falling back. The charanam allows lively sancharis (Garuda receiving the command and flying, the vast distance from Vaikuntha to earth) before returning to helpless, pleading surrender.',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'నగుమోము గనలేని నా జాలి తెలిసి',
            transliteration: 'nagumōmu ganalēni nā jāli telisi',
            words: [
              g('nagumōmu', 'smiling face'),
              g('ganalēni', 'unable to see'),
              g('nā', 'my'),
              g('jāli', 'distress, anguish'),
              g('telisi', 'knowing'),
            ],
            meaning: 'Knowing my anguish at not being able to see your smiling face,',
            bhava:
              'Draw a gentle smile in the air near the face with Hamsasya, then let the hands fall as the face fills with sorrow at its absence.',
          },
          {
            original: 'నను బ్రోవగ రాదా శ్రీ రఘువర నీ',
            transliteration: 'nanu brōvaga rādā śrī raghuvara nī',
            words: [
              g('nanu', 'me'),
              g('brōvaga', 'to protect'),
              g('rādā', 'can you not come?'),
              g('śrī', 'revered'),
              g('raghuvara', 'O best of the Raghus'),
              g('nī', 'your (leading back to "smiling face")'),
            ],
            meaning: 'can you not come and protect me, O Rama, best of the Raghu clan?',
            bhava:
              'Show Rama with the bow (Shikhara and Kapittha), then extend both hands in Anjali or open pleading; the eyes are moist, questioning.',
          },
        ],
      },
      {
        name: 'Anupallavi',
        lines: [
          {
            original: 'నగరాజధర నీదు పరివారులెల్ల',
            transliteration: 'nagarājadhara nīdu parivārulella',
            words: [
              g('nagarājadhara', 'O bearer of the king of mountains'),
              g('nīdu', 'your'),
              g('parivārulella', 'all attendants'),
            ],
            meaning: 'O you who held up the mighty mountain, all of your attendants...',
            bhava:
              'Lift the mountain with a strong upward palm (Govardhana or Mandara), then show a row of attendants standing in service around the Lord.',
          },
          {
            original: 'ఒగి బోధన జేసే వారలు గారే యిటులుండుదురే నీ',
            transliteration: 'ogi bōdhana jēsē vāralu gārē yiṭuluṇḍudurē nī',
            words: [
              g('ogi', 'properly, in due order'),
              g('bōdhana', 'counsel, reminding'),
              g('jēsē', 'who give'),
              g('vāralu', 'those persons'),
              g('gārē', 'are they not?'),
              g('yiṭuluṇḍudurē', 'would they stay like this?'),
              g('nī', 'your'),
            ],
            meaning: '...are they not the ones who duly remind you of your duties? Would they keep silent like this?',
            bhava:
              'A gentle complaint: tilt the head, raise an eyebrow, and show the attendants whispering advice; a hint of hurt reproach rather than anger.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'ఖగరాజు నీ యానతి విని వేగ చనలేడో',
            transliteration: 'khagarāju nī yānati vini vēga chanalēḍō',
            words: [
              g('khagarāju', 'the king of birds (Garuda)'),
              g('nī', 'your'),
              g('yānati', 'command'),
              g('vini', 'on hearing'),
              g('vēga', 'swiftly'),
              g('chanalēḍō', 'could he not set out?'),
            ],
            meaning: 'Did Garuda, the king of birds, not set out swiftly on hearing your command?',
            bhava:
              'Show Garuda with the Garuda hasta and wide wing-flaps, receiving Rama\'s order with bowed head, then wonder aloud why he has not arrived.',
          },
          {
            original: 'గగనానికిలకు బహు దూరంబనినాడో',
            transliteration: 'gaganāniki ilaku bahu dūrambaninādō',
            words: [
              g('gaganāniki', 'from the sky (heaven)'),
              g('ilaku', 'to the earth'),
              g('bahu', 'very'),
              g('dūramb', 'far'),
              g('aninādō', 'did he say?'),
            ],
            meaning: 'Or did he say that the earth is too far from heaven?',
            bhava:
              'Point high to the heavens, then far down to the earth, stretching the distance between the hands; a wry, disbelieving expression.',
          },
          {
            original: 'జగమేలే పరమాత్మ ఎవరితో మొరలిడుదు',
            transliteration: 'jagamēlē paramātma evaritō moraliḍudu',
            words: [
              g('jagamēlē', 'who rules the world'),
              g('paramātma', 'O Supreme Soul'),
              g('evaritō', 'to whom else'),
              g('moraliḍudu', 'shall I cry out'),
            ],
            meaning: 'O Supreme Being who rules the universe, to whom else can I take my cry?',
            bhava:
              'Encircle the world with a wide Alapadma, then look around helplessly, with hands open and empty: there is no one else.',
          },
          {
            original: 'వగ జూపకు తాళను నన్నేలుకోరా త్యాగరాజనుత నీ',
            transliteration: 'vaga jūpaku tāḷanu nannēlukōrā tyāgarājanuta nī',
            words: [
              g('vaga', 'indifference, aloofness'),
              g('jūpaku', 'do not show'),
              g('tāḷanu', 'I cannot bear it'),
              g('nannēlukōrā', 'take me under your care'),
              g('tyāgarājanuta', 'O one praised by Tyagaraja'),
              g('nī', 'your (leading back to the pallavi)'),
            ],
            meaning: 'Do not show me indifference, I cannot bear it; take me as your own, O Lord praised by Tyagaraja.',
            bhava:
              'Build to the emotional peak: a pleading shake of the head, hands to the heart, then full surrender in Anjali or a prostration before the pallavi returns.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 8. Chandana Charchita (Gita Govinda, Ashtapadi 4)
  // ---------------------------------------------------------------------------
  {
    id: 'chandana-charchita',
    title: 'Chandana Charchita (Ashtapadi 4)',
    composer: 'Jayadeva',
    composerEra: 'c. 12th century',
    language: 'Sanskrit',
    raga: 'Ragamalika (popularly Kamas)',
    tala: 'Adi',
    category: 'Shringara',
    deity: 'Krishna and Radha',
    form: 'Ashtapadi',
    summary:
      'From the Gita Govinda: Radha\'s friend points out Krishna in the spring forest, sandal-smeared and garlanded, sporting playfully among the cowherd maidens while Radha watches. One of the most danced ashtapadis, it lets the dancer switch between the sakhi narrating, the gopis delighting in Krishna, and Krishna himself.',
    rasa: 'Shringara',
    danceNotes:
      'The sakhi is the narrator, so address an imagined Radha with sidelong glances and teasing smiles before stepping into each gopi\'s role. Keep the shringara graceful and suggestive rather than literal; the dhruva refrain "harir iha mugdha vadhū nikarē" returns after every couplet and should be a light, swaying, joyful image of Krishna amid the maidens.',
    sections: [
      {
        name: 'Ashtapadi',
        lines: [
          {
            original: 'चन्दन चर्चित नील कलेवर पीत वसन वनमाली',
            transliteration: 'chandana charchita nīla kalēvara pīta vasana vanamālī',
            words: [
              g('chandana', 'sandal paste'),
              g('charchita', 'smeared'),
              g('nīla', 'dark-blue'),
              g('kalēvara', 'body'),
              g('pīta', 'yellow'),
              g('vasana', 'garment'),
              g('vanamālī', 'wearing a garland of forest flowers'),
            ],
            meaning: 'His dark-blue body smeared with sandal paste, dressed in yellow silk and wearing a garland of wildflowers,',
            bhava:
              'As the sakhi, describe Krishna from head to foot: apply sandal paste with Mayura, show the yellow pitambara at the waist and the vanamala falling to the knees with Katakamukha.',
          },
          {
            original: 'केलि चलन्मणि कुण्डल मण्डित गण्डयुग स्मितशाली',
            transliteration: 'kēli chalan maṇi kuṇḍala maṇḍita gaṇḍayuga smitaśālī',
            words: [
              g('kēli', 'in play'),
              g('chalan', 'swinging'),
              g('maṇi', 'jewelled'),
              g('kuṇḍala', 'earrings'),
              g('maṇḍita', 'adorned'),
              g('gaṇḍayuga', 'pair of cheeks'),
              g('smitaśālī', 'graced with a smile'),
            ],
            meaning: 'his cheeks adorned by jewelled earrings swinging in play, his face lit with a smile,',
            bhava:
              'Swing the earrings with small Hamsasya flicks beside the ears, then touch the cheek and break into Krishna\'s charming, roguish smile.',
          },
        ],
      },
      {
        name: 'Dhruva',
        lines: [
          {
            original: 'हरिरिह मुग्धवधूनिकरे',
            transliteration: 'harir iha mugdha vadhū nikarē',
            words: [
              g('harir', 'Hari'),
              g('iha', 'here'),
              g('mugdha', 'charmed, innocent'),
              g('vadhū', 'young women'),
              g('nikarē', 'amid the throng'),
            ],
            meaning: 'Here is Hari, amid the throng of charmed young maidens,',
            bhava:
              'Point Radha towards the grove with a playful sidelong look, then show a circle of gopis around Krishna with Alapadma turning.',
          },
          {
            original: 'विलासिनि विलसति केलिपरे',
            transliteration: 'vilāsini vilasati kēliparē',
            words: [
              g('vilāsini', 'O playful one (Radha)'),
              g('vilasati', 'sports, frolics'),
              g('kēliparē', 'intent on love-play'),
            ],
            meaning: 'O playful Radha, he frolics there, wholly absorbed in love-play.',
            bhava:
              'The sakhi teases Radha with a raised eyebrow and a mischievous smile; Radha\'s answering glance can hint at jealousy (irshya).',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'पीन पयोधर भार भरेण हरिं परिरभ्य सरागम्',
            transliteration: 'pīna payōdhara bhāra bharēṇa hariṁ parirabhya sarāgam',
            words: [
              g('pīna', 'full'),
              g('payōdhara', 'bosom'),
              g('bhāra', 'weight'),
              g('bharēṇa', 'with the burden of'),
              g('hariṁ', 'Hari'),
              g('parirabhya', 'embracing'),
              g('sarāgam', 'passionately'),
            ],
            meaning: 'One cowherd maiden, pressing close to Hari in a passionate embrace,',
            bhava:
              'Become the bold gopi: approach Krishna with confident, swaying steps and embrace him from the side, eyes full of desire, kept elegant and understated.',
          },
          {
            original: 'गोपवधूरनुगायति काचिदुदञ्चित पञ्चम रागम्',
            transliteration: 'gōpavadhūr anugāyati kāchid udañchita pañchama rāgam',
            words: [
              g('gōpavadhūr', 'a cowherd maiden'),
              g('anugāyati', 'sings along'),
              g('kāchid', 'a certain one'),
              g('udañchita', 'raised high'),
              g('pañchama', 'in the fifth note'),
              g('rāgam', 'melody'),
            ],
            meaning: 'sings along with him in a high, lilting melody pitched on the fifth note.',
            bhava:
              'Show singing with a hand near the mouth (Hamsasya opening outward) and the head thrown back slightly, matching Krishna\'s flute.',
          },
        ],
      },
      {
        name: 'Charanam 2',
        lines: [
          {
            original: 'कापि विलास विलोल विलोचन खेलन जनित मनोजम्',
            transliteration: 'kāpi vilāsa vilōla vilōchana khēlana janita manōjam',
            words: [
              g('kāpi', 'another (maiden)'),
              g('vilāsa', 'amorous'),
              g('vilōla', 'restless, rolling'),
              g('vilōchana', 'eyes'),
              g('khēlana', 'play'),
              g('janita', 'born of'),
              g('manōjam', 'love'),
            ],
            meaning: 'Another, in whom love has been kindled by the play of his restless, amorous eyes,',
            bhava:
              'Show Krishna\'s darting, playful eyes with lively drishti bheda, then let the gopi be struck: a hand to the heart, a shy lowering of the gaze.',
          },
          {
            original: 'ध्यायति मुग्धवधूरधिकं मधुसूदन वदन सरोजम्',
            transliteration: 'dhyāyati mugdha vadhūr adhikaṁ madhusūdana vadana sarōjam',
            words: [
              g('dhyāyati', 'meditates upon'),
              g('mugdha', 'innocent'),
              g('vadhūr', 'young woman'),
              g('adhikaṁ', 'intensely'),
              g('madhusūdana', 'Madhusudana (Krishna)'),
              g('vadana', 'face'),
              g('sarōjam', 'lotus'),
            ],
            meaning: 'this innocent maiden gazes, rapt, on the lotus face of Madhusudana.',
            bhava:
              'The mugdha nayika sits still, chin resting on her hand, eyes fixed on the lotus face (Padmakosha or Alapadma held before her), lost in dreamy contemplation.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 9. Bhavayami Gopalabalam
  // ---------------------------------------------------------------------------
  {
    id: 'bhavayami-gopalabalam',
    title: 'Bhavayami Gopalabalam',
    composer: 'Annamacharya',
    composerEra: '1408–1503',
    language: 'Sanskrit',
    raga: 'Yamuna Kalyani',
    tala: 'Khanda Chapu',
    category: 'Krishna',
    deity: 'Krishna (Gopala, as Venkateswara)',
    form: 'Keertana',
    summary:
      'Annamacharya meditates on the child Gopala, whose waist-bells chime as he dances with intricate steps and who holds fresh butter in his hand, yet is the same Supreme Being standing on the Tiruvenkata hill. A short, lilting Sanskrit keertana, it is ideal for showing the joyous dancing child and the cosmic Lord in one piece.',
    rasa: 'Bhakti',
    danceNotes:
      'Contrast two images: the devotee in quiet meditation (eyes half-closed, hands in Anjali at the heart) and the vibrant child Krishna dancing, bells jingling, butter in hand. The first charanam is almost a description of nritta itself, so let the footwork become intricate and bright there, and settle into majestic stillness for "parama puruṣaṁ".',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'भावयामि गोपालबालं',
            transliteration: 'bhāvayāmi gōpālabālaṁ',
            words: [
              g('bhāvayāmi', 'I meditate upon'),
              g('gōpāla', 'the cowherd'),
              g('bālaṁ', 'child'),
            ],
            meaning: 'I meditate upon the child Gopala, the little cowherd.',
            bhava:
              'Close the eyes softly with hands in Anjali at the heart, then open them to see little Krishna before you: Mrigashirsha flute, a small child\'s height.',
          },
          {
            original: 'मनस्सेवितं तत्पदं चिन्तयेयं सदा',
            transliteration: 'manassēvitaṁ tatpadaṁ chintayēyaṁ sadā',
            words: [
              g('manassēvitaṁ', 'worshipped in the mind'),
              g('tat', 'his'),
              g('padaṁ', 'feet'),
              g('chintayēyaṁ', 'I shall contemplate'),
              g('sadā', 'always'),
            ],
            meaning: 'I shall always contemplate his feet, worshipped within my mind.',
            bhava:
              'Touch the forehead and then show the feet with reverence, offering flowers with Pushpaputa; the expression is calm, inward devotion.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'कटि घटित मेखला खचित मणि घण्टिका',
            transliteration: 'kaṭi ghaṭita mēkhalā khachita maṇi ghaṇṭikā',
            words: [
              g('kaṭi', 'waist'),
              g('ghaṭita', 'fastened at'),
              g('mēkhalā', 'girdle'),
              g('khachita', 'studded'),
              g('maṇi', 'gem'),
              g('ghaṇṭikā', 'little bells'),
            ],
            meaning: 'The girdle fastened at his waist, studded with jewelled little bells,',
            bhava:
              'Trace the girdle around the waist with Ardhachandra, then flick the fingertips (Mayura or Hamsasya) to show the tiny bells dangling.',
          },
          {
            original: 'पटल निनदेन विभ्राजमानम्',
            transliteration: 'paṭala ninadēna vibhrājamānam',
            words: [
              g('paṭala', 'the clusters (of bells)'),
              g('ninadēna', 'by the sound'),
              g('vibhrājamānam', 'shining resplendent'),
            ],
            meaning: 'he shines resplendent amid the chiming of those clusters of bells.',
            bhava:
              'Shake the hips slightly to set the bells chiming, then open into a radiant, delighted face, as if dazzled by the glittering child.',
          },
          {
            original: 'कुटिल पद घटित सङ्कुल शिञ्जितेन तं',
            transliteration: 'kuṭila pada ghaṭita saṅkula śiñjitēna taṁ',
            words: [
              g('kuṭila', 'intricate, curving'),
              g('pada', 'steps'),
              g('ghaṭita', 'formed by'),
              g('saṅkula', 'dense, crowded'),
              g('śiñjitēna', 'with jingling'),
              g('taṁ', 'him'),
            ],
            meaning: 'Him, with the dense jingling made by his intricate, winding dance steps,',
            bhava:
              'A natural spot for brisk, intricate footwork: show crossing, curving steps and let the ankle bells ring, keeping a playful child\'s smile.',
          },
          {
            original: 'चटुल नटना समुज्ज्वल विलासम्',
            transliteration: 'chaṭula naṭanā samujjvala vilāsam',
            words: [
              g('chaṭula', 'nimble, quick'),
              g('naṭanā', 'dance'),
              g('samujjvala', 'brilliant'),
              g('vilāsam', 'grace, splendour'),
            ],
            meaning: 'radiant with the brilliant grace of his nimble dancing (him I meditate upon).',
            bhava:
              'Finish the dance phrase with a quick spin or jump and a bright pose, then return to the devotee watching with rapt admiration.',
          },
        ],
      },
      {
        name: 'Charanam 2',
        lines: [
          {
            original: 'निरत कर कलित नवनीतं',
            transliteration: 'nirata kara kalita navanītaṁ',
            words: [
              g('nirata', 'ever'),
              g('kara', 'hand'),
              g('kalita', 'held in'),
              g('navanītaṁ', 'fresh butter'),
            ],
            meaning: 'He who always holds fresh butter in his hand,',
            bhava:
              'Hold butter in an Ardhachandra or Mrigashirsha palm, lick the fingers with a cheeky glance around: the mischievous butter-thief.',
          },
          {
            original: 'ब्रह्मादि सुर निकर भावना शोभित पदम्',
            transliteration: 'brahmādi sura nikara bhāvanā śōbhita padam',
            words: [
              g('brahmādi', 'Brahma and others'),
              g('sura', 'gods'),
              g('nikara', 'the host of'),
              g('bhāvanā', 'by the meditation'),
              g('śōbhita', 'glorified'),
              g('padam', 'feet'),
            ],
            meaning: 'whose feet are glorified by the meditation of Brahma and the host of gods,',
            bhava:
              'Show four-faced Brahma (Hamsasya and Chatura) and the gods in meditation, all turned towards the same small feet; the scale shifts from playful child to cosmic Lord.',
          },
          {
            original: 'तिरुवेङ्कटाचल स्थितम् अनुपमं हरिं',
            transliteration: 'tiruvēṅkaṭāchala sthitam anupamaṁ hariṁ',
            words: [
              g('tiruvēṅkaṭāchala', 'the sacred Venkata hill'),
              g('sthitam', 'standing on'),
              g('anupamaṁ', 'incomparable'),
              g('hariṁ', 'Hari'),
            ],
            meaning: 'the incomparable Hari who stands upon the sacred Venkata hill,',
            bhava:
              'Draw the hill with Shikhara rising, then take Lord Venkateswara\'s iconic standing pose (one hand in Varada, one on the hip).',
          },
          {
            original: 'परम पुरुषं गोपालबालम्',
            transliteration: 'parama puruṣaṁ gōpālabālam',
            words: [
              g('parama', 'the supreme'),
              g('puruṣaṁ', 'Person, Being'),
              g('gōpāla', 'the cowherd'),
              g('bālam', 'child'),
            ],
            meaning: 'the Supreme Being himself, who is this little cowherd child.',
            bhava:
              'Hold a majestic, still pose for "parama puruṣaṁ", then dissolve into the tender image of the child with the flute as the pallavi returns.',
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 10. Bhogindra Shayinam
  // ---------------------------------------------------------------------------
  {
    id: 'bhogindra-shayinam',
    title: 'Bhogindra Shayinam',
    composer: 'Swathi Thirunal',
    composerEra: '1813–1846',
    language: 'Sanskrit',
    raga: 'Kuntalavarali',
    tala: 'Khanda Chapu',
    category: 'Devotional',
    deity: 'Padmanabha (Vishnu)',
    form: 'Kriti',
    summary:
      'Swathi Thirunal, the royal composer of Travancore, contemplates his family deity Padmanabha reclining on the serpent king Ananta, worshipped by Brahma, Shiva, Indra, the sages and Garuda. Its grand, iconographic descriptions of the Lord on the ocean of milk make it a favourite for depicting Vishnu\'s majesty.',
    rasa: 'Bhakti',
    danceNotes:
      'The piece is a series of tableaux: Anantashayana, the gods bowing at his feet, the jewelled palace on the White Island, the divine weapons, and Lakshmi and Bhudevi at his feet. Hold each image with sculptural poise and a serene, majestic face, using Sarpashirsha for the serpent and Shankha-Chakra for Vishnu, with the devotee\'s awe as the connecting thread.',
    sections: [
      {
        name: 'Pallavi',
        lines: [
          {
            original: 'भोगीन्द्रशायिनं पुरुकुशलदायिनम्',
            transliteration: 'bhōgīndra śāyinaṁ purukuśala dāyinam',
            words: [
              g('bhōgīndra', 'the king of serpents (Ananta)'),
              g('śāyinaṁ', 'reclining upon'),
              g('purukuśala', 'abundant welfare'),
              g('dāyinam', 'bestower of'),
            ],
            meaning: 'He who reclines upon the king of serpents and bestows abundant well-being,',
            bhava:
              'Form the multi-hooded serpent with Sarpashirsha and spread the hoods above the head, then recline gracefully in Anantashayana with a benevolent, half-closed gaze.',
          },
          {
            original: 'पुरुषं शाश्वतं कलये',
            transliteration: 'puruṣaṁ śāśvataṁ kalayē',
            words: [
              g('puruṣaṁ', 'the Supreme Person'),
              g('śāśvataṁ', 'eternal'),
              g('kalayē', 'I contemplate'),
            ],
            meaning: 'that eternal Supreme Being I contemplate.',
            bhava:
              'Rise from the reclining image into the devotee\'s Anjali; the face is still and deeply reverent.',
          },
        ],
      },
      {
        name: 'Anupallavi',
        lines: [
          {
            original: 'वागीश गौरीश वासवाद्यमर',
            transliteration: 'vāgīśa gaurīśa vāsavādy amara',
            words: [
              g('vāgīśa', 'Brahma, lord of speech'),
              g('gaurīśa', 'Shiva, lord of Gauri'),
              g('vāsavādy', 'Indra and the others'),
              g('amara', 'immortals'),
            ],
            meaning: 'Brahma the lord of speech, Shiva the lord of Gauri, Indra and the other immortals,',
            bhava:
              'Show each deity in quick succession: Brahma (Hamsasya and Chatura), Shiva (Tripataka with third eye), Indra (Tripataka held crossed, the vajra).',
          },
          {
            original: 'परिवाराभिवन्दितपदं पद्मनाभम्',
            transliteration: 'parivārābhivandita padaṁ padmanābham',
            words: [
              g('parivār', 'retinue'),
              g('ābhivandita', 'worshipped by'),
              g('padaṁ', 'feet'),
              g('padmanābham', 'Padmanabha, lotus-navelled one'),
            ],
            meaning: 'with all their retinues, worship his feet: him, Padmanabha, from whose navel the lotus springs.',
            bhava:
              'All the gods bow at his feet in Anjali; then show the lotus rising from the navel with Padmakosha blooming into Alapadma, Brahma seated upon it.',
          },
        ],
      },
      {
        name: 'Charanam',
        lines: [
          {
            original: 'क्षीरवारान्निधि श्वेतान्तरीप भव चित्रमणि सौधास्थितम्',
            transliteration: 'kṣīra vārānnidhi śvētāntarīpa bhava chitra maṇi saudhāsthitam',
            words: [
              g('kṣīra', 'milk'),
              g('vārānnidhi', 'ocean'),
              g('śvētāntarīpa', 'the White Island (Shvetadvipa)'),
              g('bhava', 'situated in'),
              g('chitra', 'wondrous'),
              g('maṇi', 'jewelled'),
              g('saudhāsthitam', 'abiding in a palace'),
            ],
            meaning: 'He who abides in a wondrous jewelled palace on the White Island in the ocean of milk,',
            bhava:
              'Show rolling waves of the milk ocean (Pataka), an island rising, and a glittering palace (Shikhara rising into Alapadma), the eyes widening at its splendour.',
          },
          {
            original: 'नारदाद्यखिल मुनि दिव्य पार्षद विहग नायक सदाराधितम्',
            transliteration: 'nāradādy akhila muni divya pārṣada vihaga nāyaka sadārādhitam',
            words: [
              g('nāradādy', 'Narada and the others'),
              g('akhila', 'all'),
              g('muni', 'sages'),
              g('divya', 'divine'),
              g('pārṣada', 'attendants'),
              g('vihaga', 'of birds'),
              g('nāyaka', 'the lord (Garuda)'),
              g('sad', 'ever'),
              g('ārādhitam', 'worshipped'),
            ],
            meaning: 'ever worshipped by Narada and all the sages, his divine attendants and Garuda, lord of birds,',
            bhava:
              'Show Narada with his veena (Kartarimukha strumming), then the sages in meditation, and Garuda with the Garuda hasta bowing low in service.',
          },
          {
            original: 'सुर भासुर सुदर्शन नन्दक प्रमुख शोभनायुध सेवितम्',
            transliteration: 'sura bhāsura sudarśana nandaka pramukha śōbhanāyudha sēvitam',
            words: [
              g('sura', 'divinely'),
              g('bhāsura', 'radiant'),
              g('sudarśana', 'the Sudarshana discus'),
              g('nandaka', 'the Nandaka sword'),
              g('pramukha', 'and the foremost'),
              g('śōbhanāyudha', 'splendid weapons'),
              g('sēvitam', 'attended by'),
            ],
            meaning: 'attended by his radiant divine weapons, foremost among them the Sudarshana discus and the Nandaka sword,',
            bhava:
              'Spin the discus on a raised Suchi or Tripataka, draw the sword with a strong Shikhara, then return to the four-armed Vishnu pose with Shankha and Chakra.',
          },
          {
            original: 'श्रीरसाकरसरोजामृदितपाद वन्दारुजन भरणोद्यतम्',
            transliteration: 'śrī rasā kara sarōjāmṛdita pāda vandāru jana bharaṇōdyatam',
            words: [
              g('śrī', 'Lakshmi'),
              g('rasā', 'Bhudevi, the Earth goddess'),
              g('kara', 'hands'),
              g('sarōj', 'lotus'),
              g('āmṛdita', 'gently pressed by'),
              g('pāda', 'feet'),
              g('vandāru', 'who bow down'),
              g('jana', 'people'),
              g('bharaṇōdyatam', 'ever ready to sustain'),
            ],
            meaning: 'whose feet are gently pressed by the lotus hands of Lakshmi and Bhudevi, and who is ever ready to sustain those who bow to him: (that Padmanabha).',
            bhava:
              'Become Lakshmi seated at the Lord\'s feet, gently massaging them with soft, loving hands, then turn to the devotee bowing and show the Lord\'s protective Abhaya: compassion flowing outward.',
          },
        ],
      },
    ],
  },
];

export const songLanguages: SongLanguage[] = ['Kannada', 'Tamil', 'Telugu', 'Sanskrit'];
