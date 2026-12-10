/**
 * CSS переменные для компонента ChatInfo
 */
export interface ChatInfoThemeCSSVariables {
  // Container
  /** Позиционирование контейнера информации о чате */
  '--chotto-chatinfo-container-position': string;
  /** Порядок наложения контейнера информации о чате */
  '--chotto-chatinfo-container-z-index': string;
  /** Радиус границы контейнера информации о чате */
  '--chotto-chatinfo-container-border-radius': string;
  /** Отступы контейнера информации о чате */
  '--chotto-chatinfo-container-padding': string;
  /** Нижняя граница контейнера информации о чате */
  '--chotto-chatinfo-container-border-bottom': string;
  /** Цвет фона контейнера информации о чате */
  '--chotto-chatinfo-container-background-color': string;
  /** Эффект размытия фона контейнера информации о чате */
  '--chotto-chatinfo-container-backdrop-filter': string;
  /** Максимальная высота контейнера информации о чате */
  '--chotto-chatinfo-container-max-height': string;
  /** Запрет сжатия контейнера информации о чате во flex-колонке */
  '--chotto-chatinfo-container-flex-shrink': string;
  /** Тень контейнера информации о чате */
  '--chotto-chatinfo-container-box-shadow': string;

  // Base line
  /** Отображение базовой линии */
  '--chotto-chatinfo-base-line-display': string;
  /** Выравнивание элементов базовой линии по вертикали */
  '--chotto-chatinfo-base-line-align-items': string;
  /** Отступ между элементами базовой линии */
  '--chotto-chatinfo-base-line-gap': string;

  // Avatar container
  /** Отображение контейнера аватара */
  '--chotto-chatinfo-avatar-container-display': string;
  /** Выравнивание содержимого контейнера аватара по горизонтали */
  '--chotto-chatinfo-avatar-container-justify-content': string;
  /** Выравнивание элементов контейнера аватара по вертикали */
  '--chotto-chatinfo-avatar-container-align-items': string;
  /** Радиус границы контейнера аватара */
  '--chotto-chatinfo-avatar-container-border-radius': string;
  /** Размер фона контейнера аватара */
  '--chotto-chatinfo-avatar-container-background-size': string;
  /** Цвет span внутри контейнера аватара */
  '--chotto-chatinfo-avatar-container-span-color': string;
  /** Отображение span внутри контейнера аватара */
  '--chotto-chatinfo-avatar-container-span-display': string;
  /** Выравнивание содержимого span внутри контейнера аватара по горизонтали */
  '--chotto-chatinfo-avatar-container-span-justify-content': string;
  /** Выравнивание элементов span внутри контейнера аватара по вертикали */
  '--chotto-chatinfo-avatar-container-span-align-items': string;
  /** Ширина изображения контейнера аватара */
  '--chotto-chatinfo-avatar-container-img-width': string;
  /** Высота изображения контейнера аватара */
  '--chotto-chatinfo-avatar-container-img-height': string;
  /** Радиус границы изображения контейнера аватара */
  '--chotto-chatinfo-avatar-container-img-border-radius': string;
  /** Обрезка изображения контейнера аватара */
  '--chotto-chatinfo-avatar-container-img-object-fit': string;

  // Info container
  /** Отображение контейнера информации */
  '--chotto-chatinfo-info-container-display': string;
  /** Направление флекс-элементов контейнера информации */
  '--chotto-chatinfo-info-container-flex-direction': string;

  // Title
  /** Отображение заголовка */
  '--chotto-chatinfo-title-display': string;
  /** Выравнивание элементов заголовка по вертикали */
  '--chotto-chatinfo-title-align-items': string;
  /** Отступ между элементами заголовка (имя, verified badge) */
  '--chotto-chatinfo-title-gap': string;
  /** Минимальная ширина заголовка */
  '--chotto-chatinfo-title-min-width': string;
  /** Ширина заголовка */
  '--chotto-chatinfo-title-width': string;
  /** Максимальная ширина заголовка */
  '--chotto-chatinfo-title-max-width': string;
  /** Колонка сетки заголовка */
  '--chotto-chatinfo-title-grid-column': string;
  /** Цвет заголовка */
  '--chotto-chatinfo-title-color': string;
  /** Размер шрифта заголовка */
  '--chotto-chatinfo-title-font-size': string;
  /** Толщина шрифта заголовка */
  '--chotto-chatinfo-title-font-weight': string;
  /** Отступы заголовка */
  '--chotto-chatinfo-title-margin': string;

  // Name
  /** Flex имени в строке заголовка */
  '--chotto-chatinfo-name-flex': string;
  /** Минимальная ширина имени */
  '--chotto-chatinfo-name-min-width': string;
  /** Overflow имени */
  '--chotto-chatinfo-name-overflow': string;
  /** Обрезка длинного имени */
  '--chotto-chatinfo-name-text-overflow': string;
  /** Перенос строки имени */
  '--chotto-chatinfo-name-white-space': string;

  // Additional title
  /** Отступы дополнительного заголовка */
  '--chotto-chatinfo-additional-title-margin': string;
  /** Размер шрифта дополнительного заголовка */
  '--chotto-chatinfo-additional-title-font-size': string;
  /** Отступы дополнительного заголовка */
  '--chotto-chatinfo-additional-title-padding': string;
  /** Граница дополнительного заголовка */
  '--chotto-chatinfo-additional-title-border': string;
  /** Радиус границы дополнительного заголовка */
  '--chotto-chatinfo-additional-title-border-radius': string;
  /** Левый отступ дополнительного заголовка */
  '--chotto-chatinfo-additional-title-margin-left': string;

  // Time
  /** Отображение времени */
  '--chotto-chatinfo-time-display': string;
  /** Размер шрифта времени */
  '--chotto-chatinfo-time-font-size': string;
  /** Цвет времени */
  '--chotto-chatinfo-time-color': string;
  /** Колонка сетки времени */
  '--chotto-chatinfo-time-grid-column': string;
  /** Отступы времени */
  '--chotto-chatinfo-time-margin': string;

  // Actions
  /** Левый отступ действий */
  '--chotto-chatinfo-actions-margin-left': string;

  // Return button
  /** Граница кнопки возврата */
  '--chotto-chatinfo-return-button-border': string;
  /** Цвет фона кнопки возврата */
  '--chotto-chatinfo-return-button-background-color': string;
  /** Курсор кнопки возврата */
  '--chotto-chatinfo-return-button-cursor': string;
  /** Цвет кнопки возврата */
  '--chotto-chatinfo-return-button-color': string;
}