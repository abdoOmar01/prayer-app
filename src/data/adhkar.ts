import type { Prayer } from '../lib/types';

/**
 * Adhkar from Hisn al-Muslim (Fortress of the Muslim) with their hadith sources.
 * Arabic: hisnmuslim.com (chapters 12-15, 25, 27, 28) with missing vowel marks
 * completed; Quran passages: Tanzil text via alquran.cloud.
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
  /** After-prayer list: only said after these prayers (default: all five). */
  prayers?: Prayer[];
  /** After-prayer list: a different count after some prayers. */
  countFor?: Partial<Record<Prayer, number>>;
}

type Entry = Omit<Dhikr, 'id'>;

const withIds = (prefix: string, list: Entry[]): Dhikr[] => list.map((d, i) => ({ ...d, id: `${prefix}-${i}` }));

const BASMALA = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const AUDHU = 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ';

const AYAT_AL_KURSI: Entry = {
  note: { en: 'Ayat al-Kursi', ar: 'آية الكرسي' },
  arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَۖ وَلَا يَئُودُهُ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
  translation:
    'Allah: there is no god but Him, the Ever-Living, the Sustainer of all. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and whatever is on the earth. Who could intercede with Him except by His permission? He knows what is ahead of them and what is behind them, and they grasp nothing of His knowledge except what He wills. His Kursi extends over the heavens and the earth, and preserving them does not tire Him. He is the Most High, the Most Great.',
  count: 1,
  source: "An-Nasa'i",
};

const QULS: (Entry & { note: { en: string; ar: string } })[] = [
  {
    note: { en: 'Surah Al-Ikhlas', ar: 'سورة الإخلاص' },
    arabic: `${BASMALA}\nقُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ`,
    translation: 'Say: He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, and there is none comparable to Him.',
    count: 3,
    source: 'Abu Dawud, At-Tirmidhi',
  },
  {
    note: { en: 'Surah Al-Falaq', ar: 'سورة الفلق' },
    arabic: `${BASMALA}\nقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ`,
    translation: 'Say: I seek refuge in the Lord of daybreak, from the evil of what He created, from the evil of darkness when it settles, from the evil of those who blow on knots, and from the evil of an envier when he envies.',
    count: 3,
    source: 'Abu Dawud, At-Tirmidhi',
  },
  {
    note: { en: 'Surah An-Nas', ar: 'سورة الناس' },
    arabic: `${BASMALA}\nقُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ`,
    translation: 'Say: I seek refuge in the Lord of mankind, the King of mankind, the God of mankind, from the evil of the retreating whisperer, who whispers in the hearts of mankind, from among jinn and mankind.',
    count: 3,
    source: 'Abu Dawud, At-Tirmidhi',
  },
];

const TAHLIL = 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ';
const TAHLIL_MEANING =
  'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His the praise, and He is able to do all things.';

const BENEFICIAL_KNOWLEDGE: Entry = {
  arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
  translation: 'O Allah, I ask You for beneficial knowledge, good provision, and deeds that are accepted.',
  count: 1,
  source: 'Ibn Majah',
};

const KNOWER_OF_THE_UNSEEN: Entry = {
  arabic: 'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ',
  translation:
    'O Allah, Knower of the unseen and the seen, Creator of the heavens and the earth, Lord and Owner of everything: I bear witness that none has the right to be worshipped but You. I seek refuge in You from the evil of my own self, from the evil of Satan and his call to associate others with You, and from bringing harm upon myself or upon another Muslim.',
  count: 1,
  source: 'At-Tirmidhi, Abu Dawud',
};

function morningEvening(evening: boolean): Dhikr[] {
  /** Picks the morning or evening wording. */
  const say = (morning: string, eve: string) => (evening ? eve : morning);
  const only = (when: boolean, entry: Entry) => (when ? [entry] : []);

  return withIds(evening ? 'evening' : 'morning', [
    { ...AYAT_AL_KURSI, arabic: `${AUDHU}\n${AYAT_AL_KURSI.arabic}`, source: 'Al-Hakim' },
    ...QULS,
    {
      arabic: say('أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ', 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ'),
      translation: say(
        'We have reached the morning and the dominion belongs to Allah. Praise is for Allah. None has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things. My Lord, I ask You for the good of this day and what follows it, and seek refuge in You from the evil of this day and what follows it. My Lord, I seek refuge in You from laziness and the misery of old age; from punishment in the Fire and punishment in the grave.',
        'We have reached the evening and the dominion belongs to Allah. Praise is for Allah. None has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things. My Lord, I ask You for the good of this night and what follows it, and seek refuge in You from the evil of this night and what follows it. My Lord, I seek refuge in You from laziness and the misery of old age; from punishment in the Fire and punishment in the grave.',
      ),
      count: 1,
      source: 'Muslim',
    },
    {
      arabic: say('اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ', 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ'),
      translation: say(
        'O Allah, by You we enter the morning and by You we enter the evening, by You we live and by You we die, and to You is the resurrection.',
        'O Allah, by You we enter the evening and by You we enter the morning, by You we live and by You we die, and to You is the final return.',
      ),
      count: 1,
      source: 'At-Tirmidhi',
    },
    {
      note: { en: 'Sayyid al-Istighfar, the best way of asking forgiveness', ar: 'سيد الاستغفار' },
      arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      translation:
        'O Allah, You are my Lord; none has the right to be worshipped but You. You created me and I am Your servant, and I keep Your covenant and promise as best I can. I seek refuge in You from the evil I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins but You.',
      count: 1,
      source: 'Al-Bukhari',
    },
    {
      arabic: say('اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتِكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ', 'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتِكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ'),
      translation: say(
        'O Allah, I have reached the morning, and I call on You, the bearers of Your Throne, Your angels and all Your creation to witness that You are Allah; none has the right to be worshipped but You alone, without partner, and that Muhammad is Your servant and Messenger.',
        'O Allah, I have reached the evening, and I call on You, the bearers of Your Throne, Your angels and all Your creation to witness that You are Allah; none has the right to be worshipped but You alone, without partner, and that Muhammad is Your servant and Messenger.',
      ),
      count: 4,
      source: 'Abu Dawud',
    },
    {
      arabic: say('اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ', 'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ'),
      translation: say(
        'O Allah, whatever blessing I or any of Your creation have this morning is from You alone, without partner. All praise is Yours and all thanks are Yours.',
        'O Allah, whatever blessing I or any of Your creation have this evening is from You alone, without partner. All praise is Yours and all thanks are Yours.',
      ),
      count: 1,
      source: "Abu Dawud, An-Nasa'i",
    },
    {
      arabic: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ، وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ',
      translation:
        'O Allah, grant me well-being in my body. O Allah, grant me well-being in my hearing. O Allah, grant me well-being in my sight. None has the right to be worshipped but You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. None has the right to be worshipped but You.',
      count: 3,
      source: 'Abu Dawud, Ahmad',
    },
    {
      arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      translation: 'Allah is sufficient for me; none has the right to be worshipped but Him. In Him I place my trust, and He is the Lord of the Mighty Throne.',
      count: 7,
      source: 'Abu Dawud',
    },
    {
      arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ: فِي دِينِي وَدُنْيَايَ وَأَهْلِي، وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
      translation:
        'O Allah, I ask You for pardon and well-being in this world and the next. O Allah, I ask You for pardon and well-being in my religion, my worldly life, my family and my wealth. O Allah, cover my faults and calm my fears. O Allah, guard me from in front and behind, from my right and my left, and from above; and I seek refuge in Your greatness from being taken from beneath.',
      count: 1,
      source: 'Abu Dawud, Ibn Majah',
    },
    KNOWER_OF_THE_UNSEEN,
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
      arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِيَ كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
      translation: 'O Ever-Living, O Sustainer, by Your mercy I seek help: set right all my affairs, and do not leave me to myself even for the blink of an eye.',
      count: 1,
      source: 'Al-Hakim',
    },
    {
      arabic: say('أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ: فَتْحَهُ، وَنَصْرَهُ، وَنُورَهُ، وَبَرَكَتَهُ، وَهُدَاهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهِ وَشَرِّ مَا بَعْدَهُ', 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ: فَتْحَهَا، وَنَصْرَهَا، وَنُورَهَا، وَبَرَكَتَهَا، وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا'),
      translation: say(
        'We have reached the morning and the dominion belongs to Allah, Lord of the worlds. O Allah, I ask You for the good of this day: its openings, its help, its light, its blessing and its guidance; and I seek refuge in You from the evil in it and the evil after it.',
        'We have reached the evening and the dominion belongs to Allah, Lord of the worlds. O Allah, I ask You for the good of this night: its openings, its help, its light, its blessing and its guidance; and I seek refuge in You from the evil in it and the evil after it.',
      ),
      count: 1,
      source: 'Abu Dawud',
    },
    {
      arabic: say('أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ', 'أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ، حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ'),
      translation: say(
        'We have reached the morning upon the natural way of Islam, the word of sincere devotion, the religion of our Prophet Muhammad ﷺ and the way of our father Ibrahim, who turned to the truth as a Muslim and was not one of those who associate others with Allah.',
        'We have reached the evening upon the natural way of Islam, the word of sincere devotion, the religion of our Prophet Muhammad ﷺ and the way of our father Ibrahim, who turned to the truth as a Muslim and was not one of those who associate others with Allah.',
      ),
      count: 1,
      source: 'Ahmad',
    },
    {
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      translation: 'Glory be to Allah and praise be to Him.',
      count: 100,
      source: 'Muslim',
    },
    {
      note: { en: 'Ten times, or once if you are tired', ar: 'عشر مرات، أو مرة واحدة عند الكسل' },
      arabic: TAHLIL,
      translation: TAHLIL_MEANING,
      count: 10,
      source: "An-Nasa'i",
    },
    ...only(!evening, {
      note: { en: 'A hundred times in the morning', ar: 'مائة مرة إذا أصبح' },
      arabic: TAHLIL,
      translation: TAHLIL_MEANING,
      count: 100,
      source: 'Al-Bukhari, Muslim',
    }),
    ...only(!evening, {
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
      translation:
        'Glory be to Allah and praise be to Him: as many times as the number of His creation, as much as pleases Him, as great as the weight of His Throne, and as much as the ink of His words.',
      count: 3,
      source: 'Muslim',
    }),
    ...only(!evening, BENEFICIAL_KNOWLEDGE),
    {
      note: { en: 'A hundred times during the day', ar: 'مائة مرة في اليوم' },
      arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
      translation: "I seek Allah's forgiveness and turn to Him in repentance.",
      count: 100,
      source: 'Al-Bukhari, Muslim',
    },
    ...only(evening, {
      arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
      translation: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
      count: 3,
      source: "Ahmad, An-Nasa'i",
    }),
    {
      arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
      translation: 'O Allah, send Your blessings and peace upon our Prophet Muhammad.',
      count: 10,
      source: 'At-Tabarani',
    },
  ]);
}

const afterPrayer = withIds('after', [
  { arabic: 'أَسْتَغْفِرُ اللَّهَ', translation: 'I seek the forgiveness of Allah.', count: 3, source: 'Muslim' },
  {
    arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ، وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    translation: 'O Allah, You are Peace and from You is peace. Blessed are You, O Possessor of majesty and honor.',
    count: 1,
    source: 'Muslim',
  },
  {
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
    translation:
      'None has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things. O Allah, none can withhold what You give, none can give what You withhold, and the wealth of the wealthy cannot benefit him against You.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
  {
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ، وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ، لَا إِلَهَ إِلَّا اللَّهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ، لَا إِلَهَ إِلَّا اللَّهُ مُخْلِصِينَ لَهُ الدِّينَ وَلَوْ كَرِهَ الْكَافِرُونَ',
    translation:
      'None has the right to be worshipped but Allah alone, without partner; His is the dominion and His the praise, and He is able to do all things. There is no might nor power except with Allah. None has the right to be worshipped but Allah, and we worship none but Him. His is the blessing, His the favor and His the best praise. None has the right to be worshipped but Allah; we are sincere to Him in religion, even if the disbelievers dislike it.',
    count: 1,
    source: 'Muslim',
  },
  { arabic: 'سُبْحَانَ اللَّهِ', translation: 'Glory be to Allah.', count: 33, source: 'Muslim' },
  { arabic: 'الْحَمْدُ لِلَّهِ', translation: 'Praise be to Allah.', count: 33, source: 'Muslim' },
  { arabic: 'اللَّهُ أَكْبَرُ', translation: 'Allah is the Greatest.', count: 33, source: 'Muslim' },
  {
    note: { en: 'To complete one hundred', ar: 'تمام المائة' },
    arabic: TAHLIL,
    translation: TAHLIL_MEANING,
    count: 1,
    source: 'Muslim',
  },
  AYAT_AL_KURSI,
  ...QULS.map((q) => ({ ...q, count: 1, countFor: { fajr: 3, maghrib: 3 }, source: "Abu Dawud, An-Nasa'i" })),
  {
    note: { en: 'After Fajr and Maghrib', ar: 'بعد صلاتي الفجر والمغرب' },
    prayers: ['fajr', 'maghrib'],
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    translation:
      'None has the right to be worshipped but Allah alone, without partner. His is the dominion and His the praise. He gives life and causes death, and He is able to do all things.',
    count: 10,
    source: 'At-Tirmidhi, Ahmad',
  },
  {
    ...BENEFICIAL_KNOWLEDGE,
    note: { en: 'After Fajr', ar: 'بعد صلاة الفجر' },
    prayers: ['fajr'],
  },
  {
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    translation: 'O Allah, help me to remember You, to thank You, and to worship You well.',
    count: 1,
    source: "Abu Dawud, An-Nasa'i",
  },
]);

const azan = withIds('azan', [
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
    note: { en: 'After the muezzin says the two testimonies', ar: 'عقب تشهّد المؤذن' },
    arabic: 'وَأَنَا أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، رَضِيتُ بِاللَّهِ رَبًّا، وَبِمُحَمَّدٍ رَسُولًا، وَبِالْإِسْلَامِ دِينًا',
    translation:
      'And I too bear witness that none has the right to be worshipped but Allah alone, without partner, and that Muhammad is His servant and Messenger. I am pleased with Allah as my Lord, Muhammad as my Messenger, and Islam as my religion.',
    count: 1,
    source: 'Muslim, Ibn Khuzaymah',
  },
  {
    note: { en: 'When the Azan ends, send blessings on the Prophet ﷺ', ar: 'بعد الأذان صلِّ على النبي ﷺ' },
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    translation: 'O Allah, send Your blessings and peace upon our Prophet Muhammad.',
    count: 1,
    source: 'Muslim',
  },
  {
    note: { en: 'Then say (the bracketed ending is in Al-Bayhaqi)', ar: 'ثم قل (وما بين المعقوفين عند البيهقي)' },
    arabic: 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ، [إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ]',
    translation:
      'O Allah, Lord of this perfect call and the prayer about to be established, grant Muhammad al-Wasilah and virtue, and raise him to the praised station You have promised him. [You never break Your promise.]',
    count: 1,
    source: 'Al-Bukhari',
  },
  {
    note: { en: 'Between the Azan and the iqamah', ar: 'بين الأذان والإقامة' },
    arabic: 'يَدْعُو لِنَفْسِهِ بَيْنَ الْأَذَانِ وَالْإِقَامَةِ فَإِنَّ الدُّعَاءَ حِينَئِذٍ لَا يُرَدُّ',
    translation: 'Make dua for yourself between the Azan and the iqamah, because a dua at that time is not turned away.',
    count: 1,
    source: 'At-Tirmidhi, Abu Dawud',
  },
  {
    note: { en: 'Walking to the mosque', ar: 'عند الذهاب إلى المسجد' },
    arabic: 'اللَّهُمَّ اجْعَلْ فِي قَلْبِي نُورًا، وَفِي لِسَانِي نُورًا، وَفِي سَمْعِي نُورًا، وَفِي بَصَرِي نُورًا، وَمِنْ فَوْقِي نُورًا، وَمِنْ تَحْتِي نُورًا، وَعَنْ يَمِينِي نُورًا، وَعَنْ شِمَالِي نُورًا، وَمِنْ أَمَامِي نُورًا، وَمِنْ خَلْفِي نُورًا، وَاجْعَلْ فِي نَفْسِي نُورًا، وَأَعْظِمْ لِي نُورًا، وَعَظِّمْ لِي نُورًا، وَاجْعَلْ لِي نُورًا، وَاجْعَلْنِي نُورًا، اللَّهُمَّ أَعْطِنِي نُورًا، وَاجْعَلْ فِي عَصَبِي نُورًا، وَفِي لَحْمِي نُورًا، وَفِي دَمِي نُورًا، وَفِي شَعْرِي نُورًا، وَفِي بَشَرِي نُورًا',
    translation:
      'O Allah, place light in my heart, on my tongue, in my hearing and in my sight; light above me and below me, on my right and on my left, in front of me and behind me. Place light in my soul, make light great for me, and make me light. O Allah, grant me light, and place light in my nerves, my flesh, my blood, my hair and my skin.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
  {
    note: { en: 'Entering the mosque, right foot first', ar: 'عند دخول المسجد، يبدأ برجله اليمنى' },
    arabic: 'أَعُوذُ بِاللَّهِ الْعَظِيمِ، وَبِوَجْهِهِ الْكَرِيمِ، وَسُلْطَانِهِ الْقَدِيمِ، مِنَ الشَّيْطَانِ الرَّجِيمِ، بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
    translation:
      'I seek refuge in Allah the Almighty, in His noble Face and His eternal authority, from Satan the outcast. In the name of Allah, and blessings and peace upon the Messenger of Allah. O Allah, open for me the doors of Your mercy.',
    count: 1,
    source: 'Abu Dawud, Muslim',
  },
  {
    note: { en: 'Leaving the mosque, left foot first', ar: 'عند الخروج من المسجد، يبدأ برجله اليسرى' },
    arabic: 'بِسْمِ اللَّهِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ، اللَّهُمَّ اعْصِمْنِي مِنَ الشَّيْطَانِ الرَّجِيمِ',
    translation:
      'In the name of Allah, and blessings and peace upon the Messenger of Allah. O Allah, I ask You of Your bounty. O Allah, protect me from Satan the outcast.',
    count: 1,
    source: 'Muslim, Ibn Majah',
  },
]);

const sleep = withIds('sleep', [
  ...QULS.map((q) => ({
    ...q,
    note: {
      en: `${q.note.en}: recite into cupped hands, blow into them, and wipe over the body, starting with the head and face`,
      ar: `${q.note.ar}: اجمع كفّيك واقرأ وانفث فيهما، ثم امسح بهما ما استطعت من جسدك بدءًا بالرأس والوجه`,
    },
    source: 'Al-Bukhari, Muslim',
  })),
  { ...AYAT_AL_KURSI, source: 'Al-Bukhari' },
  {
    note: { en: 'The last two verses of Al-Baqarah', ar: 'خواتيم سورة البقرة' },
    arabic: 'آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهِ وَالْمُؤْمِنُونَۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِنْ رُسُلِهِۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَاۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَاۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْۗ رَبَّنَا لَا تُؤَاخِذْنَا إِنْ نَسِينَا أَوْ أَخْطَأْنَاۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِنْ قَبْلِنَاۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَاۚ أَنْتَ مَوْلَانَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
    translation:
      'The Messenger believes in what was sent down to him from his Lord, and so do the believers. Each believes in Allah, His angels, His books and His messengers: we make no distinction between any of His messengers. They say: we hear and we obey; grant us Your forgiveness, our Lord, and to You is the return. Allah does not burden a soul beyond what it can bear; it has what good it earned and against it what evil it earned. Our Lord, do not take us to task if we forget or make mistakes. Our Lord, do not lay on us a burden like the one You laid on those before us. Our Lord, do not make us carry what we have no strength for. Pardon us, forgive us, and have mercy on us. You are our Protector, so help us against the disbelieving people.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
  {
    arabic: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا، بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ',
    translation:
      'In Your name, my Lord, I lay down my side, and by You I raise it. If You take my soul, have mercy on it, and if You send it back, protect it as You protect Your righteous servants.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
  {
    arabic: 'اللَّهُمَّ إِنَّكَ خَلَقْتَ نَفْسِي وَأَنْتَ تَوَفَّاهَا، لَكَ مَمَاتُهَا وَمَحْيَاهَا، إِنْ أَحْيَيْتَهَا فَاحْفَظْهَا، وَإِنْ أَمَتَّهَا فَاغْفِرْ لَهَا. اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ',
    translation:
      'O Allah, You created my soul and You take it back; its death and its life are Yours. If You keep it alive, protect it, and if You cause it to die, forgive it. O Allah, I ask You for well-being.',
    count: 1,
    source: 'Muslim',
  },
  {
    arabic: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
    translation: 'O Allah, protect me from Your punishment on the day You resurrect Your servants.',
    count: 1,
    source: 'Abu Dawud',
  },
  {
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    translation: 'In Your name, O Allah, I die and I live.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
  { arabic: 'سُبْحَانَ اللَّهِ', translation: 'Glory be to Allah.', count: 33, source: 'Al-Bukhari, Muslim' },
  { arabic: 'الْحَمْدُ لِلَّهِ', translation: 'Praise be to Allah.', count: 33, source: 'Al-Bukhari, Muslim' },
  { arabic: 'اللَّهُ أَكْبَرُ', translation: 'Allah is the Greatest.', count: 34, source: 'Al-Bukhari, Muslim' },
  {
    arabic: 'اللَّهُمَّ رَبَّ السَّمَوَاتِ السَّبْعِ وَرَبَّ الْأَرْضِ، وَرَبَّ الْعَرْشِ الْعَظِيمِ، رَبَّنَا وَرَبَّ كُلِّ شَيْءٍ، فَالِقَ الْحَبِّ وَالنَّوَى، وَمُنْزِلَ التَّوْرَاةِ وَالْإِنْجِيلِ، وَالْفُرْقَانِ، أَعُوذُ بِكَ مِنْ شَرِّ كُلِّ شَيْءٍ أَنْتَ آخِذٌ بِنَاصِيَتِهِ. اللَّهُمَّ أَنْتَ الْأَوَّلُ فَلَيْسَ قَبْلَكَ شَيْءٌ، وَأَنْتَ الْآخِرُ فَلَيْسَ بَعْدَكَ شَيْءٌ، وَأَنْتَ الظَّاهِرُ فَلَيْسَ فَوْقَكَ شَيْءٌ، وَأَنْتَ الْبَاطِنُ فَلَيْسَ دُونَكَ شَيْءٌ، اقْضِ عَنَّا الدَّيْنَ وَأَغْنِنَا مِنَ الْفَقْرِ',
    translation:
      'O Allah, Lord of the seven heavens, Lord of the earth and Lord of the Mighty Throne, our Lord and Lord of everything, Splitter of the grain and the date-stone, Revealer of the Torah, the Gospel and the Criterion: I seek refuge in You from the evil of everything You hold by its forelock. O Allah, You are the First, and nothing is before You; You are the Last, and nothing is after You; You are the Manifest, and nothing is above You; You are the Hidden, and nothing is closer than You. Settle our debts for us and free us from poverty.',
    count: 1,
    source: 'Muslim',
  },
  {
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا، وَكَفَانَا، وَآوَانَا، فَكَمْ مِمَّنْ لَا كَافِيَ لَهُ وَلَا مُؤْوِيَ',
    translation:
      'Praise be to Allah, who has fed us, given us drink, sufficed us and sheltered us. How many there are who have no one to suffice them or shelter them.',
    count: 1,
    source: 'Muslim',
  },
  KNOWER_OF_THE_UNSEEN,
  {
    note: { en: 'Recite these two surahs before sleeping', ar: 'اقرأ هاتين السورتين قبل النوم' },
    arabic: 'سُورَةُ السَّجْدَةِ وَسُورَةُ الْمُلْكِ',
    translation: 'Surah As-Sajdah (32) and Surah Al-Mulk (67)',
    count: 1,
    source: "At-Tirmidhi, An-Nasa'i",
  },
  {
    note: { en: 'The last thing to say before sleeping', ar: 'اجعله آخر ما تقول قبل النوم' },
    arabic: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ، لَا مَلْجَأَ وَلَا مَنْجَا مِنْكَ إِلَّا إِلَيْكَ، آمَنْتُ بِكِتَابِكَ الَّذِي أَنْزَلْتَ، وَبِنَبِيِّكَ الَّذِي أَرْسَلْتَ',
    translation:
      'O Allah, I surrender myself to You, entrust my affairs to You, turn my face to You and lean my back on You, in hope and in fear of You. There is no refuge and no escape from You except to You. I believe in Your Book that You sent down and in Your Prophet whom You sent.',
    count: 1,
    source: 'Al-Bukhari, Muslim',
  },
]);

export const ADHKAR: Record<AdhkarCategory, Dhikr[]> = {
  morning: morningEvening(false),
  evening: morningEvening(true),
  afterPrayer,
  azan,
  sleep,
};

/** Where a dhikr's count is saved. After-prayer adhkar are counted separately for each prayer. */
export const adhkarKey = (d: Dhikr, prayer?: Prayer) => (prayer ? `${prayer}-${d.id}` : d.id);

/** The after-prayer adhkar for one prayer, with the counts that apply to it. */
export function adhkarAfter(prayer: Prayer): Dhikr[] {
  return afterPrayer
    .filter((d) => !d.prayers || d.prayers.includes(prayer))
    .map((d) => ({ ...d, count: d.countFor?.[prayer] ?? d.count }));
}

const SOURCES_AR: Record<string, string> = {
  'Al-Bukhari': 'البخاري',
  Muslim: 'مسلم',
  'Abu Dawud': 'أبو داود',
  'At-Tirmidhi': 'الترمذي',
  "An-Nasa'i": 'النسائي',
  'Ibn Majah': 'ابن ماجه',
  Ahmad: 'أحمد',
  'Al-Hakim': 'الحاكم',
  'At-Tabarani': 'الطبراني',
  'Ibn Khuzaymah': 'ابن خزيمة',
};

/** The hadith collections of a dhikr, in the interface language. */
export const sourceLabel = (source: string, language: 'en' | 'ar') =>
  language === 'en' ? source : source.split(', ').map((s) => SOURCES_AR[s] ?? s).join('، ');

export const CATEGORY_ICONS: Record<AdhkarCategory, string> = {
  morning: 'sunny-outline',
  evening: 'partly-sunny-outline',
  afterPrayer: 'hand-left-outline',
  azan: 'megaphone-outline',
  sleep: 'moon-outline',
};
