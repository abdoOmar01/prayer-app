/**
 * Adhkar from Hisn al-Muslim (Fortress of the Muslim) with their hadith sources.
 * The English is a plain-meaning translation written for this app.
 * Have the Arabic proofread by someone qualified before release.
 */
export type AdhkarCategory = 'morning' | 'evening' | 'afterPrayer' | 'azan' | 'sleep';

export interface Dhikr {
  id: string;
  arabic: string;
  translation: string;
  count: number;
  source: string;
  /** Short note shown above the text, e.g. an instruction. */
  note?: { en: string; ar: string };
}

const BASMALA = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const AUDHU = 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ';

const AYAT_AL_KURSI: Omit<Dhikr, 'id'> = {
  arabic: `${AUDHU}\nاللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ`,
  translation:
    'Ayat al-Kursi: Allah, there is no god but Him, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and the earth… He is the Most High, the Most Great.',
  count: 1,
  source: 'Al-Baqarah 2:255 · An-Nasa\'i (Al-Kubra)',
};

const QULS: Omit<Dhikr, 'id'>[] = [
  {
    arabic: `${BASMALA}\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ`,
    translation: 'Al-Ikhlas: Say, He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none comparable to Him.',
    count: 3,
    source: 'Abu Dawud, At-Tirmidhi',
  },
  {
    arabic: `${BASMALA}\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ`,
    translation: 'Al-Falaq: Say, I seek refuge in the Lord of daybreak, from the evil of what He created, from the evil of darkness when it settles, from the evil of those who blow on knots, and from the evil of an envier when he envies.',
    count: 3,
    source: 'Abu Dawud, At-Tirmidhi',
  },
  {
    arabic: `${BASMALA}\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ`,
    translation: 'An-Nas: Say, I seek refuge in the Lord of mankind, the King of mankind, the God of mankind, from the evil of the retreating whisperer, who whispers in the hearts of mankind, from among jinn and mankind.',
    count: 3,
    source: 'Abu Dawud, At-Tirmidhi',
  },
];

function morningEvening(evening: boolean): Dhikr[] {
  const p = evening ? 'evening' : 'morning';
  const list: Omit<Dhikr, 'id'>[] = [
    AYAT_AL_KURSI,
    ...QULS,
    evening
      ? {
          arabic:
            'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
          translation:
            'We have reached the evening and the dominion belongs to Allah. Praise is for Allah. None has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things. My Lord, I ask You for the good of this night and what follows it, and seek refuge in You from the evil of this night and what follows it. My Lord, I seek refuge in You from laziness and the misery of old age; from punishment in the Fire and punishment in the grave.',
          count: 1,
          source: 'Muslim',
        }
      : {
          arabic:
            'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
          translation:
            'We have reached the morning and the dominion belongs to Allah. Praise is for Allah. None has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things. My Lord, I ask You for the good of this day and what follows it, and seek refuge in You from the evil of this day and what follows it. My Lord, I seek refuge in You from laziness and the misery of old age; from punishment in the Fire and punishment in the grave.',
          count: 1,
          source: 'Muslim',
        },
    evening
      ? {
          arabic: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
          translation: 'O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the final return.',
          count: 1,
          source: 'At-Tirmidhi',
        }
      : {
          arabic: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
          translation: 'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.',
          count: 1,
          source: 'At-Tirmidhi',
        },
    {
      note: { en: 'Sayyid al-Istighfar', ar: 'سيد الاستغفار' },
      arabic:
        'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      translation:
        'O Allah, You are my Lord; none has the right to be worshipped but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.',
      count: 1,
      source: 'Al-Bukhari',
    },
    {
      arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      translation: 'In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.',
      count: 3,
      source: 'Abu Dawud, At-Tirmidhi',
    },
    {
      arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      translation: 'I am pleased with Allah as my Lord, Islam as my religion, and Muhammad ﷺ as my Prophet.',
      count: 3,
      source: 'Abu Dawud, At-Tirmidhi',
    },
    {
      arabic: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ',
      translation: 'O Allah, grant me well-being in my body. O Allah, grant me well-being in my hearing. O Allah, grant me well-being in my sight. None has the right to be worshipped but You.',
      count: 3,
      source: 'Abu Dawud',
    },
    {
      arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
      translation: 'O Ever-Living, O Sustainer, by Your mercy I seek help: set right all my affairs, and do not leave me to myself even for the blink of an eye.',
      count: 1,
      source: 'Al-Hakim',
    },
    ...(evening
      ? [
          {
            arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
            translation: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
            count: 3,
            source: 'Muslim',
          },
        ]
      : []),
    {
      arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      translation: 'Allah is sufficient for me; none has the right to be worshipped but Him. In Him I place my trust, and He is the Lord of the Mighty Throne.',
      count: 7,
      source: 'Abu Dawud',
    },
    {
      arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
      translation: 'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His the praise, and He is able to do all things.',
      count: 10,
      source: 'An-Nasa\'i (Al-Kubra)',
    },
    {
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      translation: 'Glory be to Allah and praise be to Him.',
      count: 100,
      source: 'Muslim',
    },
  ];
  return list.map((d, i) => ({ ...d, id: `${p}-${i}` }));
}

const afterPrayer: Dhikr[] = [
  { arabic: 'أَسْتَغْفِرُ اللَّهَ', translation: 'I seek the forgiveness of Allah.', count: 3, source: 'Muslim' },
  {
    arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    translation: 'O Allah, You are Peace and from You is peace. Blessed are You, O Possessor of majesty and honor.',
    count: 1,
    source: 'Muslim',
  },
  {
    arabic:
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
    translation:
      'None has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things. O Allah, none can withhold what You give, none can give what You withhold, and the wealth of the wealthy cannot benefit him against You.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
  { arabic: 'سُبْحَانَ اللَّهِ', translation: 'Glory be to Allah.', count: 33, source: 'Muslim' },
  { arabic: 'الْحَمْدُ لِلَّهِ', translation: 'Praise be to Allah.', count: 33, source: 'Muslim' },
  { arabic: 'اللَّهُ أَكْبَرُ', translation: 'Allah is the Greatest.', count: 33, source: 'Muslim' },
  {
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    translation: 'To complete one hundred: none has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things.',
    count: 1,
    source: 'Muslim',
  },
  { ...AYAT_AL_KURSI, source: 'An-Nasa\'i (Al-Kubra)' },
  {
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    translation: 'O Allah, help me to remember You, to thank You, and to worship You well.',
    count: 1,
    source: 'Abu Dawud, An-Nasa\'i',
  },
].map((d, i) => ({ ...d, id: `after-${i}` }));

const azan: Dhikr[] = [
  {
    note: {
      en: 'When you hear the Azan, repeat each phrase after the muezzin. At "hayya ʿala-s-salah" and "hayya ʿala-l-falah", say:',
      ar: 'عند سماع الأذان قل مثل ما يقول المؤذن، وعند «حيّ على الصلاة» و«حيّ على الفلاح» قل:',
    },
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    translation: 'There is no might nor power except with Allah.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
  {
    note: { en: 'After the Azan, send blessings on the Prophet ﷺ, then say:', ar: 'بعد الأذان صلِّ على النبي ﷺ ثم قل:' },
    arabic:
      'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
    translation:
      'O Allah, Lord of this perfect call and the prayer about to be established, grant Muhammad al-Wasilah and virtue, and raise him to the praised station You have promised him.',
    count: 1,
    source: 'Al-Bukhari',
  },
  {
    note: { en: 'Entering the mosque', ar: 'عند دخول المسجد' },
    arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    translation: 'O Allah, open for me the doors of Your mercy.',
    count: 1,
    source: 'Muslim',
  },
  {
    note: { en: 'Leaving the mosque', ar: 'عند الخروج من المسجد' },
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    translation: 'O Allah, I ask You of Your bounty.',
    count: 1,
    source: 'Muslim',
  },
].map((d, i) => ({ ...d, id: `azan-${i}` }));

const sleep: Dhikr[] = [
  {
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    translation: 'In Your name, O Allah, I die and I live.',
    count: 1,
    source: 'Al-Bukhari',
  },
  { ...AYAT_AL_KURSI, source: 'Al-Bukhari' },
  ...QULS.map((q) => ({ ...q, note: { en: 'Blow into cupped hands and wipe over the body', ar: 'اجمع كفّيك وانفث فيهما وامسح بهما جسدك' }, source: 'Al-Bukhari' })),
  { arabic: 'سُبْحَانَ اللَّهِ', translation: 'Glory be to Allah.', count: 33, source: 'Al-Bukhari, Muslim' },
  { arabic: 'الْحَمْدُ لِلَّهِ', translation: 'Praise be to Allah.', count: 33, source: 'Al-Bukhari, Muslim' },
  { arabic: 'اللَّهُ أَكْبَرُ', translation: 'Allah is the Greatest.', count: 34, source: 'Al-Bukhari, Muslim' },
].map((d, i) => ({ ...d, id: `sleep-${i}` }));

export const ADHKAR: Record<AdhkarCategory, Dhikr[]> = {
  morning: morningEvening(false),
  evening: morningEvening(true),
  afterPrayer,
  azan,
  sleep,
};

export const CATEGORY_ICONS: Record<AdhkarCategory, string> = {
  morning: 'sunny-outline',
  evening: 'partly-sunny-outline',
  afterPrayer: 'hand-left-outline',
  azan: 'megaphone-outline',
  sleep: 'moon-outline',
};
