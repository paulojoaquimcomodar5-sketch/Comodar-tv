import { Channel } from './types';

export const CHANNELS: Channel[] = [
  {
    id: 'tvm-1',
    name: 'TVM 1',
    category: 'Moçambique',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/tvm1/320/180',
    description: 'Televisão de Moçambique - Canal Nacional. Notícias, cultura e entretenimento para todos os moçambicanos.',
    isLive: true,
    languages: ['Português', 'Chichewa'],
    subtitles: [
      { kind: 'subtitles', src: '#', srcLang: 'pt', label: 'Português' },
      { kind: 'subtitles', src: '#', srcLang: 'ny', label: 'Chichewa' }
    ],
    qualities: ['Auto', '1080p', '720p', '480p'],
    downloadUrl: '#',
    episodes: [
      {
        id: 'tvm-news-1',
        title: 'Jornal da Tarde - Edição Especial',
        description: 'As principais notícias do dia em Moçambique.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/tvmnews/320/180',
        duration: '45:00',
        downloadUrl: '#'
      }
    ]
  },
  {
    id: 'stv',
    name: 'STV',
    category: 'Moçambique',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/stv/320/180',
    description: 'Soico Televisão - A primeira televisão privada de Moçambique. Informação rigorosa e entretenimento de qualidade.',
    isLive: true,
    languages: ['Português', 'Chichewa'],
    qualities: ['Auto', '720p', '480p', '360p'],
    episodes: [
      {
        id: 'stv-noticias',
        title: 'STV Notícias - Noite',
        description: 'O resumo completo do dia.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/stvnews/320/180',
        duration: '1:00:00',
        downloadUrl: '#'
      }
    ]
  },
  {
    id: 'miramar',
    name: 'Miramar',
    category: 'Moçambique',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/miramar/320/180',
    description: 'Rede Miramar - Líder em audiência. Programação variada com foco na realidade moçambicana.',
    isLive: true,
    languages: ['Português', 'Chichewa'],
    qualities: ['Auto', '1080p', '720p', '480p'],
    episodes: [
      {
        id: 'miramar-balanco',
        title: 'Balanço Geral',
        description: 'Informação e prestação de serviço.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/miramarbg/320/180',
        duration: '2:00:00',
        downloadUrl: '#'
      }
    ]
  },
  {
    id: 'ucl-live',
    name: 'Champions League Live',
    category: 'Desporto',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/ucl/320/180',
    description: 'Acompanhe os melhores jogos da UEFA Champions League. O palco das estrelas.',
    isLive: false,
    languages: ['Português', 'Chichewa', 'Inglês', 'Espanhol'],
    subtitles: [
      { kind: 'subtitles', src: '#', srcLang: 'pt', label: 'Português' },
      { kind: 'subtitles', src: '#', srcLang: 'en', label: 'English' }
    ],
    qualities: ['Auto', '1080p', '720p'],
  },
  {
    id: 'laliga-live',
    name: 'La Liga TV',
    category: 'Desporto',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/laliga/320/180',
    description: 'O melhor do futebol espanhol em direto. Real Madrid, FC Barcelona e muito mais.',
    isLive: false,
    languages: ['Português', 'Chichewa', 'Espanhol'],
  },
  {
    id: 'premier-league',
    name: 'Premier League',
    category: 'Desporto',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/pl/320/180',
    description: 'A liga mais competitiva do mundo. Emoção garantida em cada jornada.',
    isLive: true,
    languages: ['Português', 'Chichewa', 'Inglês'],
    subtitles: [
      { kind: 'subtitles', src: '#', srcLang: 'pt', label: 'Português' },
      { kind: 'subtitles', src: '#', srcLang: 'ny', label: 'Chichewa' }
    ],
    downloadUrl: '#',
  },
  {
    id: 'serie-a',
    name: 'Serie A TIM',
    category: 'Desporto',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/seriea/320/180',
    description: 'O clássico futebol italiano. Tática, paixão e grandes golos.',
    isLive: true,
    languages: ['Português', 'Chichewa', 'Inglês', 'Francês'],
  },
  {
    id: 'rtp-africa',
    name: 'RTP África',
    category: 'Notícias',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/rtpafrica/320/180',
    description: 'Notícias e cultura do mundo lusófono. A ponte entre os continentes.',
    isLive: true,
    languages: ['Português', 'Francês', 'Inglês'],
  },
  {
    id: 'cnn-portugal',
    name: 'CNN Portugal',
    category: 'Notícias',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/cnn/320/180',
    description: 'Informação 24 horas por dia. Onde a notícia acontece primeiro.',
    isLive: true,
    languages: ['Português', 'Inglês'],
  },
  {
    id: 'globo-on',
    name: 'Globo ON',
    category: 'Entretenimento',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/globo/320/180',
    description: 'As melhores novelas e séries da Globo. Entretenimento sem limites.',
    isLive: true,
    languages: ['Português', 'Espanhol', 'Francês'],
    episodes: [
      {
        id: 'ep1-globo',
        title: 'O Clone - Episódio 01',
        description: 'O início da saga de Jade e Lucas.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/clone1/160/90',
        duration: '45:00',
        downloadUrl: '#'
      },
      {
        id: 'ep2-globo',
        title: 'O Clone - Episódio 02',
        description: 'Jade descobre segredos de família.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/clone2/160/90',
        duration: '42:30',
        downloadUrl: '#'
      },
      {
        id: 'ep3-globo',
        title: 'Avenida Brasil - Melhores Momentos',
        description: 'Carminha e Nina em confronto direto.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/avbrasil/160/90',
        duration: '15:00',
        downloadUrl: '#'
      }
    ]
  },
  {
    id: 'zap-viva',
    name: 'ZAP Viva',
    category: 'Entretenimento',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail: 'https://picsum.photos/seed/zapviva/320/180',
    description: 'O canal que liga você ao melhor do entretenimento angolano e moçambicano.',
    isLive: true,
    languages: ['Português', 'Chichewa'],
    episodes: [
      {
        id: 'ep1-zap',
        title: 'Noite de Estrelas - Gala',
        description: 'A grande noite do entretenimento.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/zap1/160/90',
        duration: '1:20:00',
        downloadUrl: '#'
      },
      {
        id: 'ep2-zap',
        title: 'Entrevista Exclusiva',
        description: 'Conversa com os maiores artistas do momento.',
        url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnail: 'https://picsum.photos/seed/zap2/160/90',
        duration: '30:00',
        downloadUrl: '#'
      }
    ]
  }
];
