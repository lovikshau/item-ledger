/* ==========================================================================
   物帳本 (ItemLedger) PWA — Full Logic, State, Persistence & i18n
   ========================================================================== */

(() => {
  'use strict';

  /* ----------------------------- Theme Swatches ----------------------------- */
  const ALL_SWATCHES = [
    // 粉色系
    { id: 'C6A3A2', name: '灰粉玫瑰', family: '粉色系', hex: '#C6A3A2' },
    { id: 'D8B9B2', name: '裸粉色', family: '粉色系', hex: '#D8B9B2' },
    { id: 'E2C9C0', name: '奶茶粉', family: '粉色系', hex: '#E2C9C0' },
    // 藍色系
    { id: 'A8BAC2', name: '霧藍色', family: '藍色系', hex: '#A8BAC2' },
    { id: 'BCC9CC', name: '灰藍色', family: '藍色系', hex: '#BCC9CC' },
    { id: 'C9D2D0', name: '淡青灰', family: '藍色系', hex: '#C9D2D0' },
    // 綠色系
    { id: 'A9B6A0', name: '鼠尾草綠', family: '綠色系', hex: '#A9B6A0' },
    { id: 'C0C9B5', name: '灰橄欖綠', family: '綠色系', hex: '#C0C9B5' },
    { id: 'D0D5C5', name: '薄荷灰綠', family: '綠色系', hex: '#D0D5C5' },
    // 大地色系
    { id: 'C4AE91', name: '燕麥棕', family: '大地色系', hex: '#C4AE91' },
    { id: 'D5C3A8', name: '奶茶米', family: '大地色系', hex: '#D5C3A8' },
    { id: 'B8A99A', name: '灰褐色', family: '大地色系', hex: '#B8A99A' },
    // 紫色系
    { id: 'B9AEBF', name: '灰薰衣草', family: '紫色系', hex: '#B9AEBF' },
    { id: 'CDC2CC', name: '藕紫色', family: '紫色系', hex: '#CDC2CC' },
    { id: 'D8CED1', name: '淡藕粉紫', family: '紫色系', hex: '#D8CED1' },
    // 奶油黃系
    { id: 'E8DDBB', name: '奶油黃', family: '奶油黃系', hex: '#E8DDBB' },
    { id: 'EDE2C8', name: '香草奶黃', family: '奶油黃系', hex: '#EDE2C8' },
    { id: 'E5D4AA', name: '淡蜂蜜', family: '奶油黃系', hex: '#E5D4AA' },
    { id: 'DCCFAF', name: '燕麥黃', family: '奶油黃系', hex: '#DCCFAF' },
    { id: 'E8DFC9', name: '奶油米黃', family: '奶油黃系', hex: '#E8DFC9' },
    { id: 'D4C69E', name: '柔霧芥末', family: '奶油黃系', hex: '#D4C69E' },
    // 奶油杏色系
    { id: 'E8CDB7', name: '奶油杏', family: '奶油杏色系', hex: '#E8CDB7' },
    { id: 'DEC4AD', name: '裸杏色', family: '奶油杏色系', hex: '#DEC4AD' },
    { id: 'E6D3BE', name: '淡杏仁', family: '奶油杏色系', hex: '#E6D3BE' },
    { id: 'E8C8B9', name: '蜜桃奶霜', family: '奶油杏色系', hex: '#E8C8B9' },
    { id: 'DCC1A9', name: '奶茶橘', family: '奶油杏色系', hex: '#DCC1A9' },
    { id: 'D9B9AC', name: '柔霧珊瑚', family: '奶油杏色系', hex: '#D9B9AC' },
    // 奶油棕色系
    { id: 'CDBBA5', name: '奶油咖啡', family: '奶油棕色系', hex: '#CDBBA5' },
    { id: 'D8C8B2', name: '燕麥奶茶', family: '奶油棕色系', hex: '#D8C8B2' },
    { id: 'CDB394', name: '淺焦糖', family: '奶油棕色系', hex: '#CDB394' },
    { id: 'C7B49D', name: '拿鐵色', family: '奶油棕色系', hex: '#C7B49D' },
    { id: 'BFB3A3', name: '灰奶茶', family: '奶油棕色系', hex: '#BFB3A3' },
    { id: 'B9A794', name: '淡可可', family: '奶油棕色系', hex: '#B9A794' },
    // 奶油綠色系
    { id: 'C7CDAF', name: '奶油抹茶', family: '奶油綠色系', hex: '#C7CDAF' },
    { id: 'BFC2A5', name: '奶油橄欖', family: '奶油綠色系', hex: '#BFC2A5' },
    { id: 'D5D7BC', name: '淡開心果', family: '奶油綠色系', hex: '#D5D7BC' },
    { id: 'B9C1AD', name: '灰鼠尾草', family: '奶油綠色系', hex: '#B9C1AD' },
    { id: 'D0D8CA', name: '薄荷奶霜', family: '奶油綠色系', hex: '#D0D8CA' },
    { id: 'C3D0C3', name: '奶油青綠', family: '奶油綠色系', hex: '#C3D0C3' }
  ];

  const QUICK_CATEGORIES = ['3C', '家電', '服飾', '包袋', '文具', '運動', '生活'];
  const QUICK_ICONS = ['📱', '✏️', '💻', '🎧', '📷', '⌚️', '🎒', '👟', '☕️', '📚', '🛋️', '🚲'];
  const SUPPORTED_CURRENCIES = ['TWD', 'USD', 'JPY', 'HKD', 'CNY', 'EUR'];
  const SUPPORTED_LANGUAGES = ['繁體中文', '簡體中文', 'English'];

  /* ----------------------------- Translations ------------------------------- */
  const I18N = {
    '繁體中文': {
      app_title: '物帳本',
      tab_home: '首頁',
      tab_archive: '封存',
      tab_stats: '數據統計',
      tab_settings: '設定',
      all_categories: '全部分類',
      sort_newest: '最新加入',
      sort_priceDesc: '金額由高到低',
      sort_costPerUseAsc: '單次成本最低',
      sort_usageDesc: '使用次數最多',
      search_placeholder: '搜尋物品或分類',
      total_assets: '總資產',
      daily_cost_est: '預計每日成本',
      per_day: '/天',
      per_use: '/次',
      days_owned: '持有天數',
      usage_count: '使用次數',
      goal_reached_badge: '已達標',
      empty_home_title: '目前沒有物品紀錄',
      empty_home_sub: '點擊右上角「+」新增你的第一件物品',
      add_first_item: '新增物品',
      load_sample: '載入範例物品',
      empty_archive_title: '尚無封存物品',
      empty_archive_sub: '已淘汰或轉售的物品封存後會保存在這裡',
      total_price_prefix: '總價',
      restore_home: '還原至首頁',
      delete_forever: '永久刪除',
      monthly_usage: '本月使用次數',
      achieved_goals: '已達成目標',
      lowest_cost_title: '單次成本最低',
      no_stats_yet: '尚無統計資料',
      category_breakdown: '資產分類統計',
      no_category_data: '尚無分類資料',
      sec_general: '一般',
      default_currency: '預設貨幣',
      app_language: '應用語言',
      lang_footnote: '切換語言後將立即套用至目前介面。',
      sec_items_display: '物品與顯示',
      default_usage_mode: '預設使用模式',
      default_usage_desc: '新增物品時預設選取此模式，每個物品仍可單獨修改。',
      mode_manual: '手動計次',
      mode_auto: '自動計算',
      mode_auto_hint: '依使用頻率自動估算次數',
      mode_manual_hint: '每次使用手動點擊累計次數',
      home_display: '首頁顯示',
      home_display_desc: '僅對自動計算的物品生效，手動計次的物品始終顯示使用次數。',
      display_per_use: '按次',
      display_per_period: '按週期',
      example_per_use: (sym) => `例：使用次數 120 · ${sym}8.30/次`,
      example_per_period: (sym) => `例：持有天數 120 · ${sym}8.30/天`,
      show_search_btn: '顯示搜尋按鈕',
      sec_backup: '資料備份',
      export_btn: '匯出',
      import_btn: '匯入',
      backup_footnote: '將所有物品匯出為 JSON 檔案，可在其他裝置匯入（與 SwiftUI 版格式相容）。匯入只會新增新物品，不會修改已有物品。',
      pwa_tip_title: '安裝到 iPhone 主畫面',
      pwa_tip_desc: '在 Safari 點擊下方「分享」按鈕，選擇「加入主畫面」，即可像原生 App 一樣全螢幕離線使用。',
      form_add_title: '新增物品',
      form_edit_title: '編輯物品',
      cancel: '取消',
      save: '儲存',
      close: '關閉',
      edit: '編輯',
      sec_basic: '基本資訊',
      field_name: '物品名稱',
      field_name_ph: '例：Apple Pencil',
      field_price: '購入金額',
      field_price_ph: '輸入金額',
      field_date: '購入日期',
      sec_cat_icon: '分類與圖示',
      field_custom_cat: '自訂分類',
      field_custom_icon: '自訂圖示（Emoji）',
      sec_color: '低飽和標籤配色',
      sec_calc_goal: '使用計算與目標',
      field_manual_count: '目前使用次數',
      field_auto_freq: (n) => `每週預計使用：${n} 次`,
      field_target: '目標單次成本（選填，達標計入統計）',
      field_target_ph: '例：10.00',
      detail_title: '物品詳情',
      metric_price: '購入金額',
      metric_cost_use: '單次成本',
      metric_daily: '每日成本',
      meta_purchase_date: '購入日期',
      meta_days_owned: '已持有天數',
      meta_usage_mode: '計算模式',
      meta_effective_uses: '累計使用次數',
      meta_target_cost: '目標單次成本',
      days_unit: '天',
      times_unit: '次',
      record_use_btn: (n) => `記錄使用一次（目前 ${n} 次）`,
      archive_item: '封存此物品',
      delete_item: '刪除物品',
      confirm_delete_title: '刪除物品',
      confirm_delete_msg: (name) => `確定要永久刪除「${name}」嗎？此操作無法復原。`,
      confirm_ok: '確定',
      backup_dialog_title: '資料備份',
      export_done: '已匯出備份檔案',
      import_success: (n) => `已成功匯入 ${n} 筆新物品。`,
      import_error: '匯入失敗：檔案格式不正確。',
      toast_recorded: '已記錄使用 +1 次',
      toast_undone: '已撤銷 1 次使用紀錄',
      toast_archived: '已封存物品',
      toast_restored: '已還原至首頁',
      toast_deleted: '已刪除物品',
      toast_sample_loaded: '已載入 4 筆範例物品',
      uncategorized: '未分類'
    },
    '簡體中文': {
      app_title: '物账本',
      tab_home: '首页',
      tab_archive: '归档',
      tab_stats: '数据统计',
      tab_settings: '设置',
      all_categories: '全部分类',
      sort_newest: '最新加入',
      sort_priceDesc: '金额由高到低',
      sort_costPerUseAsc: '单次成本最低',
      sort_usageDesc: '使用次数最多',
      search_placeholder: '搜索物品或分类',
      total_assets: '总资产',
      daily_cost_est: '预计每日成本',
      per_day: '/天',
      per_use: '/次',
      days_owned: '持有天数',
      usage_count: '使用次数',
      goal_reached_badge: '已达标',
      empty_home_title: '目前没有物品记录',
      empty_home_sub: '点击右上角“+”添加你的第一件物品',
      add_first_item: '添加物品',
      load_sample: '载入示例物品',
      empty_archive_title: '暂无归档物品',
      empty_archive_sub: '已淘汰或转售的物品归档后会保存在这里',
      total_price_prefix: '总价',
      restore_home: '还原至首页',
      delete_forever: '永久删除',
      monthly_usage: '本月使用次数',
      achieved_goals: '已达成目标',
      lowest_cost_title: '单次成本最低',
      no_stats_yet: '暂无统计数据',
      category_breakdown: '资产分类统计',
      no_category_data: '暂无分类数据',
      sec_general: '常规',
      default_currency: '默认货币',
      app_language: '应用语言',
      lang_footnote: '切换语言后将立即生效。',
      sec_items_display: '物品与显示',
      default_usage_mode: '默认使用模式',
      default_usage_desc: '新增物品时默认选取此模式，每个物品仍可单独修改。',
      mode_manual: '手动计次',
      mode_auto: '自动计算',
      mode_auto_hint: '依使用频率自动估算次数',
      mode_manual_hint: '每次使用手动点击累计次数',
      home_display: '首页显示',
      home_display_desc: '仅对自动计算的物品生效，手动计次的物品始终显示使用次数。',
      display_per_use: '按次',
      display_per_period: '按周期',
      example_per_use: (sym) => `例：使用次数 120 · ${sym}8.30/次`,
      example_per_period: (sym) => `例：持有天数 120 · ${sym}8.30/天`,
      show_search_btn: '显示搜索按钮',
      sec_backup: '数据备份',
      export_btn: '导出',
      import_btn: '导入',
      backup_footnote: '将所有物品导出为 JSON 文件，可在其他设备导入。导入只会新增新物品，不会修改已有物品。',
      pwa_tip_title: '添加到 iPhone 主屏幕',
      pwa_tip_desc: '在 Safari 点击底部“分享”按钮，选择“添加到主屏幕”，即可全屏离线使用。',
      form_add_title: '新增物品',
      form_edit_title: '编辑物品',
      cancel: '取消',
      save: '保存',
      close: '关闭',
      edit: '编辑',
      sec_basic: '基本信息',
      field_name: '物品名称',
      field_name_ph: '例：Apple Pencil',
      field_price: '购入金额',
      field_price_ph: '输入金额',
      field_date: '购入日期',
      sec_cat_icon: '分类与图标',
      field_custom_cat: '自定义分类',
      field_custom_icon: '自定义图标（Emoji）',
      sec_color: '低饱和标签配色',
      sec_calc_goal: '使用计算与目标',
      field_manual_count: '当前使用次数',
      field_auto_freq: (n) => `每周预计使用：${n} 次`,
      field_target: '目标单次成本（选填，达标计入统计）',
      field_target_ph: '例：10.00',
      detail_title: '物品详情',
      metric_price: '购入金额',
      metric_cost_use: '单次成本',
      metric_daily: '每日成本',
      meta_purchase_date: '购入日期',
      meta_days_owned: '已持有天数',
      meta_usage_mode: '计算模式',
      meta_effective_uses: '累计使用次数',
      meta_target_cost: '目标单次成本',
      days_unit: '天',
      times_unit: '次',
      record_use_btn: (n) => `记录使用一次（当前 ${n} 次）`,
      archive_item: '归档此物品',
      delete_item: '删除物品',
      confirm_delete_title: '删除物品',
      confirm_delete_msg: (name) => `确定要永久删除“${name}”吗？此操作无法撤销。`,
      confirm_ok: '确定',
      backup_dialog_title: '数据备份',
      export_done: '已导出备份文件',
      import_success: (n) => `已成功导入 ${n} 条新物品。`,
      import_error: '导入失败：文件格式不正确。',
      toast_recorded: '已记录使用 +1 次',
      toast_undone: '已撤销 1 次使用记录',
      toast_archived: '已归档物品',
      toast_restored: '已还原至首页',
      toast_deleted: '已删除物品',
      toast_sample_loaded: '已载入 4 条示例物品',
      uncategorized: '未分类'
    },
    'English': {
      app_title: 'ItemLedger',
      tab_home: 'Home',
      tab_archive: 'Archive',
      tab_stats: 'Stats',
      tab_settings: 'Settings',
      all_categories: 'All Categories',
      sort_newest: 'Newest First',
      sort_priceDesc: 'Price: High to Low',
      sort_costPerUseAsc: 'Lowest Cost / Use',
      sort_usageDesc: 'Most Used',
      search_placeholder: 'Search items or categories',
      total_assets: 'Total Assets',
      daily_cost_est: 'Est. Daily Cost',
      per_day: '/day',
      per_use: '/use',
      days_owned: 'Days Owned',
      usage_count: 'Uses',
      goal_reached_badge: 'Goal Met',
      empty_home_title: 'No Items Yet',
      empty_home_sub: 'Tap "+" in the top-right to add your first item',
      add_first_item: 'Add Item',
      load_sample: 'Load Sample Items',
      empty_archive_title: 'No Archived Items',
      empty_archive_sub: 'Retired or sold items will be stored here after archiving',
      total_price_prefix: 'Price',
      restore_home: 'Restore to Home',
      delete_forever: 'Delete Permanently',
      monthly_usage: 'Uses This Month',
      achieved_goals: 'Goals Reached',
      lowest_cost_title: 'Lowest Cost per Use',
      no_stats_yet: 'No statistics yet',
      category_breakdown: 'Assets by Category',
      no_category_data: 'No category data yet',
      sec_general: 'General',
      default_currency: 'Currency',
      app_language: 'Language',
      lang_footnote: 'Language changes apply immediately.',
      sec_items_display: 'Items & Display',
      default_usage_mode: 'Default Usage Mode',
      default_usage_desc: 'Used by default when adding items; each item can be changed individually.',
      mode_manual: 'Manual',
      mode_auto: 'Auto',
      mode_auto_hint: 'Automatically estimates uses from weekly frequency',
      mode_manual_hint: 'Manually tap to log each use',
      home_display: 'Home Display',
      home_display_desc: 'Applies only to auto-calculated items. Manual items always show use count.',
      display_per_use: 'Per Use',
      display_per_period: 'By Period',
      example_per_use: (sym) => `e.g. 120 Uses · ${sym}8.30/use`,
      example_per_period: (sym) => `e.g. 120 Days · ${sym}8.30/day`,
      show_search_btn: 'Show Search Button',
      sec_backup: 'Backup & Restore',
      export_btn: 'Export',
      import_btn: 'Import',
      backup_footnote: 'Export all items as JSON for backup or cross-device transfer. Importing only adds new items without overwriting existing ones.',
      pwa_tip_title: 'Add to iPhone Home Screen',
      pwa_tip_desc: 'In Safari, tap the Share button and choose "Add to Home Screen" for full-screen offline access.',
      form_add_title: 'New Item',
      form_edit_title: 'Edit Item',
      cancel: 'Cancel',
      save: 'Save',
      close: 'Close',
      edit: 'Edit',
      sec_basic: 'Basic Info',
      field_name: 'Item Name',
      field_name_ph: 'e.g. Apple Pencil',
      field_price: 'Purchase Price',
      field_price_ph: 'Enter amount',
      field_date: 'Purchase Date',
      sec_cat_icon: 'Category & Icon',
      field_custom_cat: 'Custom Category',
      field_custom_icon: 'Custom Icon (Emoji)',
      sec_color: 'Muted Label Color',
      sec_calc_goal: 'Usage & Target',
      field_manual_count: 'Current Use Count',
      field_auto_freq: (n) => `Est. Weekly Uses: ${n}`,
      field_target: 'Target Cost / Use (optional)',
      field_target_ph: 'e.g. 10.00',
      detail_title: 'Item Details',
      metric_price: 'Price',
      metric_cost_use: 'Cost / Use',
      metric_daily: 'Daily Cost',
      meta_purchase_date: 'Purchased',
      meta_days_owned: 'Days Owned',
      meta_usage_mode: 'Mode',
      meta_effective_uses: 'Total Uses',
      meta_target_cost: 'Target Cost / Use',
      days_unit: 'days',
      times_unit: 'uses',
      record_use_btn: (n) => `Log 1 Use (Total: ${n})`,
      archive_item: 'Archive Item',
      delete_item: 'Delete Item',
      confirm_delete_title: 'Delete Item',
      confirm_delete_msg: (name) => `Permanently delete "${name}"? This cannot be undone.`,
      confirm_ok: 'Confirm',
      backup_dialog_title: 'Backup',
      export_done: 'Backup JSON exported',
      import_success: (n) => `Successfully imported ${n} new item(s).`,
      import_error: 'Import failed: invalid JSON format.',
      toast_recorded: 'Logged +1 use',
      toast_undone: 'Undid 1 use',
      toast_archived: 'Item archived',
      toast_restored: 'Restored to Home',
      toast_deleted: 'Item deleted',
      toast_sample_loaded: 'Loaded 4 sample items',
      uncategorized: 'Uncategorized'
    }
  };

  /* ----------------------------- Storage Keys ------------------------------- */
  const STORAGE_ITEMS_KEY = 'washi_item_ledger_items_v1';
  const STORAGE_SETTINGS_KEY = 'washi_item_ledger_settings_v1';

  /* ----------------------------- App State ---------------------------------- */
  const state = {
    activeTab: 'home',
    items: [],
    settings: {
      currencyCode: 'TWD',
      appLanguage: '繁體中文',
      defaultUsageModeRaw: 'auto',
      homeDisplayModeRaw: 'perUse',
      showSearchButton: true
    },
    home: {
      selectedCategory: '__ALL__',
      sortOption: 'newest',
      showSearchBar: false,
      searchText: ''
    },
    stats: {
      selectedCategory: '__ALL__'
    },
    sheet: null // { type: 'detail', itemId } | { type: 'form', itemId: string | null }
  };

  /* ----------------------------- Helpers ------------------------------------ */
  function t(key, ...args) {
    const dict = I18N[state.settings.appLanguage] || I18N['繁體中文'];
    const val = dict[key] ?? I18N['繁體中文'][key] ?? key;
    return typeof val === 'function' ? val(...args) : val;
  }

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHex(hex) {
    return /^#[0-9A-Fa-f]{6}$/.test(hex || '') ? hex : '#A8BAC2';
  }

  function hexToRgba(hex, alpha) {
    const clean = safeHex(hex).slice(1);
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function generateUUID() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID().toUpperCase();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    }).toUpperCase();
  }

  function startOfLocalDay(date) {
    const d = new Date(date);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function diffCalendarDays(fromDate, toDate) {
    const a = startOfLocalDay(fromDate).getTime();
    const b = startOfLocalDay(toDate).getTime();
    return Math.round((b - a) / 86400000);
  }

  function toDateInputValue(isoString) {
    const d = new Date(isoString || Date.now());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function fromDateInputValue(dateStr) {
    if (!dateStr) return new Date().toISOString();
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0).toISOString();
  }

  function formatDisplayDate(isoString) {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return '—';
    return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
  }

  /* ----------------------------- Currency Format ---------------------------- */
  function getCurrencySymbol() {
    switch (state.settings.currencyCode) {
      case 'JPY':
      case 'CNY':
        return '¥';
      case 'EUR':
        return '€';
      default:
        return '$';
    }
  }

  function formatWhole(value) {
    const num = Number.isFinite(value) ? value : 0;
    const formatted = Math.round(num).toLocaleString('en-US');
    return `${getCurrencySymbol()}${formatted}`;
  }

  function formatDecimal(value) {
    const num = Number.isFinite(value) ? value : 0;
    const formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `${getCurrencySymbol()}${formatted}`;
  }

  /* ----------------------------- Item Metrics ------------------------------- */
  function getMetrics(item) {
    const now = new Date();
    const purchaseDate = new Date(item.purchaseDate);
    const endDate = item.isArchived && item.archivedDate ? new Date(item.archivedDate) : now;
    const daysOwned = Math.max(1, diffCalendarDays(purchaseDate, endDate) + 1);

    let effectiveUsageCount;
    if (item.usageModeRaw === 'manual') {
      effectiveUsageCount = Math.max(0, Math.floor(item.manualCount || 0));
    } else {
      const freq = Number(item.autoUsesPerWeek) || 7;
      effectiveUsageCount = Math.max(1, Math.round((daysOwned / 7.0) * freq));
    }

    const price = Number(item.price) || 0;
    const costPerUse = effectiveUsageCount > 0 ? price / effectiveUsageCount : price;
    const dailyCost = price / daysOwned;
    const target = item.targetCostPerUse != null && item.targetCostPerUse > 0 ? Number(item.targetCostPerUse) : null;
    const isGoalReached = target !== null && costPerUse <= target;

    let currentMonthUsageCount = 0;
    if (item.usageModeRaw === 'manual') {
      const logs = Array.isArray(item.usageLogs) ? item.usageLogs : [];
      const curY = now.getFullYear();
      const curM = now.getMonth();
      currentMonthUsageCount = logs.filter((ts) => {
        const d = new Date(ts);
        return d.getFullYear() === curY && d.getMonth() === curM;
      }).length;
    } else {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const pDay = startOfLocalDay(purchaseDate);
      const activeStart = pDay > startOfMonth ? pDay : startOfMonth;
      const today = startOfLocalDay(now);
      if (activeStart <= today) {
        const activeDays = Math.max(1, diffCalendarDays(activeStart, today) + 1);
        const cappedDays = Math.min(activeDays, now.getDate());
        const freq = Number(item.autoUsesPerWeek) || 7;
        currentMonthUsageCount = Math.max(0, Math.round((cappedDays / 7.0) * freq));
      }
    }

    return {
      daysOwned,
      effectiveUsageCount,
      costPerUse,
      dailyCost,
      isGoalReached,
      currentMonthUsageCount
    };
  }

  /* ----------------------------- Persistence -------------------------------- */
  function loadState() {
    try {
      const rawSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (rawSettings) {
        const parsed = JSON.parse(rawSettings);
        state.settings = { ...state.settings, ...parsed };
      }
    } catch (_) {}

    try {
      const rawItems = localStorage.getItem(STORAGE_ITEMS_KEY);
      if (rawItems) {
        const parsed = JSON.parse(rawItems);
        if (Array.isArray(parsed)) {
          state.items = parsed.map(normalizeItem);
        }
      }
    } catch (_) {}
  }

  function normalizeItem(raw) {
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : generateUUID(),
      name: String(raw.name || '').trim() || 'Untitled',
      price: Number(raw.price) || 0,
      category: String(raw.category || '3C').trim() || '3C',
      icon: String(raw.icon || '📱').trim() || '📱',
      colorHex: safeHex(raw.colorHex),
      purchaseDate: raw.purchaseDate ? new Date(raw.purchaseDate).toISOString() : new Date().toISOString(),
      usageModeRaw: raw.usageModeRaw === 'manual' ? 'manual' : 'auto',
      manualCount: Number.isFinite(Number(raw.manualCount)) ? Math.max(0, Math.floor(Number(raw.manualCount))) : 1,
      autoUsesPerWeek: Number.isFinite(Number(raw.autoUsesPerWeek)) ? Math.max(1, Math.min(21, Number(raw.autoUsesPerWeek))) : 7,
      targetCostPerUse: raw.targetCostPerUse != null && Number(raw.targetCostPerUse) > 0 ? Number(raw.targetCostPerUse) : null,
      isArchived: Boolean(raw.isArchived),
      archivedDate: raw.archivedDate ? new Date(raw.archivedDate).toISOString() : null,
      usageLogs: Array.isArray(raw.usageLogs) ? raw.usageLogs.filter(Boolean) : []
    };
  }

  function saveItems() {
    try {
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(state.items));
    } catch (_) {}
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    } catch (_) {}
  }

  /* ----------------------------- Sample Data -------------------------------- */
  function loadSampleItems() {
    const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
    const samples = [
      {
        id: generateUUID(),
        name: 'MacBook Air M3',
        price: 35900,
        category: '3C',
        icon: '💻',
        colorHex: '#A8BAC2',
        purchaseDate: daysAgo(210),
        usageModeRaw: 'auto',
        manualCount: 1,
        autoUsesPerWeek: 7,
        targetCostPerUse: 200,
        isArchived: false,
        archivedDate: null,
        usageLogs: []
      },
      {
        id: generateUUID(),
        name: 'AirPods Pro 2',
        price: 7490,
        category: '3C',
        icon: '🎧',
        colorHex: '#A9B6A0',
        purchaseDate: daysAgo(320),
        usageModeRaw: 'auto',
        manualCount: 1,
        autoUsesPerWeek: 10,
        targetCostPerUse: 20,
        isArchived: false,
        archivedDate: null,
        usageLogs: []
      },
      {
        id: generateUUID(),
        name: '手沖濾杯與溫控壺',
        price: 3280,
        category: '生活',
        icon: '☕️',
        colorHex: '#C4AE91',
        purchaseDate: daysAgo(95),
        usageModeRaw: 'manual',
        manualCount: 64,
        autoUsesPerWeek: 5,
        targetCostPerUse: 60,
        isArchived: false,
        archivedDate: null,
        usageLogs: [daysAgo(1), daysAgo(3), daysAgo(5), daysAgo(8), daysAgo(12)]
      },
      {
        id: generateUUID(),
        name: '極簡帆布後背包',
        price: 2650,
        category: '包袋',
        icon: '🎒',
        colorHex: '#C6A3A2',
        purchaseDate: daysAgo(140),
        usageModeRaw: 'auto',
        manualCount: 1,
        autoUsesPerWeek: 5,
        targetCostPerUse: 30,
        isArchived: false,
        archivedDate: null,
        usageLogs: []
      }
    ];
    state.items.push(...samples);
    saveItems();
    renderAll();
    showToast(t('toast_sample_loaded'));
  }

  /* ----------------------------- DOM Refs ----------------------------------- */
  const el = {
    pageTitle: document.getElementById('pageTitle'),
    homeToolbar: document.getElementById('homeToolbar'),
    btnAdd: document.getElementById('btnAdd'),
    btnFilter: document.getElementById('btnFilter'),
    btnSort: document.getElementById('btnSort'),
    filterDot: document.getElementById('filterDot'),
    viewHome: document.getElementById('view-home'),
    viewArchive: document.getElementById('view-archive'),
    viewStats: document.getElementById('view-stats'),
    viewSettings: document.getElementById('view-settings'),
    fabSearch: document.getElementById('fabSearch'),
    fabSearchIcon: document.getElementById('fabSearchIcon'),
    popoverBackdrop: document.getElementById('popoverBackdrop'),
    popoverMenu: document.getElementById('popoverMenu'),
    sheetBackdrop: document.getElementById('sheetBackdrop'),
    sheetContainer: document.getElementById('sheetContainer'),
    dialogBackdrop: document.getElementById('dialogBackdrop'),
    dialogBox: document.getElementById('dialogBox'),
    toast: document.getElementById('toast'),
    importFileInput: document.getElementById('importFileInput')
  };

  /* ----------------------------- SVG Icons ---------------------------------- */
  const ICONS = {
    banknote: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2.5"></rect><circle cx="12" cy="12" r="2.5"></circle><path d="M6 12h.01M18 12h.01"></path></svg>`,
    calendarClock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"></rect><line x1="8" y1="2" x2="8" y2="6"></line><line x1="16" y1="2" x2="16" y2="6"></line><line x1="3" y1="9" x2="21" y2="9"></line><circle cx="12" cy="15" r="2.5"></circle></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"></rect><line x1="8" y1="2" x2="8" y2="6"></line><line x1="16" y1="2" x2="16" y2="6"></line><line x1="3" y1="9" x2="21" y2="9"></line></svg>`,
    sealCheck: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clip-rule="evenodd"/></svg>`,
    arrowDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>`,
    tray: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>`,
    archive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="5" rx="1.5"></rect><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"></path><line x1="10" y1="12" x2="14" y2="12"></line></svg>`,
    ellipsis: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"></circle><circle cx="8.5" cy="12" r="1" fill="currentColor"></circle><circle cx="12" cy="12" r="1" fill="currentColor"></circle><circle cx="15.5" cy="12" r="1" fill="currentColor"></circle></svg>`,
    chevronsUpDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>`,
    check: `<svg class="popover-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.65" y1="16.65" x2="21" y2="21"></line></svg>`,
    closeX: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    dollar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 1.5 5 4.5a2.5 2.5 0 0 1-5 0"></path><line x1="12" y1="6.5" x2="12" y2="17.5"></line></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><line x1="3" y1="12" x2="21" y2="12"></line><path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"></path></svg>`,
    tap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v4"></path><path d="M14 10V4a2 2 0 0 0-4 0v6"></path><path d="M10 10.5V6a2 2 0 0 0-4 0v8"></path><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"></path></svg>`,
    upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    shareIos: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>`,
    plusCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>`
  };

  /* ----------------------------- Renderers ---------------------------------- */
  function updateChrome() {
    const titleMap = {
      home: t('app_title'),
      archive: t('tab_archive'),
      stats: t('tab_stats'),
      settings: t('tab_settings')
    };
    el.pageTitle.textContent = titleMap[state.activeTab] || t('app_title');
    document.title = t('app_title');

    el.homeToolbar.classList.toggle('hidden', state.activeTab !== 'home');
    el.filterDot.classList.toggle('hidden', state.home.selectedCategory === '__ALL__');

    // Bottom tab labels
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const tab = btn.dataset.tab;
      btn.classList.toggle('active', tab === state.activeTab);
      const span = btn.querySelector('span');
      if (span && span.dataset.i18n) {
        span.textContent = t(span.dataset.i18n);
      }
    });

    // Views visibility
    el.viewHome.classList.toggle('active', state.activeTab === 'home');
    el.viewArchive.classList.toggle('active', state.activeTab === 'archive');
    el.viewStats.classList.toggle('active', state.activeTab === 'stats');
    el.viewSettings.classList.toggle('active', state.activeTab === 'settings');

    // Floating Search FAB
    const showFab = state.activeTab === 'home' && state.settings.showSearchButton;
    el.fabSearch.classList.toggle('hidden', !showFab);
    el.fabSearch.innerHTML = state.home.showSearchBar ? ICONS.closeX : ICONS.search;
  }

  function getActiveItems() {
    return state.items.filter((i) => !i.isArchived);
  }

  function getHomeFilteredItems() {
    let list = getActiveItems();
    if (state.home.selectedCategory !== '__ALL__') {
      list = list.filter((i) => i.category === state.home.selectedCategory);
    }
    const q = state.home.searchText.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    switch (state.home.sortOption) {
      case 'priceDesc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'costPerUseAsc':
        sorted.sort((a, b) => getMetrics(a).costPerUse - getMetrics(b).costPerUse);
        break;
      case 'usageDesc':
        sorted.sort((a, b) => getMetrics(b).effectiveUsageCount - getMetrics(a).effectiveUsageCount);
        break;
      case 'newest':
      default:
        sorted.sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
        break;
    }
    return sorted;
  }

  function renderHome() {
    const filtered = getHomeFilteredItems();
    const totalAssets = filtered.reduce((acc, i) => acc + i.price, 0);
    const estDailyCost = filtered.reduce((acc, i) => acc + getMetrics(i).dailyCost, 0);

    let html = '';

    // Search Bar
    if (state.home.showSearchBar) {
      html += `
        <div class="search-capsule">
          ${ICONS.search}
          <input id="homeSearchInput" type="search" value="${escHtml(state.home.searchText)}" placeholder="${escHtml(t('search_placeholder'))}" autocomplete="off" />
          ${state.home.searchText ? `<button type="button" class="search-clear-btn" id="btnClearSearch" aria-label="清除搜尋">✕</button>` : ''}
        </div>
      `;
    }

    // Active Category Tag
    if (state.home.selectedCategory !== '__ALL__') {
      html += `
        <div class="active-filters-row">
          <span class="filter-tag">
            ${escHtml(state.home.selectedCategory)}
            <button type="button" id="btnClearCategory" aria-label="清除分類篩選">✕</button>
          </span>
        </div>
      `;
    }

    // Summary Card
    html += `
      <div class="washi-card">
        <div class="summary-grid">
          <div class="summary-col">
            <div class="summary-label">
              <span style="color: var(--accent-sage); display:inline-flex;">${ICONS.banknote}</span>
              <span>${escHtml(t('total_assets'))}</span>
            </div>
            <div class="summary-value">${escHtml(formatWhole(totalAssets))}</div>
          </div>
          <div class="summary-col">
            <div class="summary-label">
              <span style="color: var(--accent-oat); display:inline-flex;">${ICONS.calendarClock}</span>
              <span>${escHtml(t('daily_cost_est'))}</span>
            </div>
            <div class="summary-value">${escHtml(formatDecimal(estDailyCost))}</div>
          </div>
        </div>
      </div>
    `;

    // Items List or Empty State
    if (filtered.length === 0) {
      const hasAnyItems = getActiveItems().length > 0;
      html += `
        <div class="washi-card empty-card">
          <span style="color: var(--accent-oat); display:inline-flex;">${ICONS.tray}</span>
          <div class="empty-title">${escHtml(t('empty_home_title'))}</div>
          <div class="empty-sub">${escHtml(t('empty_home_sub'))}</div>
          ${
            !hasAnyItems
              ? `<div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:6px;">
                   <button type="button" class="empty-cta" id="btnEmptyAdd">${escHtml(t('add_first_item'))}</button>
                   <button type="button" class="chip-btn" style="padding:10px 18px;" id="btnLoadSample">${escHtml(t('load_sample'))}</button>
                 </div>`
              : ''
          }
        </div>
      `;
    } else {
      html += `<div class="item-list">`;
      for (const item of filtered) {
        const m = getMetrics(item);
        const showByPeriod =
          item.usageModeRaw === 'auto' && state.settings.homeDisplayModeRaw === 'perPeriod';
        const costText = showByPeriod
          ? `${formatDecimal(m.dailyCost)}${t('per_day')}`
          : `${formatDecimal(m.costPerUse)}${t('per_use')}`;
        const rightNum = showByPeriod
          ? m.daysOwned.toLocaleString('en-US')
          : m.effectiveUsageCount.toLocaleString('en-US');
        const rightLabel = showByPeriod ? t('days_owned') : t('usage_count');

        html += `
          <button type="button" class="item-row-card" data-item-id="${escHtml(item.id)}">
            <div class="item-icon-box" style="background-color: ${hexToRgba(item.colorHex, 0.28)};">
              ${escHtml(item.icon)}
            </div>
            <div class="item-info">
              <div class="item-title-line">
                <span class="item-name">${escHtml(item.name)}</span>
                ${m.isGoalReached ? `<span class="goal-badge">✓ ${escHtml(t('goal_reached_badge'))}</span>` : ''}
              </div>
              <div class="item-price">${escHtml(formatWhole(item.price))}</div>
              <div class="item-sub">${escHtml(costText)}</div>
            </div>
            <div class="item-metric">
              <div class="item-metric-num">${escHtml(rightNum)}</div>
              <div class="item-metric-label">${escHtml(rightLabel)}</div>
            </div>
          </button>
        `;
      }
      html += `</div>`;
    }

    el.viewHome.innerHTML = html;

    // Bind Home dynamic events
    const searchInput = document.getElementById('homeSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.home.searchText = e.target.value;
        const caret = e.target.selectionStart;
        renderHome();
        const nextInput = document.getElementById('homeSearchInput');
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(caret, caret); } catch (_) {}
        }
      });
    }
    const clearSearch = document.getElementById('btnClearSearch');
    if (clearSearch) {
      clearSearch.addEventListener('click', () => {
        state.home.searchText = '';
        renderHome();
        document.getElementById('homeSearchInput')?.focus();
      });
    }
    const clearCat = document.getElementById('btnClearCategory');
    if (clearCat) {
      clearCat.addEventListener('click', () => {
        state.home.selectedCategory = '__ALL__';
        renderAll();
      });
    }
    document.getElementById('btnEmptyAdd')?.addEventListener('click', () => openFormSheet(null));
    document.getElementById('btnLoadSample')?.addEventListener('click', loadSampleItems);

    el.viewHome.querySelectorAll('.item-row-card').forEach((card) => {
      card.addEventListener('click', () => openDetailSheet(card.dataset.itemId));
    });
  }

  function renderArchive() {
    const archived = state.items
      .filter((i) => i.isArchived)
      .sort((a, b) => new Date(b.archivedDate || 0) - new Date(a.archivedDate || 0));

    if (archived.length === 0) {
      el.viewArchive.innerHTML = `
        <div class="washi-card empty-card">
          <span style="color: var(--accent-slate); display:inline-flex;">${ICONS.archive}</span>
          <div class="empty-title">${escHtml(t('empty_archive_title'))}</div>
          <div class="empty-sub">${escHtml(t('empty_archive_sub'))}</div>
        </div>
      `;
      return;
    }

    let html = `<div class="item-list">`;
    for (const item of archived) {
      const m = getMetrics(item);
      html += `
        <div class="item-row-card" style="cursor: default;">
          <div class="item-icon-box sm" style="background-color: ${hexToRgba(item.colorHex, 0.25)};">
            ${escHtml(item.icon)}
          </div>
          <div class="item-info">
            <div class="item-name">${escHtml(item.name)}</div>
            <div class="item-sub">${escHtml(t('total_price_prefix'))} ${escHtml(formatWhole(item.price))} · ${escHtml(formatDecimal(m.costPerUse))}${escHtml(t('per_use'))}</div>
          </div>
          <button type="button" class="archive-menu-btn" data-archive-menu="${escHtml(item.id)}" aria-label="封存選項">
            ${ICONS.ellipsis}
          </button>
        </div>
      `;
    }
    html += `</div>`;
    el.viewArchive.innerHTML = html;

    el.viewArchive.querySelectorAll('[data-archive-menu]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.dataset.archiveMenu;
        const item = state.items.find((x) => x.id === itemId);
        if (!item) return;
        openPopover(btn, [
          {
            label: t('restore_home'),
            onClick: () => {
              item.isArchived = false;
              item.archivedDate = null;
              saveItems();
              renderAll();
              showToast(t('toast_restored'));
            }
          },
          {
            label: t('delete_forever'),
            danger: true,
            onClick: () => confirmDeleteItem(item)
          }
        ]);
      });
    });
  }

  function renderStats() {
    const active = getActiveItems();
    const monthlyUsageTotal = active.reduce((acc, i) => acc + getMetrics(i).currentMonthUsageCount, 0);
    const achievedGoalCount = active.filter((i) => getMetrics(i).isGoalReached).length;

    let lowestCostItem = null;
    let lowestCostVal = Infinity;
    for (const item of active) {
      const cpu = getMetrics(item).costPerUse;
      if (cpu < lowestCostVal) {
        lowestCostVal = cpu;
        lowestCostItem = item;
      }
    }

    const cats = Array.from(new Set(active.map((i) => i.category))).sort();
    if (state.stats.selectedCategory !== '__ALL__' && !cats.includes(state.stats.selectedCategory)) {
      state.stats.selectedCategory = '__ALL__';
    }

    const scopedItems =
      state.stats.selectedCategory === '__ALL__'
        ? active
        : active.filter((i) => i.category === state.stats.selectedCategory);
    const scopedTotal = scopedItems.reduce((acc, i) => acc + i.price, 0);

    const grouped = new Map();
    for (const item of scopedItems) {
      if (!grouped.has(item.category)) {
        grouped.set(item.category, { category: item.category, amount: 0, colorHex: item.colorHex });
      }
      grouped.get(item.category).amount += item.price;
    }
    const breakdown = Array.from(grouped.values())
      .map((row) => ({
        ...row,
        ratio: scopedTotal > 0 ? row.amount / scopedTotal : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    const selectedCatLabel =
      state.stats.selectedCategory === '__ALL__' ? t('all_categories') : state.stats.selectedCategory;

    let html = `
      <div class="washi-card">
        <div class="summary-grid">
          <div class="summary-col">
            <div class="summary-label">
              <span style="color: var(--accent-oat); display:inline-flex;">${ICONS.calendar}</span>
              <span>${escHtml(t('monthly_usage'))}</span>
            </div>
            <div class="summary-value">${monthlyUsageTotal.toLocaleString('en-US')}</div>
          </div>
          <div class="summary-col">
            <div class="summary-label">
              <span style="color: var(--accent-sage); display:inline-flex;">${ICONS.sealCheck}</span>
              <span>${escHtml(t('achieved_goals'))}</span>
            </div>
            <div class="summary-value">${achievedGoalCount === 0 ? '—' : achievedGoalCount}</div>
          </div>
        </div>
      </div>

      <div class="washi-card">
        <h2 class="card-section-title">
          <span style="color: var(--text-primary); display:inline-flex;">${ICONS.arrowDown}</span>
          <span>${escHtml(t('lowest_cost_title'))}</span>
        </h2>
        ${
          lowestCostItem
            ? `<button type="button" class="best-item-row" id="btnBestItem" data-item-id="${escHtml(lowestCostItem.id)}">
                 <div class="item-icon-box sm" style="background-color: ${hexToRgba(lowestCostItem.colorHex, 0.28)};">
                   ${escHtml(lowestCostItem.icon)}
                 </div>
                 <span class="best-item-name">${escHtml(lowestCostItem.name)}</span>
                 <span class="best-item-cost">${escHtml(formatDecimal(lowestCostVal))}</span>
               </button>`
            : `<div class="settings-desc" style="font-size:14px;">${escHtml(t('no_stats_yet'))}</div>`
        }
      </div>

      <div class="washi-card">
        <div class="stats-header-row">
          <div>
            <h2 class="card-section-title" style="margin:0;">${escHtml(t('category_breakdown'))}</h2>
            <div class="stats-total-sub">${escHtml(formatWhole(scopedTotal))}</div>
          </div>
          <button type="button" class="capsule-select-btn" id="btnStatsCategory">
            <span>${escHtml(selectedCatLabel)}</span>
            ${ICONS.chevronsUpDown}
          </button>
        </div>

        ${
          breakdown.length === 0
            ? `<div class="settings-desc" style="font-size:14px;">${escHtml(t('no_category_data'))}</div>`
            : `<div class="breakdown-list">
                ${breakdown
                  .map((row) => {
                    const pct = Math.round(row.ratio * 100);
                    return `
                      <div class="breakdown-row">
                        <div class="breakdown-cat">${escHtml(row.category)}</div>
                        <div class="breakdown-track">
                          <div class="breakdown-fill" style="width: ${Math.max(4, pct)}%; background-color: ${safeHex(row.colorHex)};"></div>
                        </div>
                        <div class="breakdown-val">
                          <span class="breakdown-amount">${escHtml(formatWhole(row.amount))}</span>
                          <span class="breakdown-pct">${pct}%</span>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </div>
    `;

    el.viewStats.innerHTML = html;

    document.getElementById('btnBestItem')?.addEventListener('click', (e) => {
      openDetailSheet(e.currentTarget.dataset.itemId);
    });

    document.getElementById('btnStatsCategory')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const options = [
        {
          label: t('all_categories'),
          checked: state.stats.selectedCategory === '__ALL__',
          onClick: () => {
            state.stats.selectedCategory = '__ALL__';
            renderStats();
          }
        },
        ...cats.map((c) => ({
          label: c,
          checked: state.stats.selectedCategory === c,
          onClick: () => {
            state.stats.selectedCategory = c;
            renderStats();
          }
        }))
      ];
      openPopover(e.currentTarget, options);
    });
  }

  function renderSettings() {
    const s = state.settings;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    el.viewSettings.innerHTML = `
      <div class="settings-section-header">${escHtml(t('sec_general'))}</div>
      <div class="washi-card pad-16">
        <div class="settings-row">
          <div class="icon-badge" style="background-color: var(--accent-slate);">${ICONS.dollar}</div>
          <label class="settings-label" for="selCurrency">${escHtml(t('default_currency'))}</label>
          <div class="settings-select-wrap">
            <select id="selCurrency" class="settings-select">
              ${SUPPORTED_CURRENCIES.map(
                (c) => `<option value="${c}" ${s.currencyCode === c ? 'selected' : ''}>${c}</option>`
              ).join('')}
            </select>
            <span class="settings-select-chevron">${ICONS.chevronsUpDown}</span>
          </div>
        </div>
        <div class="settings-divider"></div>
        <div class="settings-row">
          <div class="icon-badge" style="background-color: var(--accent-sage);">${ICONS.globe}</div>
          <label class="settings-label" for="selLanguage">${escHtml(t('app_language'))}</label>
          <div class="settings-select-wrap">
            <select id="selLanguage" class="settings-select">
              ${SUPPORTED_LANGUAGES.map(
                (l) => `<option value="${l}" ${s.appLanguage === l ? 'selected' : ''}>${l}</option>`
              ).join('')}
            </select>
            <span class="settings-select-chevron">${ICONS.chevronsUpDown}</span>
          </div>
        </div>
      </div>
      <div class="settings-footnote">${escHtml(t('lang_footnote'))}</div>

      <div class="settings-section-header">${escHtml(t('sec_items_display'))}</div>

      <div class="washi-card pad-16" style="display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; align-items:flex-start; gap:12px;">
          <div class="icon-badge" style="background-color: var(--accent-oat);">${ICONS.tap}</div>
          <div>
            <div class="settings-sub-title">${escHtml(t('default_usage_mode'))}</div>
            <div class="settings-desc">${escHtml(t('default_usage_desc'))}</div>
          </div>
        </div>
        <div class="segmented-control" id="segDefaultMode">
          <button type="button" class="segmented-option ${s.defaultUsageModeRaw === 'manual' ? 'active' : ''}" data-val="manual">${escHtml(t('mode_manual'))}</button>
          <button type="button" class="segmented-option ${s.defaultUsageModeRaw === 'auto' ? 'active' : ''}" data-val="auto">${escHtml(t('mode_auto'))}</button>
        </div>
        <div class="settings-desc" style="margin-top:-4px;">
          ${escHtml(s.defaultUsageModeRaw === 'auto' ? t('mode_auto_hint') : t('mode_manual_hint'))}
        </div>
      </div>

      <div class="washi-card pad-16" style="display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; align-items:flex-start; gap:12px;">
          <div class="icon-badge" style="background-color: var(--accent-slate);">${ICONS.calendar}</div>
          <div>
            <div class="settings-sub-title">${escHtml(t('home_display'))}</div>
            <div class="settings-desc">${escHtml(t('home_display_desc'))}</div>
          </div>
        </div>
        <div class="segmented-control" id="segHomeDisplay">
          <button type="button" class="segmented-option ${s.homeDisplayModeRaw === 'perUse' ? 'active' : ''}" data-val="perUse">${escHtml(t('display_per_use'))}</button>
          <button type="button" class="segmented-option ${s.homeDisplayModeRaw === 'perPeriod' ? 'active' : ''}" data-val="perPeriod">${escHtml(t('display_per_period'))}</button>
        </div>
        <div class="settings-desc" style="margin-top:-4px;">
          ${escHtml(
            s.homeDisplayModeRaw === 'perUse'
              ? t('example_per_use', getCurrencySymbol())
              : t('example_per_period', getCurrencySymbol())
          )}
        </div>
      </div>

      <div class="washi-card pad-16">
        <div class="settings-row" style="padding:0;">
          <div class="icon-badge" style="background-color: var(--accent-sage);">${ICONS.search}</div>
          <span class="settings-label">${escHtml(t('show_search_btn'))}</span>
          <label class="ios-switch">
            <input type="checkbox" id="chkShowSearch" ${s.showSearchButton ? 'checked' : ''} />
            <span class="ios-switch-slider"></span>
          </label>
        </div>
      </div>

      <div class="settings-section-header">${escHtml(t('sec_backup'))}</div>
      <div class="washi-card pad-16">
        <button type="button" class="settings-row" id="btnExport">
          <div class="icon-badge" style="background-color: var(--accent-oat);">${ICONS.upload}</div>
          <span class="settings-label">${escHtml(t('export_btn'))}</span>
        </button>
        <div class="settings-divider"></div>
        <button type="button" class="settings-row" id="btnImport">
          <div class="icon-badge" style="background-color: var(--accent-slate);">${ICONS.download}</div>
          <span class="settings-label">${escHtml(t('import_btn'))}</span>
        </button>
      </div>
      <div class="settings-footnote">${escHtml(t('backup_footnote'))}</div>

      ${
        !isStandalone
          ? `<div class="washi-card pad-16 pwa-tip-card">
               <div style="display:flex; align-items:center; gap:10px;">
                 <div class="icon-badge" style="background-color: var(--accent-lavender);">${ICONS.shareIos}</div>
                 <div class="settings-sub-title">${escHtml(t('pwa_tip_title'))}</div>
               </div>
               <div class="settings-desc" style="margin-top:0;">${escHtml(t('pwa_tip_desc'))}</div>
             </div>`
          : ''
      }
    `;

    // Bind Settings controls
    document.getElementById('selCurrency')?.addEventListener('change', (e) => {
      state.settings.currencyCode = e.target.value;
      saveSettings();
      renderAll();
    });

    document.getElementById('selLanguage')?.addEventListener('change', (e) => {
      state.settings.appLanguage = e.target.value;
      saveSettings();
      renderAll();
    });

    document.querySelectorAll('#segDefaultMode .segmented-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.defaultUsageModeRaw = btn.dataset.val;
        saveSettings();
        renderSettings();
      });
    });

    document.querySelectorAll('#segHomeDisplay .segmented-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.homeDisplayModeRaw = btn.dataset.val;
        saveSettings();
        renderAll();
      });
    });

    document.getElementById('chkShowSearch')?.addEventListener('change', (e) => {
      state.settings.showSearchButton = e.target.checked;
      if (!e.target.checked) {
        state.home.showSearchBar = false;
        state.home.searchText = '';
      }
      saveSettings();
      renderAll();
    });

    document.getElementById('btnExport')?.addEventListener('click', exportBackup);
    document.getElementById('btnImport')?.addEventListener('click', () => {
      el.importFileInput.value = '';
      el.importFileInput.click();
    });
  }

  function renderAll() {
    updateChrome();
    renderHome();
    renderArchive();
    renderStats();
    renderSettings();
  }

  /* ----------------------------- Popover Menu ------------------------------- */
  function openPopover(anchorEl, items) {
    const rect = anchorEl.getBoundingClientRect();
    el.popoverMenu.innerHTML = items
      .map(
        (item, idx) => `
          <button type="button" class="popover-item ${item.danger ? 'danger' : ''}" data-pop-idx="${idx}">
            <span>${escHtml(item.label)}</span>
            ${item.checked ? ICONS.check : ''}
          </button>
        `
      )
      .join('');

    el.popoverBackdrop.classList.remove('hidden');
    el.popoverMenu.classList.remove('hidden');

    // Position near anchor while keeping inside viewport
    const menuRect = el.popoverMenu.getBoundingClientRect();
    let left = rect.right - menuRect.width;
    if (left < 12) left = 12;
    if (left + menuRect.width > window.innerWidth - 12) {
      left = window.innerWidth - menuRect.width - 12;
    }
    let top = rect.bottom + 8;
    if (top + menuRect.height > window.innerHeight - 16) {
      top = Math.max(16, rect.top - menuRect.height - 8);
    }

    el.popoverMenu.style.left = `${left}px`;
    el.popoverMenu.style.top = `${top}px`;

    el.popoverMenu.querySelectorAll('.popover-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.popIdx);
        closePopover();
        items[idx]?.onClick?.();
      });
    });
  }

  function closePopover() {
    el.popoverBackdrop.classList.add('hidden');
    el.popoverMenu.classList.add('hidden');
  }

  /* ----------------------------- Sheets ------------------------------------- */
  function openDetailSheet(itemId) {
    const item = state.items.find((x) => x.id === itemId);
    if (!item) return;
    state.sheet = { type: 'detail', itemId };
    renderDetailSheet(item);
    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');
  }

  function renderDetailSheet(item) {
    const m = getMetrics(item);
    el.sheetContainer.innerHTML = `
      <div class="sheet-header">
        <button type="button" class="sheet-action-btn" id="btnSheetClose">${escHtml(t('close'))}</button>
        <h2 class="sheet-title">${escHtml(t('detail_title'))}</h2>
        <button type="button" class="sheet-action-btn primary" id="btnSheetEdit">${escHtml(t('edit'))}</button>
      </div>
      <div class="sheet-body">
        <div class="washi-card detail-hero">
          <div class="item-icon-box lg" style="background-color: ${hexToRgba(item.colorHex, 0.32)};">
            ${escHtml(item.icon)}
          </div>
          <h3 class="detail-name">${escHtml(item.name)}</h3>
          <div class="detail-pills">
            <span class="detail-pill">${escHtml(item.category)}</span>
            ${m.isGoalReached ? `<span class="detail-pill reached">✓ ${escHtml(t('goal_reached_badge'))}</span>` : ''}
          </div>
        </div>

        <div class="metrics-3col">
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(t('metric_price'))}</span>
            <span class="metric-box-val">${escHtml(formatWhole(item.price))}</span>
          </div>
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(t('metric_cost_use'))}</span>
            <span class="metric-box-val">${escHtml(formatDecimal(m.costPerUse))}</span>
          </div>
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(t('metric_daily'))}</span>
            <span class="metric-box-val">${escHtml(formatDecimal(m.dailyCost))}</span>
          </div>
        </div>

        <div class="washi-card pad-16 detail-meta-list">
          <div class="detail-meta-row">
            <span>${escHtml(t('meta_purchase_date'))}</span>
            <strong>${escHtml(formatDisplayDate(item.purchaseDate))}</strong>
          </div>
          <div class="detail-meta-row">
            <span>${escHtml(t('meta_days_owned'))}</span>
            <strong>${m.daysOwned.toLocaleString('en-US')} ${escHtml(t('days_unit'))}</strong>
          </div>
          <div class="detail-meta-row">
            <span>${escHtml(t('meta_usage_mode'))}</span>
            <strong>${escHtml(item.usageModeRaw === 'manual' ? t('mode_manual') : t('mode_auto'))}</strong>
          </div>
          <div class="detail-meta-row">
            <span>${escHtml(t('meta_effective_uses'))}</span>
            <strong>${m.effectiveUsageCount.toLocaleString('en-US')} ${escHtml(t('times_unit'))}</strong>
          </div>
          ${
            item.targetCostPerUse
              ? `<div class="detail-meta-row">
                   <span>${escHtml(t('meta_target_cost'))}</span>
                   <strong>${escHtml(formatDecimal(item.targetCostPerUse))}${escHtml(t('per_use'))}</strong>
                 </div>`
              : ''
          }
        </div>

        ${
          item.usageModeRaw === 'manual'
            ? `<div class="manual-action-row">
                 <button type="button" class="btn-record-use" id="btnRecordUse" style="background-color: ${safeHex(item.colorHex)};">
                   <span style="width:20px; height:20px; display:inline-flex;">${ICONS.plusCircle}</span>
                   <span>${escHtml(t('record_use_btn', item.manualCount))}</span>
                 </button>
                 ${
                   item.manualCount > 0
                     ? `<button type="button" class="btn-undo-use" id="btnUndoUse" aria-label="減少一次">−1</button>`
                     : ''
                 }
               </div>`
            : ''
        }

        <button type="button" class="btn-secondary-full" id="btnArchiveItem">
          <span style="width:18px; height:18px; display:inline-flex;">${ICONS.archive}</span>
          <span>${escHtml(t('archive_item'))}</span>
        </button>

        <button type="button" class="btn-danger-text" id="btnDeleteItem">
          ${escHtml(t('delete_item'))}
        </button>
      </div>
    `;

    document.getElementById('btnSheetClose')?.addEventListener('click', closeSheet);
    document.getElementById('btnSheetEdit')?.addEventListener('click', () => openFormSheet(item.id));

    document.getElementById('btnRecordUse')?.addEventListener('click', () => {
      item.manualCount += 1;
      item.usageLogs.push(new Date().toISOString());
      saveItems();
      renderAll();
      renderDetailSheet(item);
      showToast(t('toast_recorded'));
    });

    document.getElementById('btnUndoUse')?.addEventListener('click', () => {
      if (item.manualCount > 0) {
        item.manualCount -= 1;
        if (item.usageLogs.length > 0) item.usageLogs.pop();
        saveItems();
        renderAll();
        renderDetailSheet(item);
        showToast(t('toast_undone'));
      }
    });

    document.getElementById('btnArchiveItem')?.addEventListener('click', () => {
      item.isArchived = true;
      item.archivedDate = new Date().toISOString();
      saveItems();
      closeSheet();
      renderAll();
      showToast(t('toast_archived'));
    });

    document.getElementById('btnDeleteItem')?.addEventListener('click', () => {
      confirmDeleteItem(item, true);
    });
  }

  function openFormSheet(itemId) {
    const existing = itemId ? state.items.find((x) => x.id === itemId) : null;
    state.sheet = { type: 'form', itemId: existing ? existing.id : null };

    const draft = existing
      ? {
          name: existing.name,
          priceText: String(existing.price),
          category: existing.category,
          icon: existing.icon,
          colorHex: existing.colorHex,
          purchaseDate: toDateInputValue(existing.purchaseDate),
          usageModeRaw: existing.usageModeRaw,
          manualCount: existing.manualCount,
          autoUsesPerWeek: existing.autoUsesPerWeek,
          targetCostText: existing.targetCostPerUse ? String(existing.targetCostPerUse) : ''
        }
      : {
          name: '',
          priceText: '',
          category: '3C',
          icon: '📱',
          colorHex: '#A8BAC2',
          purchaseDate: toDateInputValue(new Date().toISOString()),
          usageModeRaw: state.settings.defaultUsageModeRaw,
          manualCount: 1,
          autoUsesPerWeek: 7,
          targetCostText: ''
        };

    const renderForm = () => {
      const selectedSwatch =
        ALL_SWATCHES.find((sw) => sw.hex.toLowerCase() === draft.colorHex.toLowerCase()) || ALL_SWATCHES[3];
      const canSave = draft.name.trim().length > 0 && Number(draft.priceText) > 0;

      el.sheetContainer.innerHTML = `
        <div class="sheet-header">
          <button type="button" class="sheet-action-btn" id="btnFormCancel">${escHtml(t('cancel'))}</button>
          <h2 class="sheet-title">${escHtml(existing ? t('form_edit_title') : t('form_add_title'))}</h2>
          <button type="button" class="sheet-action-btn primary" id="btnFormSave" ${canSave ? '' : 'disabled'}>${escHtml(t('save'))}</button>
        </div>
        <div class="sheet-body">
          <div class="form-section-title">${escHtml(t('sec_basic'))}</div>
          <div class="washi-card pad-16 form-group">
            <div class="form-field">
              <label for="inpName">${escHtml(t('field_name'))}</label>
              <input id="inpName" class="form-input" type="text" value="${escHtml(draft.name)}" placeholder="${escHtml(t('field_name_ph'))}" />
            </div>
            <div class="form-field">
              <label for="inpPrice">${escHtml(t('field_price'))} (${escHtml(state.settings.currencyCode)})</label>
              <input id="inpPrice" class="form-input" type="number" inputmode="decimal" min="0" step="any" value="${escHtml(draft.priceText)}" placeholder="${escHtml(t('field_price_ph'))}" />
            </div>
            <div class="form-field">
              <label for="inpDate">${escHtml(t('field_date'))}</label>
              <input id="inpDate" class="form-input" type="date" value="${escHtml(draft.purchaseDate)}" />
            </div>
          </div>

          <div class="form-section-title">${escHtml(t('sec_cat_icon'))}</div>
          <div class="washi-card pad-16 form-group">
            <div class="chip-scroll">
              ${QUICK_CATEGORIES.map((cat) => {
                const active = draft.category === cat;
                const bg = active ? `background-color: ${hexToRgba(draft.colorHex, 0.48)}; font-weight: 600;` : '';
                return `<button type="button" class="chip-btn" data-quick-cat="${escHtml(cat)}" style="${bg}">${escHtml(cat)}</button>`;
              }).join('')}
            </div>
            <div class="form-field">
              <label for="inpCategory">${escHtml(t('field_custom_cat'))}</label>
              <input id="inpCategory" class="form-input" type="text" value="${escHtml(draft.category)}" />
            </div>
            <div class="chip-scroll">
              ${QUICK_ICONS.map((emoji) => {
                const active = draft.icon === emoji;
                const bg = active ? `background-color: ${hexToRgba(draft.colorHex, 0.45)};` : '';
                return `<button type="button" class="emoji-btn" data-quick-icon="${escHtml(emoji)}" style="${bg}">${escHtml(emoji)}</button>`;
              }).join('')}
            </div>
            <div class="form-field">
              <label for="inpIcon">${escHtml(t('field_custom_icon'))}</label>
              <input id="inpIcon" class="form-input" type="text" maxlength="4" value="${escHtml(draft.icon)}" />
            </div>
          </div>

          <div class="form-section-title">${escHtml(t('sec_color'))}</div>
          <div class="washi-card pad-16">
            <div class="swatch-header">
              <span>${escHtml(selectedSwatch.family)}</span>
              <span class="swatch-selected-pill">
                <span class="swatch-dot-mini" style="background-color: ${safeHex(draft.colorHex)};"></span>
                <span>${escHtml(selectedSwatch.name)}</span>
              </span>
            </div>
            <div class="swatch-grid">
              ${ALL_SWATCHES.map((sw) => {
                const isSel = sw.hex.toLowerCase() === draft.colorHex.toLowerCase();
                return `<button type="button" class="swatch-btn ${isSel ? 'selected' : ''}" data-swatch="${sw.hex}" style="background-color: ${sw.hex};" title="${escHtml(sw.name)}" aria-label="${escHtml(sw.name)}"></button>`;
              }).join('')}
            </div>
          </div>

          <div class="form-section-title">${escHtml(t('sec_calc_goal'))}</div>
          <div class="washi-card pad-16 form-group">
            <div class="segmented-control" id="segFormMode">
              <button type="button" class="segmented-option ${draft.usageModeRaw === 'manual' ? 'active' : ''}" data-mode="manual">${escHtml(t('mode_manual'))}</button>
              <button type="button" class="segmented-option ${draft.usageModeRaw === 'auto' ? 'active' : ''}" data-mode="auto">${escHtml(t('mode_auto'))}</button>
            </div>

            ${
              draft.usageModeRaw === 'manual'
                ? `<div class="stepper-row">
                     <span style="font-size:14px; font-weight:500;">${escHtml(t('field_manual_count'))}</span>
                     <div class="stepper-controls">
                       <button type="button" class="stepper-btn" id="btnStepMinus">−</button>
                       <span class="stepper-val" id="stepperVal">${draft.manualCount}</span>
                       <button type="button" class="stepper-btn" id="btnStepPlus">+</button>
                     </div>
                   </div>`
                : `<div class="form-field">
                     <label id="lblAutoFreq">${escHtml(t('field_auto_freq', Math.round(draft.autoUsesPerWeek)))}</label>
                     <input id="inpFreq" class="range-slider" type="range" min="1" max="21" step="1" value="${Math.round(draft.autoUsesPerWeek)}" style="accent-color: ${safeHex(draft.colorHex)};" />
                   </div>`
            }

            <div class="form-field">
              <label for="inpTarget">${escHtml(t('field_target'))}</label>
              <input id="inpTarget" class="form-input" type="number" inputmode="decimal" min="0" step="any" value="${escHtml(draft.targetCostText)}" placeholder="${escHtml(t('field_target_ph'))}" />
            </div>
          </div>
        </div>
      `;

      const updateSaveDisabled = () => {
        const btn = document.getElementById('btnFormSave');
        if (btn) btn.disabled = !(draft.name.trim().length > 0 && Number(draft.priceText) > 0);
      };

      document.getElementById('btnFormCancel')?.addEventListener('click', closeSheet);
      document.getElementById('btnFormSave')?.addEventListener('click', () => {
        const price = Number(draft.priceText);
        if (!draft.name.trim() || !(price > 0)) return;
        const targetNum = Number(draft.targetCostText);
        const target = draft.targetCostText.trim() !== '' && targetNum > 0 ? targetNum : null;
        const cleanCategory = draft.category.trim() || t('uncategorized');
        const cleanIcon = draft.icon.trim() || '📦';

        if (existing) {
          existing.name = draft.name.trim();
          existing.price = price;
          existing.category = cleanCategory;
          existing.icon = cleanIcon;
          existing.colorHex = safeHex(draft.colorHex);
          existing.purchaseDate = fromDateInputValue(draft.purchaseDate);
          existing.usageModeRaw = draft.usageModeRaw;
          existing.manualCount = draft.manualCount;
          existing.autoUsesPerWeek = draft.autoUsesPerWeek;
          existing.targetCostPerUse = target;
        } else {
          const newItem = {
            id: generateUUID(),
            name: draft.name.trim(),
            price,
            category: cleanCategory,
            icon: cleanIcon,
            colorHex: safeHex(draft.colorHex),
            purchaseDate: fromDateInputValue(draft.purchaseDate),
            usageModeRaw: draft.usageModeRaw,
            manualCount: draft.manualCount,
            autoUsesPerWeek: draft.autoUsesPerWeek,
            targetCostPerUse: target,
            isArchived: false,
            archivedDate: null,
            usageLogs: draft.usageModeRaw === 'manual' && draft.manualCount > 0 ? [new Date().toISOString()] : []
          };
          state.items.unshift(newItem);
        }

        saveItems();
        closeSheet();
        renderAll();
      });

      document.getElementById('inpName')?.addEventListener('input', (e) => {
        draft.name = e.target.value;
        updateSaveDisabled();
      });
      document.getElementById('inpPrice')?.addEventListener('input', (e) => {
        draft.priceText = e.target.value;
        updateSaveDisabled();
      });
      document.getElementById('inpDate')?.addEventListener('change', (e) => {
        draft.purchaseDate = e.target.value;
      });
      document.getElementById('inpCategory')?.addEventListener('input', (e) => {
        draft.category = e.target.value;
      });
      document.getElementById('inpIcon')?.addEventListener('input', (e) => {
        draft.icon = e.target.value;
      });
      document.getElementById('inpTarget')?.addEventListener('input', (e) => {
        draft.targetCostText = e.target.value;
      });

      el.sheetContainer.querySelectorAll('[data-quick-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          draft.category = btn.dataset.quickCat;
          renderForm();
        });
      });

      el.sheetContainer.querySelectorAll('[data-quick-icon]').forEach((btn) => {
        btn.addEventListener('click', () => {
          draft.icon = btn.dataset.quickIcon;
          renderForm();
        });
      });

      el.sheetContainer.querySelectorAll('[data-swatch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          draft.colorHex = btn.dataset.swatch;
          renderForm();
        });
      });

      el.sheetContainer.querySelectorAll('#segFormMode .segmented-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          draft.usageModeRaw = btn.dataset.mode;
          renderForm();
        });
      });

      document.getElementById('btnStepMinus')?.addEventListener('click', () => {
        draft.manualCount = Math.max(0, draft.manualCount - 1);
        document.getElementById('stepperVal').textContent = draft.manualCount;
      });

      document.getElementById('btnStepPlus')?.addEventListener('click', () => {
        draft.manualCount = Math.min(99999, draft.manualCount + 1);
        document.getElementById('stepperVal').textContent = draft.manualCount;
      });

      document.getElementById('inpFreq')?.addEventListener('input', (e) => {
        draft.autoUsesPerWeek = Number(e.target.value);
        const lbl = document.getElementById('lblAutoFreq');
        if (lbl) lbl.textContent = t('field_auto_freq', Math.round(draft.autoUsesPerWeek));
      });
    };

    renderForm();
    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');
  }

  function closeSheet() {
    state.sheet = null;
    el.sheetBackdrop.classList.add('hidden');
    el.sheetContainer.classList.add('hidden');
  }

  /* ----------------------------- Dialogs & Toast ---------------------------- */
  function showDialog({ title, message, confirmLabel, cancelLabel, danger, onConfirm }) {
    el.dialogBox.innerHTML = `
      <h3 class="dialog-title">${escHtml(title)}</h3>
      <p class="dialog-msg">${escHtml(message)}</p>
      <div class="dialog-actions">
        ${cancelLabel ? `<button type="button" class="dialog-btn" id="dlgCancel">${escHtml(cancelLabel)}</button>` : ''}
        <button type="button" class="dialog-btn ${danger ? 'danger' : 'primary'}" id="dlgConfirm">${escHtml(confirmLabel || t('confirm_ok'))}</button>
      </div>
    `;
    el.dialogBackdrop.classList.remove('hidden');

    document.getElementById('dlgCancel')?.addEventListener('click', closeDialog);
    document.getElementById('dlgConfirm')?.addEventListener('click', () => {
      closeDialog();
      onConfirm?.();
    });
  }

  function closeDialog() {
    el.dialogBackdrop.classList.add('hidden');
  }

  function confirmDeleteItem(item, shouldCloseSheet = false) {
    showDialog({
      title: t('confirm_delete_title'),
      message: t('confirm_delete_msg', item.name),
      cancelLabel: t('cancel'),
      confirmLabel: t('delete_forever'),
      danger: true,
      onConfirm: () => {
        state.items = state.items.filter((x) => x.id !== item.id);
        saveItems();
        if (shouldCloseSheet) closeSheet();
        renderAll();
        showToast(t('toast_deleted'));
      }
    });
  }

  let toastTimer = null;
  function showToast(message) {
    clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 2200);
  }

  /* ----------------------------- JSON Export / Import ----------------------- */
  function exportBackup() {
    const json = JSON.stringify(state.items, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const filename = `物帳本備份-${toDateInputValue(new Date().toISOString())}.json`;

    // Prefer native download (works cleanly in modern iOS Safari & desktop browsers)
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('export_done'));
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!Array.isArray(parsed)) throw new Error('Expected JSON array');
        const existingIDs = new Set(state.items.map((x) => x.id));
        let addedCount = 0;
        for (const raw of parsed) {
          if (!raw || typeof raw !== 'object' || !raw.name) continue;
          const normalized = normalizeItem(raw);
          if (!existingIDs.has(normalized.id)) {
            state.items.push(normalized);
            existingIDs.add(normalized.id);
            addedCount += 1;
          }
        }
        saveItems();
        renderAll();
        showDialog({
          title: t('backup_dialog_title'),
          message: t('import_success', addedCount),
          confirmLabel: t('confirm_ok')
        });
      } catch (_) {
        showDialog({
          title: t('backup_dialog_title'),
          message: t('import_error'),
          confirmLabel: t('confirm_ok')
        });
      }
    };
    reader.readAsText(file);
  }

  /* ----------------------------- Global Listeners --------------------------- */
  function initListeners() {
    // Bottom Tab Navigation
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab;
        closePopover();
        renderAll();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });

    // Home Toolbar: Add
    el.btnAdd.addEventListener('click', () => {
      closePopover();
      openFormSheet(null);
    });

    // Home Toolbar: Category Filter
    el.btnFilter.addEventListener('click', (e) => {
      e.stopPropagation();
      const cats = Array.from(new Set(getActiveItems().map((i) => i.category))).sort();
      const options = [
        {
          label: t('all_categories'),
          checked: state.home.selectedCategory === '__ALL__',
          onClick: () => {
            state.home.selectedCategory = '__ALL__';
            renderAll();
          }
        },
        ...cats.map((c) => ({
          label: c,
          checked: state.home.selectedCategory === c,
          onClick: () => {
            state.home.selectedCategory = c;
            renderAll();
          }
        }))
      ];
      openPopover(el.btnFilter, options);
    });

    // Home Toolbar: Sort
    el.btnSort.addEventListener('click', (e) => {
      e.stopPropagation();
      const sortKeys = ['newest', 'priceDesc', 'costPerUseAsc', 'usageDesc'];
      openPopover(
        el.btnSort,
        sortKeys.map((key) => ({
          label: t(`sort_${key}`),
          checked: state.home.sortOption === key,
          onClick: () => {
            state.home.sortOption = key;
            renderHome();
          }
        }))
      );
    });

    // Floating Search FAB
    el.fabSearch.addEventListener('click', () => {
      state.home.showSearchBar = !state.home.showSearchBar;
      if (!state.home.showSearchBar) {
        state.home.searchText = '';
      }
      updateChrome();
      renderHome();
      if (state.home.showSearchBar) {
        document.getElementById('homeSearchInput')?.focus();
      }
    });

    // Backdrops
    el.popoverBackdrop.addEventListener('click', closePopover);
    el.sheetBackdrop.addEventListener('click', closeSheet);
    el.dialogBackdrop.addEventListener('click', (e) => {
      if (e.target === el.dialogBackdrop) closeDialog();
    });

    // File Import
    el.importFileInput.addEventListener('change', (e) => {
      handleImportFile(e.target.files?.[0]);
    });

    // Escape key convenience on desktop
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closePopover();
        closeDialog();
        closeSheet();
      }
    });
  }

  /* ----------------------------- Service Worker ----------------------------- */
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  /* ----------------------------- Boot --------------------------------------- */
  loadState();
  initListeners();
  renderAll();
  registerServiceWorker();
})();
