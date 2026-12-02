import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { ref, computed, provide } from 'vue';

import BaseContainer from '../../components/5_containers/BaseContainer/BaseContainer.vue';
import BaseLayout from '../../components/4_layouts/BaseLayout/BaseLayout.vue';
import ChatWrapper from '../../components/4_layouts/ChatWrapper/ChatWrapper.vue';
import Feed from '../../components/3_compounds/Feed/Feed.vue';
import ChatInput from '../../components/3_compounds/ChatInput/ChatInput.vue';
import ChatList from '../../components/3_compounds/ChatList/ChatList.vue';
import ChatListHeader from '../../components/3_compounds/ChatList/ChatListHeader.vue';
import ChatInfo from '../../components/2_elements/ChatInfo/ChatInfo.vue';
import ThemeMode from '../../components/2_elements/ThemeMode/ThemeMode.vue';
import ButtonEmojiPicker from '../../components/2_chatinput_elements/ButtonEmojiPicker/ButtonEmojiPicker.vue';
import FileUploader from '../../components/2_chatinput_elements/FileUploader/FileUploader.vue';
import ButtonTemplateSelector from '../../components/2_chatinput_elements/ButtonTemplateSelector/ButtonTemplateSelector.vue';
import StickerPicker from '../../components/2_chatinput_elements/StickerPicker/StickerPicker.vue';

import { themes } from '../data/themes';
import { templates, groupTemplates } from '../data';
import { transformToFeed } from '../transform/transformToFeed';
import {
  updateLocalReactionsRemove,
  updateLocalReactionsReplace,
} from '@/components/2_feed_elements/MessageReactions/composables/useReactions';
import type { IFeedKeyboard, MessageEditInfo, MessageReactions } from '@/types';
import type { ChottoUploadFileFn } from '@/hooks';

const SERVICE_CHANNEL_ID = 100;
const mobilonAvatar =
  'https://sun9-47.vkuserphoto.ru/s/v1/ig2/fRBFEr_RBpd5HnV-Ucb7jEvUQQchB3AzF6_7u6sH5hBBMBSD0x0ukgdwnB5NzvrEjsfmDnewJnfmtawWLfwyEjCN.jpg?quality=95&as=32x32,48x48,50x50&from=bu&u=B4SZU9w5kc2hsbvS9On2aQLd-7AVyp2AnCiSKHJjjaQ&cs=50x0';
import sticker from '../data/images/sticker.webp';
import audioFile from '../data/audio/file_example_MP3_700KB.mp3';
import {
  approveSticker,
  callSticker,
  dealSticker,
  docsSticker,
  goodDaySticker,
  helpSticker,
  soonSticker,
  thxSticker,
} from '../data/images/stickers';
import {
  fireDevilSticker,
  fireHiSticker,
  fireLolSticker,
  fireScreamingSticker,
  fireSmokeSticker,
  fireThumbsUpSticker,
  fireTypingSticker,
  fireYesSticker,
} from '../data/images/stickers/animated';

// Простые чаты для примера
const simpleChats = [
  {
    chatId: SERVICE_CHANNEL_ID,
    name: 'Mobilon One',
    avatar: mobilonAvatar,
    verified: true,
    countUnread: 3,
    lastMessage: {
      type: 'message.video',
      data: {
        text: 'Вот как легко начать работ...',
      },
    },
    'lastActivity.time': '11:23',
    'lastActivity.timestamp': '1700000100000',
    isFixedBottom: false,
    status: 'transparent',
    typing: false,
    metadata: '',
    dialogsExpanded: false,
    isSelected: true,
  },
  {
    chatId: 1,
    name: "Анна",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round',
    countUnread: 2,
    lastMessage: {
      type: 'message.file',
      data: {
        text: 'Пакет документов',
        filename: 'Расписание.pdf',
        items: [
          { url: 'https://axiomabio.com/pdf/test.pdf', filename: 'Расписание.pdf', size: 262144 },
          { url: 'https://axiomabio.com/pdf/test.pdf', filename: 'Смета.xlsx', size: 10340000 },
          { url: 'https://axiomabio.com/pdf/test.pdf', filename: 'Отчет_за_квартал.pdf', size: 262144 },
        ],
      },
    },
    'lastActivity.time': '5 минут назад',
    'lastActivity.timestamp': '1700000000000',
    isFixedBottom: false,
    status: "#10b981",
    typing: false,
    metadata: '',
    dialogsExpanded: false,
    isSelected: false,
  },
  {
    chatId: 2,
    name: "Иван",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/man?size=64&palette=soft&seed=1&style=round',
    countUnread: 0,
    lastMessage: 'Добрый день, у нас выходной',
    'lastActivity.time': 'час назад',
    'lastActivity.timestamp': '1699996400000',
    isFixedBottom: false,
    status: "#10b981",
    'lastMessage.status': 'read',
    typing: false,
    metadata: '',
    dialogsExpanded: false,
    isSelected: false,
  }
];

// Простые сообщения для примеров
type DemoMessage = {
  chatId: number;
  type: string;
  direction: string;
  header?: string;
  subText?: string;
  avatar?: string;
  messageId: string;
  text?: string;
  timestamp: string;
  status: string;
  url?: string;
  filename?: string;
  imagePreviewUrl?: string;
  items?: Array<{
    url: string;
    imagePreviewUrl?: string;
    filename?: string;
    size?: number | string;
  }>;
  videoPreviewUrl?: string;
  coverUrl?: string;
  alt?: string;
  duration?: string | number;
  reactions?: MessageReactions;
  edited?: MessageEditInfo;
  deleted?: boolean;
  deletion?: {
    deletedBy?: string;
    deletedAt?: string;
  };
  canEdit?: boolean;
  canDelete?: boolean;
  reply?: {
    messageId: string;
    type: string;
    text?: string;
    url?: string;
    filename?: string;
    header?: string;
    callDuration?: string;
    isMissedCall?: boolean;
  };
  size?: number | string;
};

const simpleMessages: DemoMessage[] = [
  // Сервисный канал Mobilon One
  {
    chatId: SERVICE_CHANNEL_ID,
    type: 'message.text',
    direction: 'incoming',
    header: 'Mobilon One',
    subText: 'Mobilon One',
    messageId: 'sc-1',
    text:
      'Добрый день! 👋\n\n' +
      'Меня зовут Маша — я ваш персональный наставник в Mobilon One. ' +
      'Рада, что вы с нами — и желаю вам успехов в каждом клиентском диалоге!',
    timestamp: '1762163900',
    status: 'read',
  },
  {
    chatId: SERVICE_CHANNEL_ID,
    type: 'message.text',
    direction: 'incoming',
    header: 'Mobilon One',
    subText: 'Mobilon One',
    messageId: 'sc-2',
    text:
      'Здесь я буду делиться с вами:\n\n' +
      '— Практичными инструкциями,\n' +
      '— Новыми функциями,\n' +
      '— Кейсами, как другие клиенты решают задачи,\n' +
      '— И полезными лайфхаками — без воды и теории.\n\n' +
      'Следи за сообщениями — всё это сделает твою работу легче. 📌',
    timestamp: '1762163950',
    status: 'read',
  },
  {
    chatId: SERVICE_CHANNEL_ID,
    type: 'message.video',
    direction: 'incoming',
    header: 'Mobilon One',
    subText: 'Mobilon One',
    messageId: 'sc-3',
    text: 'Вот как легко начать работать в Mobilon One — всего 1 минута',
    url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    coverUrl:
      'https://sun9-62.vkuserphoto.ru/s/v1/ig2/rcM0EnOEAQjEw_kwEU8lUuqJf-AwkguYVIkHVe6UfPRkAHcg_Q0fuvJtG4Xka_ZPGuxBM2xD1lRWwl4hO97NPdBE.jpg?quality=95&as=32x18,48x27,72x40,108x61,160x90,240x135,360x202,480x270,540x304,640x360,720x405,960x540&from=bu&u=XZBdOEdWipH4C2dWS9B_CqtJz5WA8xH6pBeOxYTUXlc&cs=960x0',
    alt: 'Mobilon One intro',
    timestamp: '1762164000',
    status: 'read',
  },
  // Сообщения для чата 1 (Анна)
  {
    chatId: 1,
    type: "message.text",
    direction: 'incoming',
    header: "Анна",
    subText: "Анна",
    messageId: '1',
    text: "Привет! Как дела?",
    timestamp: '1761991199',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.audio",
    direction: 'outgoing',
    header: "Иван",
    subText: "Иван",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/man?size=64&palette=soft&seed=1&style=round',
    messageId: '2',
    url: audioFile,
    duration: 42,
    timestamp: '1762077999',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.text",
    direction: 'incoming',
    header: "Анна",
    subText: "Анна",
    messageId: '3',
    text: "Отлично! Рада слышать 😊",
    timestamp: '1762163999',
    status: 'read',
    reactions: {
      items: [
        { key: '🔥', userId: 'usr_me', name: 'Анна', date: 1757151901 }
      ]
    }
  },
  {
    chatId: 1,
    type: "message.text",
    direction: 'outgoing',
    header: "Иван",
    subText: "Иван",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/man?size=64&palette=soft&seed=1&style=round',
    messageId: '1-reply',
    text: "Отлично, спасибо!",
    timestamp: '1762164005',
    status: 'read',
    reply: {
      messageId: '1',
      type: 'message.text',
      text: 'Привет! Как дела?',
      header: 'Анна',
    },
  },
  {
    chatId: 1,
    type: "message.text",
    direction: 'outgoing',
    header: "Иван",
    subText: "Иван",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/man?size=64&palette=soft&seed=1&style=round',
    messageId: 'long-quote',
    text: 'Уважаемые Алексей и Марина, благодарим вас за оперативную подготовку обновлённой версии макетов (v.2.1). Мы провели внутренний ревью с маркетингом, продуктом и юзабилити-командой — в целом прогресс заметен, и многие замечания из предыдущей итерации учтены. Однако остаются важные моменты, которые необходимо доработать до финального согласования. Прошу вас внимательно ознакомиться с перечнем правок ниже. Для удобства я разделила их по разделам и приоритетам. Также прикрепляю PDF с аннотациями — там вы найдёте визуальные пояснения к каждому пункту.',
    timestamp: '1762164008',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.text",
    direction: 'incoming',
    header: "Анна",
    subText: "Анна",
    messageId: '1-reply-long',
    text: "Ок",
    timestamp: '1762164010',
    status: 'read',
    reply: {
      messageId: 'long-quote',
      type: 'message.text',
      text: 'Уважаемые Алексей и Марина, благодарим вас за оперативную подготовку обновлённой версии макетов (v.2.1). Мы провели внутренний ревью с маркетингом, продуктом и юзабилити-командой — в целом прогресс заметен, и многие замечания из предыдущей итерации учтены. Однако остаются важные моменты, которые необходимо доработать до финального согласования. Прошу вас внимательно ознакомиться с перечнем правок ниже. Для удобства я разделила их по разделам и приоритетам. Также прикрепляю PDF с аннотациями — там вы найдёте визуальные пояснения к каждому пункту.',
      header: 'Иван',
    },
  },
  {
    chatId: 1,
    type: "message.file",
    direction: 'incoming',
    header: "Анна",
    subText: "Анна",
    messageId: '7',
    url: "https://axiomabio.com/pdf/test.pdf",
    filename: "Расписание.pdf",
    timestamp: '1762164200',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.sticker",
    direction: 'outgoing',
    header: "Иван",
    subText: "Иван",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/man?size=64&palette=soft&seed=1&style=round',
    messageId: '9',
    url: sticker,
    alt: "Animated sticker",
    timestamp: '1762164100',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.image",
    direction: 'incoming',
    text: "Как тебе аватар?",
    header: "Анна",
    subText: "Анна",
    messageId: '10',
    url: "https://polka.cs.mobilon.ru/avatars/vector/man?size=256&palette=soft&seed=1&style=round",
    imagePreviewUrl: "https://polka.cs.mobilon.ru/avatars/vector/man?size=128&palette=soft&seed=1&style=round",
    alt: "Avatar",
    timestamp: '1762164300',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.video",
    direction: 'incoming',
    text: "Видео с обложкой",
    header: "Анна",
    subText: "Анна",
    messageId: '10-video',
    url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    coverUrl: "https://sun9-62.vkuserphoto.ru/s/v1/ig2/rcM0EnOEAQjEw_kwEU8lUuqJf-AwkguYVIkHVe6UfPRkAHcg_Q0fuvJtG4Xka_ZPGuxBM2xD1lRWwl4hO97NPdBE.jpg?quality=95&as=32x18,48x27,72x40,108x61,160x90,240x135,360x202,480x270,540x304,640x360,720x405,960x540&from=bu&u=XZBdOEdWipH4C2dWS9B_CqtJz5WA8xH6pBeOxYTUXlc&cs=960x0",
    alt: "Flower",
    timestamp: '1762164350',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.text",
    direction: 'outgoing',
    header: "Иван",
    subText: "Иван",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/man?size=64&palette=soft&seed=1&style=round',
    messageId: '11-edited',
    text: "Добрый день, у нас выходной",
    timestamp: '1762164400',
    status: 'read',
    edited: {
      originalText: 'Добрый день',
      history: [
        {
          text: 'Добрый день. Нет у нас выходной',
          editedBy: 'Иван',
          editedAt: '18.07.26 в 09:15',
        },
        {
          text: 'Добрый день. Нет, у нас выходной',
          editedBy: 'Иван',
          editedAt: '19.07.26 в 14:30',
        },
        {
          text: 'Добрый день. Нет, у нас выходной',
          editedBy: 'Иван',
          editedAt: '20.07.26 в 11:08',
        },
      ],
    },
  },
  {
    chatId: 1,
    type: "message.image",
    direction: 'incoming',
    text: "Несколько фото с поездки",
    header: "Анна",
    subText: "Анна",
    messageId: '10-album',
    items: [
      { url: "https://sun9-41.vkuserphoto.ru/s/v1/ig2/jsck1YLg_Zspo9WsjO0KAAL8K02jEWiLEZIZvey482s5hriW4itNwBe4lDVOZJ9o5xaESB43IllTmHYoe-QMg1f3.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=1200x0", imagePreviewUrl: "https://sun9-41.vkuserphoto.ru/s/v1/ig2/jsck1YLg_Zspo9WsjO0KAAL8K02jEWiLEZIZvey482s5hriW4itNwBe4lDVOZJ9o5xaESB43IllTmHYoe-QMg1f3.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=360x0", filename: "горы.jpg" },
      { url: "https://sun9-71.vkuserphoto.ru/s/v1/ig2/n8dIFjiMZ5sSEu9ol7_bFmbPWYW8rkqDiREFnqq8ZDzGfcso2Rw3gWHkRQWxKO0uCDwXy5FT_AKcDoZ9nEWEFHVy.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=1200x0", imagePreviewUrl: "https://sun9-71.vkuserphoto.ru/s/v1/ig2/n8dIFjiMZ5sSEu9ol7_bFmbPWYW8rkqDiREFnqq8ZDzGfcso2Rw3gWHkRQWxKO0uCDwXy5FT_AKcDoZ9nEWEFHVy.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=360x0", filename: "вода.jpg" },
      { url: "https://sun9-15.userapi.com/s/v1/ig2/5ifa4RILacLTvbXHM0E0gmPbfhYCjoFo1s4J7IhNXL55aetwIIzUga_VLT9IX1yNswsXnPZ-6x3kHRRnYIIo98xE.jpg?quality=95&as=32x48,48x72,72x108,108x162,160x240,240x360,360x540,480x720,540x810,640x960,720x1080,740x1110&from=bu&cs=740x0", imagePreviewUrl: "https://sun9-15.userapi.com/s/v1/ig2/5ifa4RILacLTvbXHM0E0gmPbfhYCjoFo1s4J7IhNXL55aetwIIzUga_VLT9IX1yNswsXnPZ-6x3kHRRnYIIo98xE.jpg?quality=95&as=32x48,48x72,72x108,108x162,160x240,240x360,360x540,480x720,540x810,640x960,720x1080,740x1110&from=bu&cs=360x0", filename: "ещё_горы.jpg" },
      { url: "https://sun9-22.vkuserphoto.ru/s/v1/ig2/CyJ8NdlG0tOKf0RU4SECj4c8dcqUfXpvzxVw-5y0ljBi0NKEyGuZP_LLfmMLx15KaKa6-9x70obJxetDUs7HwMLB.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=1200x0", imagePreviewUrl: "https://sun9-22.vkuserphoto.ru/s/v1/ig2/CyJ8NdlG0tOKf0RU4SECj4c8dcqUfXpvzxVw-5y0ljBi0NKEyGuZP_LLfmMLx15KaKa6-9x70obJxetDUs7HwMLB.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=360x0", filename: "блики.jpg" },
      { url: "https://sun9-23.vkuserphoto.ru/s/v1/ig2/lT5if6oqjRJ9hBZdbm9AzI8bdvVtsz1jECn4T_9eK4-t0ZcrpJAZi4ay0PvQ2XW4IhnFsfYs2GtuXfSlmXtGYwt6.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=1200x0", imagePreviewUrl: "https://sun9-23.vkuserphoto.ru/s/v1/ig2/lT5if6oqjRJ9hBZdbm9AzI8bdvVtsz1jECn4T_9eK4-t0ZcrpJAZi4ay0PvQ2XW4IhnFsfYs2GtuXfSlmXtGYwt6.jpg?quality=95&as=32x21,48x32,72x48,108x72,160x107,240x160,360x240,480x320,540x360,640x427,720x480,1080x720,1200x800&from=bu&cs=360x0", filename: "машина.jpg" },
    ],
    timestamp: '1762164450',
    status: 'read',
  },
  {
    chatId: 1,
    type: "message.file",
    direction: 'incoming',
    header: "Анна",
    subText: "Анна",
    messageId: '7-files',
    text: "Пакет документов",
    url: "https://axiomabio.com/pdf/test.pdf",
    filename: "Расписание.pdf",
    items: [
      { url: "https://axiomabio.com/pdf/test.pdf", filename: "Расписание.pdf", size: 262144 },
      { url: "https://axiomabio.com/pdf/test.pdf", filename: "Смета.xlsx", size: 10340000 },
      { url: "https://axiomabio.com/pdf/test.pdf", filename: "Отчет_за_квартал.pdf", size: 262144 },
    ],
    timestamp: '1762164460',
    status: 'read',
  },
  // Сообщения для чата 2 (Иван)
  {
    chatId: 2,
    type: "message.text",
    direction: 'outgoing',
    header: "Анна",
    subText: "Анна",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round',
    messageId: '4',
    text: "Привет! Как дела?",
    timestamp: '1761991199',
    status: 'read',
  },
  {
    chatId: 2,
    type: "message.audio",
    direction: 'incoming',
    header: "Иван",
    subText: "Иван",
    messageId: '5',
    url: audioFile,
    duration: 42,
    timestamp: '1762077599',
    status: 'read',
  },
  {
    chatId: 2,
    type: "message.text",
    direction: 'outgoing',
    header: "Анна",
    subText: "Анна",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round',
    messageId: '6',
    text: "Отлично! Рада слышать 😊",
    timestamp: '1762163999',
    status: 'read',
    reactions: {
      items: [
        { key: '🔥', userId: 'usr_other_0', name: 'Анна', date: 1757151901 }
      ]
    }
  },
  {
    chatId: 2,
    type: "message.text",
    direction: 'outgoing',
    header: "Анна",
    subText: "Анна",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round',
    messageId: '6-expired',
    text: "Старое сообщение — редактировать и удалить уже нельзя",
    timestamp: '1762164000',
    status: 'read',
    canEdit: false,
    canDelete: false,
  },
  {
    chatId: 2,
    type: "message.text",
    direction: 'incoming',
    header: "Иван",
    subText: "Иван",
    messageId: '4-reply',
    text: "Нормально, работаю",
    timestamp: '1762164005',
    status: 'read',
    reply: {
      messageId: '4',
      type: 'message.text',
      text: 'Привет! Как дела?',
      header: 'Анна',
    },
  },
  {
    chatId: 2,
    type: "message.sticker",
    direction: 'incoming',
    header: "Иван",
    subText: "Иван",
    messageId: '9',
    url: sticker,
    alt: "Animated sticker",
    timestamp: '1762164100',
    status: 'read',
  },
  {
    chatId: 2,
    type: "message.file",
    direction: 'outgoing',
    header: "Анна",
    subText: "Анна",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round',
    messageId: '8',
    url: "https://axiomabio.com/pdf/test.pdf",
    filename: "Расписание.pdf",
    size: 44576,
    timestamp: '1762164200',
    status: 'read',
  },
  {
    chatId: 2,
    type: "message.image",
    direction: 'outgoing',
    text: "Как тебе аватар?",
    header: "Анна",
    subText: "Анна",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round',
    messageId: '10',
    url: "https://polka.cs.mobilon.ru/avatars/vector/man?size=256&palette=soft&seed=1&style=round",
    imagePreviewUrl: "https://polka.cs.mobilon.ru/avatars/vector/man?size=128&palette=soft&seed=1&style=round",
    alt: "Avatar",
    timestamp: '1762164300',
    status: 'read',
  },
  {
    chatId: 2,
    type: "message.video",
    direction: 'outgoing',
    text: "Видео с обложкой",
    header: "Анна",
    subText: "Анна",
    avatar: 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round',
    messageId: '10-video',
    url: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    coverUrl: "https://sun9-62.vkuserphoto.ru/s/v1/ig2/rcM0EnOEAQjEw_kwEU8lUuqJf-AwkguYVIkHVe6UfPRkAHcg_Q0fuvJtG4Xka_ZPGuxBM2xD1lRWwl4hO97NPdBE.jpg?quality=95&as=32x18,48x27,72x40,108x61,160x90,240x135,360x202,480x270,540x304,640x360,720x405,960x540&from=bu&u=XZBdOEdWipH4C2dWS9B_CqtJz5WA8xH6pBeOxYTUXlc&cs=960x0",
    alt: "Flower",
    timestamp: '1762164350',
    status: 'read',
  },
  {
    chatId: 2,
    type: "message.text",
    direction: 'incoming',
    header: "Иван",
    subText: "Иван",
    messageId: '12-edited',
    text: "Добрый день, у нас выходной",
    timestamp: '1762164400',
    status: 'read',
    edited: {
      originalText: 'Добрый день',
      history: [
        {
          text: 'Добрый день. Нет у нас выходной',
          editedBy: 'Иван',
          editedAt: '18.07.26 в 10:20',
        },
        {
          text: 'Добрый день. Нет, у нас выходной',
          editedBy: 'Иван',
          editedAt: '19.07.26 в 16:45',
        },
        {
          text: 'Добрый день. Нет, у нас выходной',
          editedBy: 'Иван',
          editedAt: '20.07.26 в 11:08',
        },
      ],
    },
  },
];

const meta: Meta = {
  title: 'Examples/Basic Chat Example',
  decorators: [() => ({template: '<div data-theme="light"><story /></div>'})]
};

export default meta;
type Story = StoryObj<typeof meta>;

export const BasicExample: Story = {
  render: () => ({
    components: { 
      BaseContainer, 
      BaseLayout, 
      ChatWrapper, 
      Feed, 
      ChatInput, 
      ChatList,
      ChatListHeader,
      ChatInfo,
      ThemeMode,
      ButtonEmojiPicker,
      FileUploader,
      ButtonTemplateSelector,
      StickerPicker
    },
    setup() {
      const chatsRef = ref(simpleChats.map((chat) => ({ ...chat })));
      const selectedChatRef = ref(
        chatsRef.value.find((c) => c.chatId === SERVICE_CHANNEL_ID) ?? chatsRef.value[0],
      );
      const currentUserId = 'usr_me';
      const currentUserName = 'Виктория';
      provide('selectedChat', selectedChatRef);

      const isServiceChannel = computed(
        () => selectedChatRef.value?.chatId === SERVICE_CHANNEL_ID,
      );
      const scrollToMessageId = ref<string | null>(null);
      const scrollToBottom = ref(false);
      let scrollToTimer: ReturnType<typeof setTimeout> | null = null;
      let scrollToBottomTimer: ReturnType<typeof setTimeout> | null = null;

      const triggerScrollToBottom = () => {
        scrollToBottom.value = true;
        if (scrollToBottomTimer) {
          clearTimeout(scrollToBottomTimer);
        }
        scrollToBottomTimer = setTimeout(() => {
          scrollToBottom.value = false;
        }, 50);
      };
      
      // Делаем сообщения реактивными
      const messagesRef = ref<DemoMessage[]>([...simpleMessages]);

      const pad = (n: number) => String(n).padStart(2, '0');

      const formatClockTime = (timestampSeconds: number) => {
        const date = new Date(timestampSeconds * 1000);
        return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
      };

      const formatEditAt = (date = new Date()) => {
        const yy = String(date.getFullYear()).slice(-2);
        return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${yy} в ${pad(date.getHours())}:${pad(date.getMinutes())}`;
      };
      
      // Вычисляем сообщения для выбранного чата
      const feedMessagesRef = computed(() => {
        if (!selectedChatRef.value) {
          return [];
        }
        const chatId = selectedChatRef.value.chatId;
        const chatMessages = messagesRef.value
          .filter(msg => msg.chatId === chatId && msg.direction && msg.timestamp)
          .map(msg => ({
            ...msg,
            direction: msg.direction!,
            timestamp: typeof msg.timestamp === 'string' ? parseInt(msg.timestamp, 10) : (msg.timestamp as number)
          }));
        return transformToFeed(chatMessages).map((item) => {
          const feedItem = item as { timestamp?: number };
          if (feedItem.timestamp == null) return item;
          return { ...feedItem, time: formatClockTime(feedItem.timestamp) };
        });
      });

      const markServiceChannelRead = () => {
        const chat = chatsRef.value.find((c) => c.chatId === SERVICE_CHANNEL_ID);
        if (chat) {
          chat.countUnread = 0;
        }
      };

      const feedKeyboards = computed<IFeedKeyboard[]>(() => {
        if (!isServiceChannel.value) return [];
        return [
          {
            key: 'read',
            text: 'Прочитано',
            order: 1,
            action: markServiceChannelRead,
          },
        ];
      });

      const handleSend = (message: { 
        text?: string; 
        type?: string; 
        url?: string; 
        filename?: string; 
        size?: number | string;
        alt?: string;
        reply?: {
          messageId: string;
          type: string;
          text?: string;
          url?: string;
          filename?: string;
          header?: string;
          callDuration?: string;
          isMissedCall?: boolean;
        };
        edit?: {
          messageId: string;
          type: string;
          text?: string;
        };
      }) => {
        if (!selectedChatRef.value || isServiceChannel.value) return;
        
        const now = Date.now();
        const nowInSeconds = Math.floor(now / 1000);
        const nowString = String(nowInSeconds);
        const currentChatId = selectedChatRef.value.chatId;
        
        // Определяем, от кого отправляется сообщение
        // Если выбран чат с Анной (1), то сообщение от Ивана (2)
        // Если выбран чат с Иваном (2), то сообщение от Анны (1)
        const senderChatId = currentChatId === 1 ? 2 : 1;
        const editorName = currentChatId === 1 ? 'Иван' : 'Анна';
        
        // Определяем тип сообщения и текст для отображения
        const messageType = message.type || "message.text";
        const displayText = message.text || (messageType.includes('sticker') ? 'Стикер' : messageType.includes('file') ? message.filename || 'Файл' : '');

        // Редактирование: обновляем существующее сообщение и ставим метку «изменено»
        if (message.edit?.messageId) {
          const idx = messagesRef.value.findIndex(
            (m) => m.messageId === message.edit!.messageId && m.chatId === currentChatId
          );
          if (idx !== -1) {
            const existing = messagesRef.value[idx];
            const editedText = message.text || '';

            if (editedText.trim() === (existing.text ?? '').trim()) {
              return;
            }

            const originalText =
              existing.edited?.originalText ||
              message.edit.text ||
              existing.text ||
              '';
            const prevHistory = existing.edited?.history?.length
              ? [...existing.edited.history]
              : existing.edited?.editedBy || existing.edited?.editedAt
                ? [{
                    text: existing.text,
                    editedBy: existing.edited.editedBy,
                    editedAt: existing.edited.editedAt,
                  }]
                : [];
            const editedAt = formatEditAt();
            const editedBy = existing.header || editorName;

            messagesRef.value[idx] = {
              ...existing,
              text: editedText,
              edited: {
                originalText,
                history: [
                  ...prevHistory,
                  { text: editedText, editedBy, editedAt },
                ],
                editedBy,
                editedAt,
              },
            };

            const currentChat = chatsRef.value.find(c => c.chatId === currentChatId);
            if (currentChat) {
              currentChat.lastMessage = displayText;
              currentChat['lastActivity.time'] = formatClockTime(nowInSeconds);
              currentChat['lastActivity.timestamp'] = nowString;
            }
          }
          return;
        }
        
        // Создаем сообщение для текущего чата (исходящее - справа)
        const outgoingMessage: {
          chatId: number;
          type: string;
          direction: 'outgoing';
          header: string;
          subText: string;
          avatar?: string;
          messageId: string;
          text: string;
          timestamp: string;
          status: 'sent';
          url?: string;
          filename?: string;
          alt?: string;
          size?: number | string;
          reply?: typeof message.reply;
        } = {
          chatId: currentChatId,
          type: messageType,
          direction: 'outgoing',
          header: editorName,
          subText: editorName,
          messageId: `${now}-outgoing`,
          text: message.text || '',
          timestamp: nowString,
          status: 'sent',
        };

        if (currentChatId === 1) {
          outgoingMessage.avatar = 'https://polka.cs.mobilon.ru/avatars/vector/man?size=64&palette=soft&seed=1&style=round';
        } else if (currentChatId === 2) {
          outgoingMessage.avatar = 'https://polka.cs.mobilon.ru/avatars/vector/female?size=64&palette=soft&seed=Ann&style=round';
        }
        
        // Добавляем поля для файлов и стикеров
        if (message.url) {
          outgoingMessage.url = message.url;
        }
        if (message.filename) {
          outgoingMessage.filename = message.filename;
        }
        if (message.alt) {
          outgoingMessage.alt = message.alt;
        }
        if (message.size) {
          outgoingMessage.size = message.size;
        }
        if (message.reply) {
          outgoingMessage.reply = message.reply;
        }
        
        // Создаем сообщение для другого чата (входящее - слева)
        const incomingMessage: {
          chatId: number;
          type: string;
          direction: 'incoming';
          header: string;
          subText: string;
          messageId: string;
          text: string;
          timestamp: string;
          status: 'read';
          url?: string;
          filename?: string;
          alt?: string;
          size?: number | string;
          reply?: typeof message.reply;
        } = {
          chatId: senderChatId,
          type: messageType,
          direction: 'incoming',
          header: editorName,
          subText: editorName,
          messageId: `${now}-incoming`,
          text: message.text || '',
          timestamp: nowString,
          status: 'read',
        };
        
        // Добавляем поля для файлов и стикеров
        if (message.url) {
          incomingMessage.url = message.url;
        }
        if (message.filename) {
          incomingMessage.filename = message.filename;
        }
        if (message.alt) {
          incomingMessage.alt = message.alt;
        }
        if (message.size) {
          incomingMessage.size = message.size;
        }
        if (message.reply) {
          incomingMessage.reply = message.reply;
        }
        
        // Добавляем оба сообщения в массив
        messagesRef.value.push(outgoingMessage);
        messagesRef.value.push(incomingMessage);
        triggerScrollToBottom();
        
        // Обновляем информацию о последнем сообщении в обоих чатах
        const currentChat = chatsRef.value.find(c => c.chatId === currentChatId);
        const otherChat = chatsRef.value.find(c => c.chatId === senderChatId);
        
        if (currentChat) {
          currentChat.lastMessage = displayText;
          currentChat['lastActivity.time'] = formatClockTime(nowInSeconds);
          currentChat['lastActivity.timestamp'] = nowString;
        }
        
        if (otherChat) {
          otherChat.lastMessage = displayText;
          otherChat['lastActivity.time'] = formatClockTime(nowInSeconds);
          otherChat['lastActivity.timestamp'] = nowString;
          otherChat.countUnread = (otherChat.countUnread || 0) + 1;
        }
      };
      
      const resolveEditLastSentMessage = () => {
        if (!selectedChatRef.value) return null
        const chatId = selectedChatRef.value.chatId

        for (let i = messagesRef.value.length - 1; i >= 0; i--) {
          const message = messagesRef.value[i]
          if (message.chatId !== chatId) continue
          if (message.direction !== 'outgoing') continue
          if (message.type !== 'message.text') continue
          if (message.deleted) continue
          return message
        }

        return null
      }

      const handleSelectChat = (args: { chat: typeof simpleChats[0]; dialog?: unknown }) => {
        // Находим чат в реактивном массиве
        const chat = chatsRef.value.find(c => c.chatId === args.chat.chatId);
        if (!chat) return;

        const isSameChat = selectedChatRef.value?.chatId === chat.chatId;
        if (!isSameChat) {
          triggerScrollToBottom();
        }
        selectedChatRef.value = chat;
        // Для сервисного канала unread сбрасывается кнопкой «Прочитано»
        if (chat.chatId !== SERVICE_CHANNEL_ID && chat.countUnread > 0) {
          chat.countUnread = 0;
        }
      };
      
      const handleChatAction = (data: unknown) => {
        console.log('Chat action:', data);
      };
      
      const applyReactionToSource = (
        messageId: string,
        type: 'reaction.add' | 'reaction.remove' | 'reaction.toggle',
        key: string,
      ) => {
        const chatId = selectedChatRef.value?.chatId;
        if (chatId == null) return;

        const idx = messagesRef.value.findIndex(
          (m) => m.messageId === messageId && m.chatId === chatId,
        );
        if (idx === -1) return;

        const existing = messagesRef.value[idx];
        const local: { value: MessageReactions | undefined } = {
          value: existing.reactions
            ? {
                ...existing.reactions,
                items: existing.reactions.items.map((item) => ({ ...item })),
              }
            : undefined,
        };

        if (type === 'reaction.remove') {
          updateLocalReactionsRemove(local, key, currentUserId);
        } else if (type === 'reaction.toggle') {
          const hasMine = local.value?.items.some(
            (item) => item.key === key && String(item.userId) === currentUserId,
          );
          if (hasMine) {
            updateLocalReactionsRemove(local, key, currentUserId);
          } else {
            updateLocalReactionsReplace(local, key, currentUserId, currentUserName);
          }
        } else {
          updateLocalReactionsReplace(local, key, currentUserId, currentUserName);
        }

        messagesRef.value[idx] = {
          ...existing,
          reactions: local.value,
        };
      };

      const handleMessageAction = (data: unknown) => {
        console.log('Message action:', data);
        const payload = data as {
          action?: string;
          type?: string;
          messageId?: string;
          key?: string;
        };

        if (
          payload.messageId &&
          payload.key &&
          (payload.type === 'reaction.add' ||
            payload.type === 'reaction.remove' ||
            payload.type === 'reaction.toggle')
        ) {
          applyReactionToSource(payload.messageId, payload.type, payload.key);
          return;
        }

        if (payload.action === 'delete' && payload.messageId) {
          const idx = messagesRef.value.findIndex((m) => m.messageId === payload.messageId);
          if (idx === -1) return;
          const now = new Date();
          const deletedAt = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getFullYear()).slice(-2)} в ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          messagesRef.value[idx] = {
            ...messagesRef.value[idx],
            deleted: true,
            deletion: {
              deletedBy: 'Иванов Иван',
              deletedAt,
            },
          };
          return;
        }

        // Симуляция запроса истории правки с бэка при наведении на «изменено»
        if (
          (payload.action === 'fetchEditInfo' || payload.type === 'editInfo') &&
          payload.messageId
        ) {
          const idx = messagesRef.value.findIndex((m) => m.messageId === payload.messageId);
          if (idx === -1) return;
          const existing = messagesRef.value[idx];
          if (!existing.edited) return;

          const fullHistoryByMessageId: Record<string, DemoMessage['edited']> = {
            '11-edited': {
              originalText: 'Добрый день (оригинальный текст)',
              history: [
                {
                  text: 'Добрый день. Нет у нас выходной',
                  editedBy: 'Иван',
                  editedAt: '18.07.26 в 09:15',
                },
                {
                  text: 'Добрый день. Нет, у нас выходной',
                  editedBy: 'Иван',
                  editedAt: '19.07.26 в 14:30',
                },
                {
                  text: 'Добрый день. Нет, у нас выходной!!!',
                  editedBy: 'Иван',
                  editedAt: '20.07.26 в 11:08',
                },
              ],
            },
            '12-edited': {
              originalText: 'Добрый день',
              history: [
                {
                  text: 'Добрый день. Нет у нас выходной',
                  editedBy: 'Иван',
                  editedAt: '18.07.26 в 09:15',
                },
                {
                  text: 'Добрый день. Нет, у нас выходной',
                  editedBy: 'Иван',
                  editedAt: '19.07.26 в 14:30',
                },
                {
                  text: 'Добрый день. Нет, у нас выходной!!!',
                  editedBy: 'Иван',
                  editedAt: '20.07.26 в 11:08',
                },
              ],
            },
          };

          const fetchedEdit = fullHistoryByMessageId[payload.messageId] ?? {
            ...existing.edited,
            history: existing.edited.history?.length
              ? existing.edited.history
              : [{
                  text: existing.text,
                  editedBy: existing.edited.editedBy,
                  editedAt: existing.edited.editedAt,
                }],
          };

          messagesRef.value[idx] = {
            ...existing,
            edited: fetchedEdit,
          };
        }
      };
      
      const handleLoadMore = () => {
        console.log('Load more messages');
      };

      const handleClickRepliedMessage = (messageId: string) => {
        const exists = messagesRef.value.some(
          (message) => message.chatId === selectedChatRef.value?.chatId && message.messageId === messageId
        );
        if (!exists) return;

        scrollToMessageId.value = `msg-${messageId}`;
        if (scrollToTimer) {
          clearTimeout(scrollToTimer);
        }
        scrollToTimer = setTimeout(() => {
          scrollToMessageId.value = null;
        }, 150);
      };
      
      const handleThemeChange = (themeCode: string) => {
        window.dispatchEvent(new CustomEvent('storybook-theme-change', { detail: themeCode }));
        const containers = document.querySelectorAll('[id^="vue-id"]');
        containers.forEach((container) => {
          (container as HTMLElement).dataset.theme = themeCode;
        });
      };
      
      // Массив стикеров для StickerPicker (с вкладками: статические и анимированные)
      const stickers = [
        [
          { url: approveSticker, alt: '✔' },
          { url: callSticker, alt: '📱' },
          { url: dealSticker, alt: '👍' },
          { url: docsSticker, alt: '📄' },
          { url: goodDaySticker, alt: '🙋‍♀️' },
          { url: helpSticker, alt: '🆘' },
          { url: soonSticker, alt: '🔜' },
          { url: thxSticker, alt: '🙏' },
        ],
        [
          { url: fireDevilSticker, alt: '😈' },
          { url: fireHiSticker, alt: '👋' },
          { url: fireLolSticker, alt: '😂' },
          { url: fireScreamingSticker, alt: '😱' },
          { url: fireSmokeSticker, alt: '💨' },
          { url: fireThumbsUpSticker, alt: '👍' },
          { url: fireTypingSticker, alt: '⌨️' },
          { url: fireYesSticker, alt: '✅' },
        ],
      ];
      
      const uploadFile: ChottoUploadFileFn = async (file) => {
        const filename = file instanceof File ? file.name : 'blob';
        return {
          url: URL.createObjectURL(file),
          filename,
        };
      };

      return { 
        messages: feedMessagesRef, 
        chats: chatsRef,
        selectedChat: selectedChatRef,
        isServiceChannel,
        feedKeyboards,
        handleSend,
        resolveEditLastSentMessage,
        handleSelectChat,
        handleChatAction,
        handleMessageAction,
        handleLoadMore,
        handleClickRepliedMessage,
        currentUserId,
        currentUserName,
        scrollToMessageId,
        scrollToBottom,
        themes,
        handleThemeChange,
        templates,
        groupTemplates,
        stickers,
        uploadFile,
      };
    },
    template: `
      <BaseContainer max-height="660px" width="100%" style="overflow-y: hidden" >
        <BaseLayout style="height: 600px; min-height: 0;">
          <template #first-col>
            <ChatList 
              :chats="chats"
              filter-enabled
              @select="handleSelectChat"
              @action="handleChatAction"
            >
              <template #header>
                <ChatListHeader title="Чаты" />
              </template>
            </ChatList>
            <ThemeMode 
              :themes="themes" 
              :show="true" 
              @selected-theme="handleThemeChange" 
            />
          </template>
          
          <template #second-col>
            <div style="height: 100%; min-height: 0; display: flex; flex-direction: column; overflow: hidden;">
              <ChatWrapper :is-selected-chat="!!selectedChat" style="height: 100%; min-height: 0; display: flex; flex-direction: column; overflow: hidden;">
                <ChatInfo :chat="selectedChat" />
                <div style="flex: 1 1 0; min-height: 0; overflow: hidden;">
                  <Feed 
                    :key="selectedChat.chatId"
                    style="height: 100%; --chotto-feed-padding: 10px 5px; --chotto-textmessage-content-max-width: 500px; --chotto-feed-scroll-behavior: auto;"
                    :objects="messages"
                    :feed-keyboards="feedKeyboards"
                    :feed-keyboard-align="isServiceChannel ? 'left' : 'right'"
                    :scroll-to="scrollToMessageId"
                    :scroll-to-bottom="scrollToBottom"
                    :current-user-id="currentUserId"
                    :reaction-user-names="{ usr_me: currentUserName, usr_other_0: 'Василий Васильев' }"
                    :enable-double-click-reply="!isServiceChannel" 
                    @message-action="handleMessageAction"
                    @click-replied-message="handleClickRepliedMessage"
                    @load-more="handleLoadMore"
                  />
                </div>
                <ChatInput
                  v-if="isServiceChannel"
                  state="disabled"
                  disabled-placeholder="В этом канале мы рассказываем о новинках Mobilon One"
                />
                <ChatInput
                  v-else
                  :max-length="500"
                  :resolve-edit-last-sent-message="resolveEditLastSentMessage"
                  @send="handleSend"
                >
                  <template #inline-buttons>
                    <FileUploader :state="'active'" :uploader="uploadFile" />
                    <ButtonTemplateSelector :mode="'click'" :state="'active'" :templates="templates" :group-templates="groupTemplates" />
                    <ButtonEmojiPicker :mode="'click'" :state="'active'" :native="false" />
                    <StickerPicker :mode="'click'" :state="'active'" :stickers="stickers" />          
                  </template>
                </ChatInput>
              </ChatWrapper>
            </div>
          </template>
        </BaseLayout>
      </BaseContainer>
    `,
  }),
};

