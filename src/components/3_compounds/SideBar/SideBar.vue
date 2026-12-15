<template>
  <div 
    ref="containerRef"
    class="sidebar__container"
    :class="{'sidebar-horizontal__container' : horizontal}"
  >
    <span
      v-if="!horizontal && barVisible"
      class="sidebar__selected-bar"
      :class="{ 'is-animating': isAnimating }"
      :style="{ top: barTop + 'px', height: barHeight + 'px' }"
    />
    <!-- Закреплённые элементы (вне скролла) -->
    <ul 
      v-if="fixedItems.length > 0"
      class="sidebar__list-fixed"
      :class="{'sidebar-horizontal__list-fixed' : horizontal}"
    >
      <li
        v-for="(item, index) in fixedItems"
        :key="index"
        class="sidebar__item-fixed"
        :class="{'sidebar-horizontal__item' : horizontal}"
        @click="onItemClick($event, item.itemId)"
      >
        <Tooltip 
          v-if="item.name" 
          :text="getName(item.name)" 
          position="right" 
          :offset="8"
        >
          <img
            :src="item.icon"
            :alt="item.name"
            class="sidebar__image"
            :class="{ 
              'sidebar__image--active': item.selected === true,
              'sidebar-horizontal__image' : horizontal 
            }"
          >
          <p>Мои</p>
        </Tooltip>
        <span
          v-if="item.notificationCount"
          class="sidebar__notification-count"
        >{{ item.notificationCount > 99 ? '99+' : item.notificationCount }}</span>
      </li>
    </ul>

    <!-- Скроллируемая область с обычными элементами -->
    <div class="sidebar__scroll-container">
      <ul 
        class="sidebar__list"
        :class="{'sidebar-horizontal__list' : horizontal}"
      >
        <li
          v-for="(item, index) in regularItems"
          :key="index"
          class="sidebar__item"
          :class="{'sidebar-horizontal__item' : horizontal}"
          @click="onItemClick($event, item.itemId)"
        >
          <Tooltip 
            v-if="item.name" 
            :text="item.name" 
            position="right" 
            :offset="8"
          >
            <img
              :src="item.icon"
              :alt="item.name"
              class="sidebar__image"
              :class="{ 
                'sidebar__image--active': item.selected === true,
                'sidebar-horizontal__image' : horizontal 
              }"
            >
          </Tooltip>
  
          <img
            v-else
            :src="item.icon"
            :alt="'icon'"
            class="sidebar__image"
            :class="{ 
              'sidebar__image--active': item.selected === true,
              'sidebar-horizontal__image' : horizontal 
            }"
          >
          <span
            v-if="item.notificationCount"
          >{{ item.notificationCount > 99 ? '99+' : item.notificationCount }}</span>
        </li>
      </ul>
    </div>

    <div
      v-if="showSettings"
      class="sidebar__settings-container"
    >
      <ButtonContextMenu
        v-if="settingsButtonMode === 'menu'"
        :actions="menuActions"
        mode="click"
        menu-side="top-right"
        @click="handleMenuAction"
        @button-click="handleButtonClick"
      >
        <button
          class="sidebar__settings-btn"
          type="button"
        >
          <SettingsIcon />
          <span
            v-if="showSettingsIndicator"
            class="sidebar__settings-indicator-anchor"
          >
            <Tooltip
              v-if="hasSettingsIndicatorTooltipContent"
              ref="settingsIndicatorTooltipRef"
              :text="settingsIndicatorTooltip"
              :texts="normalizedSettingsIndicatorTooltipItems"
              position="top"
              :offset="8"
              max-width="460px"
              :auto-show-duration="settingsIndicatorTooltipAutoShowMs"
            >
              <span class="sidebar__settings-indicator" />
            </Tooltip>
            <span
              v-else
              class="sidebar__settings-indicator"
            />
          </span>
        </button>
      </ButtonContextMenu>

      <button
        v-else
        class="sidebar__settings-btn"
        type="button"
        @click="handleSettingsImmediateClick"
      >
        <SettingsIcon />
        <span
          v-if="showSettingsIndicator"
          class="sidebar__settings-indicator-anchor"
        >
          <Tooltip
            v-if="hasSettingsIndicatorTooltipContent"
            ref="settingsIndicatorTooltipRef"
            :text="settingsIndicatorTooltip"
            :texts="normalizedSettingsIndicatorTooltipItems"
            position="top"
            :offset="8"
            max-width="460px"
            :auto-show-duration="settingsIndicatorTooltipAutoShowMs"
          >
            <span class="sidebar__settings-indicator" />
          </Tooltip>
          <span
            v-else
            class="sidebar__settings-indicator"
          />
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { toRef, computed, ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import ButtonContextMenu from '@/components/1_atoms/ButtonContextMenu/ButtonContextMenu.vue';
import SettingsIcon from '@/components/1_icons/SettingsIcon.vue';
import Tooltip from '@/components/1_atoms/Tooltip/Tooltip.vue';

const props = defineProps({
  sidebarItems: {
    type: Array,
    required: true,
    default: () => [],
  },
  horizontal: {
    type: Boolean,
    required: false,
    default: false,
  },
  menuActions: {
    type: Array,
    required: false,
    default: () => []
  },
  showSettings: {
    type: Boolean,
    required: false,
    default: true,
  },
  settingsButtonMode: {
    type: String,
    required: false,
    default: 'menu', // 'menu' | 'action'
  },
  showSettingsIndicator: {
    type: Boolean,
    required: false,
    default: false,
  },
  settingsIndicatorTooltip: {
    type: String,
    required: false,
    default: '',
  },
  /** Список строк для тултипа индикатора (будут показаны друг под другом) */
  settingsIndicatorTooltipItems: {
    type: Array,
    required: false,
    default: () => [],
  },
  /** Длительность автопоказа тултипа индикатора при появлении кружка, мс */
  settingsIndicatorTooltipAutoShowMs: {
    type: Number,
    required: false,
    default: 8000,
  },
  /** Страница настроек открыта: синяя полоска выбора у иконки шестерёнки */
  settingsActive: {
    type: Boolean,
    required: false,
    default: false,
  },
});

const items = toRef(props, 'sidebarItems');
const menuActions = toRef(props, 'menuActions');

const emit = defineEmits(["selectItem", "settingsClick"]);

const normalizedSettingsIndicatorTooltipItems = computed(() =>
  Array.isArray(props.settingsIndicatorTooltipItems)
    ? props.settingsIndicatorTooltipItems
      .map(item => String(item ?? '').trim())
      .filter(Boolean)
    : [],
);

const hasSettingsIndicatorTooltipContent = computed(() =>
  normalizedSettingsIndicatorTooltipItems.value.length > 0 ||
  !!props.settingsIndicatorTooltip.trim(),
);

const fixedItems = computed(() => 
  items.value
    .filter(i => i.isFixedBottom)
    .sort((a, b) => b.notificationCount - a.notificationCount)
);

const regularItems = computed(() => 
  items.value
    .filter(i => !i.isFixedBottom)
    .sort((a, b) => b.notificationCount - a.notificationCount)
);

const selectItem = (itemId) => {
  const item = items.value.find(i => i.itemId === itemId);
  emit('selectItem', item);
};

const onItemClick = (event, itemId) => {
  settingsSelected.value = false;
  animateBarTo(event.currentTarget.querySelector('.sidebar__image'));
  selectItem(itemId);
};

const getSettingsButtonEl = () =>
  containerRef.value?.querySelector('.sidebar__settings-btn') ?? null;

const selectSettings = () => {
  settingsSelected.value = true;
  animateBarTo(getSettingsButtonEl());
};

const getName = (name) => {
  const parts = name.split(' ');
  return parts.length > 2 ? parts.slice(0, 2).join(' ') : name;
};

const handleMenuAction = (action) => {
  console.log('Выбрано действие:', action);
  if (typeof action.action === 'function') {
    action.action();
  }
};

const handleButtonClick = () => {
  selectSettings();
};

const handleSettingsImmediateClick = () => {
  selectSettings();
  emit('settingsClick');
  const first = menuActions.value?.[0];
  if (first && typeof first.action === 'function' && !first.disabled) {
    first.action();
  }
};

const containerRef = ref(null);
const settingsIndicatorTooltipRef = ref(null);
const barVisible = ref(false);
const barTop = ref(0);
const barHeight = ref(40);
const isAnimating = ref(false);
const settingsSelected = ref(props.settingsActive);

const BAR_HEIGHT = 40;

const computeTopForTarget = (targetEl) => {
  const containerEl = containerRef.value;
  if (!containerEl || !targetEl) return 0;
  const containerRect = containerEl.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();
  const centerY = targetRect.top + (targetRect.height / 2);
  const top = centerY - containerRect.top - BAR_HEIGHT / 2;
  return Math.max(0, top);
};

const syncBarWithSelected = () => {
  if (!containerRef.value) return;
  const target = settingsSelected.value
    ? getSettingsButtonEl()
    : containerRef.value.querySelector('.sidebar__image--active');
  if (target) {
    barTop.value = computeTopForTarget(target);
    barVisible.value = true;
  } else {
    barVisible.value = false;
  }
};

const animateBarTo = (targetEl) => {
  try {
    if (!targetEl || !containerRef.value) return;
    const targetTop = computeTopForTarget(targetEl);

    if (!barVisible.value) {
      barTop.value = targetTop;
      barVisible.value = true;
      return;
    }

    const MIN_HEIGHT = 12;
    const STEP_MS = 160;

    isAnimating.value = true;
    barHeight.value = MIN_HEIGHT;
    setTimeout(() => {
      barTop.value = targetTop;
      requestAnimationFrame(() => {
        barHeight.value = BAR_HEIGHT;
        setTimeout(() => {
          isAnimating.value = false;
        }, STEP_MS);
      });
    }, STEP_MS);
  } catch {
    // ignore
  }
};

const handleResize = () => syncBarWithSelected();

onMounted(() => {
  nextTick(syncBarWithSelected);
  window.addEventListener('resize', handleResize);
  const scrollEl = containerRef.value?.querySelector('.sidebar__scroll-container');
  if (scrollEl) scrollEl.addEventListener('scroll', syncBarWithSelected);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  const scrollEl = containerRef.value?.querySelector('.sidebar__scroll-container');
  if (scrollEl) scrollEl.removeEventListener('scroll', syncBarWithSelected);
});

watch(
  () => items.value.map((i) => i.selected),
  (selectedFlags) => {
    if (selectedFlags.some(Boolean)) {
      settingsSelected.value = false;
    } else if (props.settingsActive) {
      settingsSelected.value = true;
    }
    nextTick(syncBarWithSelected);
  },
);

watch(
  () => props.settingsActive,
  (active) => {
    if (active) {
      settingsSelected.value = true;
    } else if (!items.value.some((i) => i.selected)) {
      settingsSelected.value = false;
    }
    nextTick(syncBarWithSelected);
  },
  { immediate: true },
);

watch(
  () =>
    props.showSettings &&
    props.showSettingsIndicator &&
    hasSettingsIndicatorTooltipContent.value,
  (active, wasActive) => {
    if (!active || wasActive === true) return;
    nextTick(() => {
      nextTick(() => {
        settingsIndicatorTooltipRef.value?.startAutoShow?.();
      });
    });
  },
  { flush: 'post', immediate: true },
);
</script>

<style scoped lang="scss">
@use './styles/SideBar.scss';
</style>