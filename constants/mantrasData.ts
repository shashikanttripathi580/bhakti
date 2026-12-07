import { Track } from '@/store/useAudioStore';

export const DEFAULT_MANTRAS: Track[] = [
  {
    id: '1',
    title: 'Gayatri Mantra',
    type: 'Vedic Chanting',
    url: 'https://bhakti-media-ekq.pages.dev/audio/gayatri_mantra.mp3',
    thumbnailUrl: 'https://bhakti-media-ekq.pages.dev/images/mantras/gayatri.jpg',
    lyrics: [
      'ॐ भूर्भुवः स्वः।',
      'तत्सवितुर्वरेण्यं।',
      'भर्गो देवस्य धीमहि।',
      'धियो यो नः प्रचोदयात्॥',
      '',
      '【भावार्थ】:',
      'उस प्राणस्वरूप, दुःखनाशक, सुखस्वरूप, श्रेष्ठ, तेजस्वी परमात्मा को हम अपनी अन्तरात्मा में धारण करें, वह परमात्मा हमारी बुद्धि को सन्मार्ग में प्रेरित करे।',
    ],
  },
  {
    id: '2',
    title: 'Maha Mrityunjaya',
    type: 'Shiva Mantra',
    url: 'https://bhakti-media-ekq.pages.dev/audio/maha_mrityunjaya.mp3',
    thumbnailUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/shiva.jpg',
    lyrics: [
      'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्।',
      'उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात्॥',
      '',
      '【भावार्थ】:',
      'हम त्रिनेत्रधारी भगवान शिव की आराधना करते हैं, जो सुगंधित और संपूर्ण सृष्टि का पोषण करने वाले हैं। जैसे पका हुआ फल बेल के बंधन से मुक्त हो जाता है, वैसे ही हम मृत्यु व संसार के बंधनों से मुक्त होकर मोक्ष को प्राप्त हों।',
    ],
  },
  {
    id: '3',
    title: 'Hanuman Chalisa',
    type: 'Bhakti Stuti',
    url: 'https://bhakti-media-ekq.pages.dev/audio/hanuman_chalisa.mp3',
    thumbnailUrl: 'https://bhakti-media-ekq.pages.dev/images/deities/hanuman.jpg',
    lyrics: [
      '॥ दोहा ॥',
      'श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि।',
      'बरनऊँ रघुबर बिमल जसु, जो दायकु फल चारि॥',
      'बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार।',
      'बल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार॥',
      '',
      '॥ चौपाई ॥',
      'जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥',
      'रामदूत अतुलित बल धामा। अंजनि-पुत्र पवनसुत नामा॥',
      'महाबीर बिक्रम बजरंगी। कुमति निवार सुमति के संगी॥',
      'कंचन बरन बिराज सुबेसा। कानन कुंडल कुंचित केसा॥',
    ],
  },
];
