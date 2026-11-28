/* ==========================================================================
   物帳本 (ItemLedger) PWA v1.5
   - Daily-cost Item Ledger (per-day unit only)
   - Independent Subscriptions Ledger (separate storage & stats)
   - Network-First SW + Independent version.json Update Checker
   ========================================================================== */

(() => {
  'use strict';

  /* ----------------------------- App Version -------------------------------- */
  const APP_VERSION = '1.6';
  const APP_UPDATED_AT = '2026-11-28T22:48:00+08:00';

  // Clean forced-reload query params from address bar on load
  try {
    const curUrl = new URL(window.location.href);
    if (curUrl.searchParams.has('_refresh') || curUrl.searchParams.has('t')) {
      curUrl.searchParams.delete('_refresh');
      curUrl.searchParams.delete('t');
      const cleanUrl = curUrl.pathname + (curUrl.searchParams.toString() ? '?' + curUrl.searchParams.toString() : '') + curUrl.hash;
      window.history.replaceState(null, '', cleanUrl);
    }
  } catch (_) {}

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

  const ITEM_CATEGORIES = ['3C', '家電', '服飾', '包袋', '文具', '運動', '生活'];
  const ITEM_ICONS = ['📱', '✏️', '💻', '🎧', '📷', '⌚️', '🎒', '👟', '☕️', '📚', '🛋️', '🚲'];

  const SUB_CATEGORIES = ['影音', '雲端', '音樂', 'AI', '軟體', '會員', '生活'];
  const SUB_ICONS = ['📺', '☁️', '🎵', '🤖', '📱', '📰', '🎮', '💳', '✨', '🛡️', '📦', '🏋️'];
  const BILLING_CYCLES = ['weekly', 'monthly', 'quarterly', 'yearly'];

  const SUPPORTED_CURRENCIES = ['TWD', 'USD', 'JPY', 'HKD', 'CNY', 'EUR'];
  const SUPPORTED_LANGUAGES = ['繁體中文', '簡體中文', 'English'];

  /* ----------------------------- Translations ------------------------------- */
  const I18N = {
    '繁體中文': {
      app_title: '物帳本',
      tab_home: '首頁',
      tab_subs: '訂閱',
      tab_stats: '數據統計',
      tab_settings: '設定',
      all_categories: '全部分類',
      sort_newest: '最新加入',
      sort_priceDesc: '金額由高到低',
      sort_dailyCostAsc: '每日成本最低',
      sort_daysOwnedDesc: '持有天數最多',
      sub_sort_renewalAsc: '下次扣款最近',
      sub_sort_monthlyDesc: '每月費用由高到低',
      sub_sort_newest: '最新加入',
      search_placeholder: '搜尋物品或分類',
      sub_search_placeholder: '搜尋訂閱名稱、分類或備註',
      total_assets: '總資產',
      daily_cost_est: '預計每日成本',
      per_day: '/天',
      per_month: '/月',
      per_year: '/年',
      per_week: '/週',
      per_quarter: '/季',
      days_owned: '持有天數',
      goal_reached_badge: '已達標',
      empty_home_title: '目前沒有物品紀錄',
      empty_home_sub: '點擊右上角「+」新增你的第一件物品',
      add_first_item: '新增物品',
      load_sample: '載入範例物品',
      // Subscriptions
      sub_monthly_total: '每月預估支出',
      sub_yearly_total: '每年預估支出',
      sub_empty_title: '目前沒有訂閱紀錄',
      sub_empty_sub: '獨立記錄各項固定訂閱服務，與物品帳本分開計算',
      sub_add_btn: '新增訂閱',
      sub_load_sample: '載入範例訂閱',
      sub_paused: '已暫停',
      sub_active: '進行中',
      sub_due_today: '今日扣款',
      sub_due_in: (d) => `${d} 天後扣款`,
      cycle_weekly: '每週',
      cycle_monthly: '每月',
      cycle_quarterly: '每季',
      cycle_yearly: '每年',
      sub_detail_title: '訂閱詳情',
      sub_form_add: '新增訂閱',
      sub_form_edit: '編輯訂閱',
      sub_field_name: '訂閱名稱',
      sub_field_name_ph: '例：iCloud+ 200GB',
      sub_field_price: '每期費用',
      sub_field_cycle: '扣款週期',
      sub_field_next_date: '下次扣款日',
      sub_field_note: '備註（選填）',
      sub_field_note_ph: '例：信用卡自動扣款、家庭方案',
      sub_field_active: '目前訂閱狀態',
      sub_metric_cycle: '每期費用',
      sub_metric_monthly: '換算每月',
      sub_metric_daily: '換算每日',
      sub_meta_cycle: '扣款週期',
      sub_meta_next: '下次扣款日',
      sub_meta_yearly: '換算每年',
      sub_meta_note: '備註',
      sub_pause_action: '暫停此訂閱',
      sub_resume_action: '恢復訂閱',
      sub_delete_action: '刪除訂閱',
      sub_confirm_delete_title: '刪除訂閱',
      sub_confirm_delete_msg: (name) => `確定要永久刪除訂閱「${name}」嗎？此操作無法復原。`,
      toast_sub_paused: '已暫停訂閱',
      toast_sub_resumed: '已恢復訂閱',
      toast_sub_deleted: '已刪除訂閱',
      toast_sub_sample_loaded: '已載入 3 筆範例訂閱',
      // Stats (Items only)
      total_items_count: '持有物品數',
      achieved_goals: '已達成目標',
      lowest_daily_title: '每日成本最低',
      no_stats_yet: '尚無統計資料',
      category_breakdown: '資產分類統計',
      no_category_data: '尚無分類資料',
      // Settings
      sec_general: '一般',
      default_currency: '預設貨幣',
      app_language: '應用語言',
      lang_footnote: '切換語言後將立即套用至目前介面。',
      sec_display: '介面顯示',
      show_search_btn: '顯示搜尋按鈕',
      sec_backup: '資料備份',
      export_btn: '匯出',
      import_btn: '匯入',
      backup_footnote: '將物品紀錄與訂閱紀錄一併匯出為 JSON 備份檔。匯入只會新增新紀錄，不會覆寫已有資料。',
      sec_update: '版本與更新',
      check_update_btn: '檢查更新',
      checking_update: '正在檢查更新...',
      update_found_toast: (v) => `發現新版 v${v}，正在更新...`,
      update_latest_toast: (v) => `目前已是最新版本（v${v}）`,
      update_failed_toast: '無法連線檢查更新，請確認網路狀態。',
      update_footnote: '透過獨立版本檔直接向伺服器確認最新版，發現新版時會自動清除快取並重新載入。',
      pwa_tip_title: '安裝到 iPhone 主畫面',
      pwa_tip_desc: '在 Safari 點擊下方「分享」按鈕，選擇「加入主畫面」，即可像原生 App 一樣全螢幕離線使用。',
      // Item Form & Detail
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
      sec_goal: '目標設定',
      field_target_daily: '目標每日成本（選填，達標計入統計）',
      field_target_ph: '例：10.00',
      detail_title: '物品詳情',
      metric_price: '購入金額',
      metric_daily: '每日成本',
      metric_days: '持有天數',
      meta_purchase_date: '購入日期',
      meta_target_daily: '目標每日成本',
      meta_goal_remain: '達標預估',
      goal_remain_days: (d) => `再持有 ${d} 天達標`,
      days_unit: '天',
      items_unit: '件',
      delete_item: '刪除物品',
      confirm_delete_title: '刪除物品',
      confirm_delete_msg: (name) => `確定要永久刪除「${name}」嗎？此操作無法復原。`,
      confirm_ok: '確定',
      backup_dialog_title: '資料備份',
      export_done: '已匯出備份檔案',
      import_success: (ni, ns) => `已成功匯入 ${ni} 筆物品與 ${ns} 筆訂閱。`,
      import_error: '匯入失敗：檔案格式不正確。',
      toast_deleted: '已刪除物品',
      toast_sample_loaded: '已載入 4 筆範例物品',
      uncategorized: '未分類'
    },
    '簡體中文': {
      app_title: '物账本',
      tab_home: '首页',
      tab_subs: '订阅',
      tab_stats: '数据统计',
      tab_settings: '设置',
      all_categories: '全部分类',
      sort_newest: '最新加入',
      sort_priceDesc: '金额由高到低',
      sort_dailyCostAsc: '每日成本最低',
      sort_daysOwnedDesc: '持有天数最多',
      sub_sort_renewalAsc: '下次扣款最近',
      sub_sort_monthlyDesc: '每月费用由高到低',
      sub_sort_newest: '最新加入',
      search_placeholder: '搜索物品或分类',
      sub_search_placeholder: '搜索订阅名称、分类或备注',
      total_assets: '总资产',
      daily_cost_est: '预计每日成本',
      per_day: '/天',
      per_month: '/月',
      per_year: '/年',
      per_week: '/周',
      per_quarter: '/季',
      days_owned: '持有天数',
      goal_reached_badge: '已达标',
      empty_home_title: '目前没有物品记录',
      empty_home_sub: '点击右上角“+”添加你的第一件物品',
      add_first_item: '添加物品',
      load_sample: '载入示例物品',
      sub_monthly_total: '每月预估支出',
      sub_yearly_total: '每年预估支出',
      sub_empty_title: '目前没有订阅记录',
      sub_empty_sub: '独立记录各项固定订阅服务，与物品账本分开计算',
      sub_add_btn: '新增订阅',
      sub_load_sample: '载入示例订阅',
      sub_paused: '已暂停',
      sub_active: '进行中',
      sub_due_today: '今日扣款',
      sub_due_in: (d) => `${d} 天后扣款`,
      cycle_weekly: '每周',
      cycle_monthly: '每月',
      cycle_quarterly: '每季',
      cycle_yearly: '每年',
      sub_detail_title: '订阅详情',
      sub_form_add: '新增订阅',
      sub_form_edit: '编辑订阅',
      sub_field_name: '订阅名称',
      sub_field_name_ph: '例：iCloud+ 200GB',
      sub_field_price: '每期费用',
      sub_field_cycle: '扣款周期',
      sub_field_next_date: '下次扣款日',
      sub_field_note: '备注（选填）',
      sub_field_note_ph: '例：信用卡自动扣款、家庭方案',
      sub_field_active: '当前订阅状态',
      sub_metric_cycle: '每期费用',
      sub_metric_monthly: '折合每月',
      sub_metric_daily: '折合每日',
      sub_meta_cycle: '扣款周期',
      sub_meta_next: '下次扣款日',
      sub_meta_yearly: '折合每年',
      sub_meta_note: '备注',
      sub_pause_action: '暂停此订阅',
      sub_resume_action: '恢复订阅',
      sub_delete_action: '删除订阅',
      sub_confirm_delete_title: '删除订阅',
      sub_confirm_delete_msg: (name) => `确定要永久删除订阅“${name}”吗？此操作无法撤销。`,
      toast_sub_paused: '已暂停订阅',
      toast_sub_resumed: '已恢复订阅',
      toast_sub_deleted: '已删除订阅',
      toast_sub_sample_loaded: '已载入 3 条示例订阅',
      total_items_count: '持有物品数',
      achieved_goals: '已达成目标',
      lowest_daily_title: '每日成本最低',
      no_stats_yet: '暂无统计数据',
      category_breakdown: '资产分类统计',
      no_category_data: '暂无分类数据',
      sec_general: '常规',
      default_currency: '默认货币',
      app_language: '应用语言',
      lang_footnote: '切换语言后将立即生效。',
      sec_display: '界面显示',
      show_search_btn: '显示搜索按钮',
      sec_backup: '数据备份',
      export_btn: '导出',
      import_btn: '导入',
      backup_footnote: '将物品记录与订阅记录一并导出为 JSON 备份文件。导入只会新增新记录，不会覆盖已有数据。',
      sec_update: '版本与更新',
      check_update_btn: '检查更新',
      checking_update: '正在检查更新...',
      update_found_toast: (v) => `发现新版 v${v}，正在更新...`,
      update_latest_toast: (v) => `目前已是最新版本（v${v}）`,
      update_failed_toast: '无法连接服务器检查更新，请确认网络状态。',
      update_footnote: '通过独立版本文件直接向服务器查询最新版，发现新版时将自动清理缓存并强制重载。',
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
      sec_goal: '目标设置',
      field_target_daily: '目标每日成本（选填，达标计入统计）',
      field_target_ph: '例：10.00',
      detail_title: '物品详情',
      metric_price: '购入金额',
      metric_daily: '每日成本',
      metric_days: '持有天数',
      meta_purchase_date: '购入日期',
      meta_target_daily: '目标每日成本',
      meta_goal_remain: '达标预估',
      goal_remain_days: (d) => `再持有 ${d} 天达标`,
      days_unit: '天',
      items_unit: '件',
      delete_item: '删除物品',
      confirm_delete_title: '删除物品',
      confirm_delete_msg: (name) => `确定要永久删除“${name}”吗？此操作无法撤销。`,
      confirm_ok: '确定',
      backup_dialog_title: '数据备份',
      export_done: '已导出备份文件',
      import_success: (ni, ns) => `已成功导入 ${ni} 条物品与 ${ns} 条订阅。`,
      import_error: '导入失败：文件格式不正确。',
      toast_deleted: '已删除物品',
      toast_sample_loaded: '已载入 4 条示例物品',
      uncategorized: '未分类'
    },
    'English': {
      app_title: 'ItemLedger',
      tab_home: 'Items',
      tab_subs: 'Subs',
      tab_stats: 'Stats',
      tab_settings: 'Settings',
      all_categories: 'All Categories',
      sort_newest: 'Newest First',
      sort_priceDesc: 'Price: High to Low',
      sort_dailyCostAsc: 'Lowest Daily Cost',
      sort_daysOwnedDesc: 'Most Days Owned',
      sub_sort_renewalAsc: 'Next Renewal',
      sub_sort_monthlyDesc: 'Monthly Cost: High to Low',
      sub_sort_newest: 'Newest First',
      search_placeholder: 'Search items or categories',
      sub_search_placeholder: 'Search subscriptions, categories, or notes',
      total_assets: 'Total Assets',
      daily_cost_est: 'Est. Daily Cost',
      per_day: '/day',
      per_month: '/mo',
      per_year: '/yr',
      per_week: '/wk',
      per_quarter: '/qtr',
      days_owned: 'Days Owned',
      goal_reached_badge: 'Goal Met',
      empty_home_title: 'No Items Yet',
      empty_home_sub: 'Tap "+" in the top-right to add your first item',
      add_first_item: 'Add Item',
      load_sample: 'Load Sample Items',
      sub_monthly_total: 'Est. Monthly',
      sub_yearly_total: 'Est. Yearly',
      sub_empty_title: 'No Subscriptions Yet',
      sub_empty_sub: 'Track recurring subscriptions separately from your item assets',
      sub_add_btn: 'Add Subscription',
      sub_load_sample: 'Load Sample Subs',
      sub_paused: 'Paused',
      sub_active: 'Active',
      sub_due_today: 'Due today',
      sub_due_in: (d) => `In ${d} days`,
      cycle_weekly: 'Weekly',
      cycle_monthly: 'Monthly',
      cycle_quarterly: 'Quarterly',
      cycle_yearly: 'Yearly',
      sub_detail_title: 'Subscription',
      sub_form_add: 'New Subscription',
      sub_form_edit: 'Edit Subscription',
      sub_field_name: 'Service Name',
      sub_field_name_ph: 'e.g. iCloud+ 200GB',
      sub_field_price: 'Cycle Amount',
      sub_field_cycle: 'Billing Cycle',
      sub_field_next_date: 'Next Billing Date',
      sub_field_note: 'Note (optional)',
      sub_field_note_ph: 'e.g. Auto-pay card, family plan',
      sub_field_active: 'Subscription Status',
      sub_metric_cycle: 'Per Cycle',
      sub_metric_monthly: 'Monthly Eq.',
      sub_metric_daily: 'Daily Eq.',
      sub_meta_cycle: 'Billing Cycle',
      sub_meta_next: 'Next Billing',
      sub_meta_yearly: 'Yearly Eq.',
      sub_meta_note: 'Note',
      sub_pause_action: 'Pause Subscription',
      sub_resume_action: 'Resume Subscription',
      sub_delete_action: 'Delete Subscription',
      sub_confirm_delete_title: 'Delete Subscription',
      sub_confirm_delete_msg: (name) => `Permanently delete "${name}"? This cannot be undone.`,
      toast_sub_paused: 'Subscription paused',
      toast_sub_resumed: 'Subscription resumed',
      toast_sub_deleted: 'Subscription deleted',
      toast_sub_sample_loaded: 'Loaded 3 sample subscriptions',
      total_items_count: 'Total Items',
      achieved_goals: 'Goals Reached',
      lowest_daily_title: 'Lowest Daily Cost',
      no_stats_yet: 'No statistics yet',
      category_breakdown: 'Assets by Category',
      no_category_data: 'No category data yet',
      sec_general: 'General',
      default_currency: 'Currency',
      app_language: 'Language',
      lang_footnote: 'Language changes apply immediately.',
      sec_display: 'Display',
      show_search_btn: 'Show Search Button',
      sec_backup: 'Backup & Restore',
      export_btn: 'Export',
      import_btn: 'Import',
      backup_footnote: 'Export both items and subscriptions as JSON. Importing only adds new records without overwriting existing ones.',
      sec_update: 'Version & Updates',
      check_update_btn: 'Check for Updates',
      checking_update: 'Checking for updates...',
      update_found_toast: (v) => `New version v${v} found, updating...`,
      update_latest_toast: (v) => `Already up to date (v${v})`,
      update_failed_toast: 'Unable to check updates. Please check your connection.',
      update_footnote: 'Queries uncached version.json directly and clears Service Worker caches automatically when a newer version is available.',
      pwa_tip_title: 'Add to iPhone Home Screen',
      pwa_tip_desc: 'In Safari, tap Share and choose "Add to Home Screen" for full-screen offline access.',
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
      sec_goal: 'Daily Cost Goal',
      field_target_daily: 'Target Daily Cost (optional)',
      field_target_ph: 'e.g. 10.00',
      detail_title: 'Item Details',
      metric_price: 'Price',
      metric_daily: 'Daily Cost',
      metric_days: 'Days Owned',
      meta_purchase_date: 'Purchased',
      meta_target_daily: 'Target Daily Cost',
      meta_goal_remain: 'Goal Progress',
      goal_remain_days: (d) => `${d} more days to goal`,
      days_unit: 'days',
      items_unit: 'items',
      delete_item: 'Delete Item',
      confirm_delete_title: 'Delete Item',
      confirm_delete_msg: (name) => `Permanently delete "${name}"? This cannot be undone.`,
      confirm_ok: 'Confirm',
      backup_dialog_title: 'Backup',
      export_done: 'Backup JSON exported',
      import_success: (ni, ns) => `Imported ${ni} new item(s) and ${ns} new subscription(s).`,
      import_error: 'Import failed: invalid JSON format.',
      toast_deleted: 'Item deleted',
      toast_sample_loaded: 'Loaded 4 sample items',
      uncategorized: 'Uncategorized'
    }
  };

  /* ----------------------------- Storage Keys ------------------------------- */
  const STORAGE_ITEMS_KEY = 'washi_item_ledger_items_v1';
  const STORAGE_SUBS_KEY = 'washi_item_ledger_subs_v1';
  const STORAGE_SETTINGS_KEY = 'washi_item_ledger_settings_v1';

  /* ----------------------------- App State ---------------------------------- */
  const state = {
    activeTab: 'home',
    items: [],
    subscriptions: [],
    settings: {
      currencyCode: 'TWD',
      appLanguage: '繁體中文',
      showSearchButton: true
    },
    home: {
      selectedCategory: '__ALL__',
      sortOption: 'newest',
      showSearchBar: false,
      searchText: ''
    },
    subs: {
      selectedCategory: '__ALL__',
      sortOption: 'renewalAsc',
      showSearchBar: false,
      searchText: ''
    },
    stats: {
      selectedCategory: '__ALL__'
    },
    updateCheck: {
      checking: false,
      statusText: ''
    },
    sheet: null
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

  function addCycleToDate(dateObj, cycle) {
    const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    switch (cycle) {
      case 'weekly':
        d.setDate(d.getDate() + 7);
        break;
      case 'quarterly':
        d.setMonth(d.getMonth() + 3);
        break;
      case 'yearly':
        d.setFullYear(d.getFullYear() + 1);
        break;
      case 'monthly':
      default:
        d.setMonth(d.getMonth() + 1);
        break;
    }
    return d;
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

  /* ----------------------------- Item Metrics (Daily Only) ------------------ */
  function getItemMetrics(item) {
    const now = new Date();
    const purchaseDate = new Date(item.purchaseDate);
    const daysOwned = Math.max(1, diffCalendarDays(purchaseDate, now) + 1);
    const price = Number(item.price) || 0;
    const dailyCost = price / daysOwned;
    const target = item.targetDailyCost != null && item.targetDailyCost > 0 ? Number(item.targetDailyCost) : null;
    const isGoalReached = target !== null && dailyCost <= target;
    let remainingDaysToGoal = 0;
    if (target !== null && !isGoalReached) {
      const neededTotalDays = Math.ceil(price / target);
      remainingDaysToGoal = Math.max(1, neededTotalDays - daysOwned);
    }

    return {
      daysOwned,
      dailyCost,
      isGoalReached,
      remainingDaysToGoal
    };
  }

  /* ----------------------------- Subscription Metrics ----------------------- */
  function getSubMetrics(sub) {
    const price = Number(sub.price) || 0;
    let monthlyEquivalent = price;
    switch (sub.billingCycle) {
      case 'weekly':
        monthlyEquivalent = (price * 52) / 12;
        break;
      case 'quarterly':
        monthlyEquivalent = price / 3;
        break;
      case 'yearly':
        monthlyEquivalent = price / 12;
        break;
      case 'monthly':
      default:
        monthlyEquivalent = price;
        break;
    }
    const yearlyEquivalent = monthlyEquivalent * 12;
    const dailyEquivalent = yearlyEquivalent / 365;

    // Auto-roll nextBillingDate forward if in the past so countdown stays fresh
    const today = startOfLocalDay(new Date());
    let nextDate = startOfLocalDay(sub.nextBillingDate || new Date());
    let guard = 0;
    while (nextDate < today && guard < 120) {
      nextDate = addCycleToDate(nextDate, sub.billingCycle);
      guard += 1;
    }
    const daysUntilRenewal = Math.max(0, diffCalendarDays(today, nextDate));

    return {
      monthlyEquivalent,
      yearlyEquivalent,
      dailyEquivalent,
      effectiveNextDate: nextDate,
      daysUntilRenewal
    };
  }

  function getCycleSuffix(cycle) {
    switch (cycle) {
      case 'weekly': return t('per_week');
      case 'quarterly': return t('per_quarter');
      case 'yearly': return t('per_year');
      case 'monthly':
      default: return t('per_month');
    }
  }

  function getCycleLabel(cycle) {
    return t(`cycle_${cycle}`) || t('cycle_monthly');
  }

  /* ----------------------------- Persistence -------------------------------- */
  function normalizeItem(raw) {
    const targetRaw = raw.targetDailyCost != null ? raw.targetDailyCost : raw.targetCostPerUse;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : generateUUID(),
      name: String(raw.name || '').trim() || 'Untitled',
      price: Number(raw.price) || 0,
      category: String(raw.category || '3C').trim() || '3C',
      icon: String(raw.icon || '📱').trim() || '📱',
      colorHex: safeHex(raw.colorHex),
      purchaseDate: raw.purchaseDate ? new Date(raw.purchaseDate).toISOString() : new Date().toISOString(),
      targetDailyCost: targetRaw != null && Number(targetRaw) > 0 ? Number(targetRaw) : null
    };
  }

  function normalizeSub(raw) {
    const cycle = BILLING_CYCLES.includes(raw.billingCycle) ? raw.billingCycle : 'monthly';
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : generateUUID(),
      name: String(raw.name || '').trim() || 'Untitled',
      price: Number(raw.price) || 0,
      billingCycle: cycle,
      category: String(raw.category || '影音').trim() || '影音',
      icon: String(raw.icon || '📺').trim() || '📺',
      colorHex: safeHex(raw.colorHex),
      nextBillingDate: raw.nextBillingDate ? new Date(raw.nextBillingDate).toISOString() : new Date().toISOString(),
      isActive: raw.isActive !== undefined ? Boolean(raw.isActive) : true,
      note: String(raw.note || '').trim(),
      createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString()
    };
  }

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

    try {
      const rawSubs = localStorage.getItem(STORAGE_SUBS_KEY);
      if (rawSubs) {
        const parsed = JSON.parse(rawSubs);
        if (Array.isArray(parsed)) {
          state.subscriptions = parsed.map(normalizeSub);
        }
      }
    } catch (_) {}
  }

  function saveItems() {
    try {
      localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(state.items));
    } catch (_) {}
  }

  function saveSubscriptions() {
    try {
      localStorage.setItem(STORAGE_SUBS_KEY, JSON.stringify(state.subscriptions));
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
        targetDailyCost: 180
      },
      {
        id: generateUUID(),
        name: 'AirPods Pro 2',
        price: 7490,
        category: '3C',
        icon: '🎧',
        colorHex: '#A9B6A0',
        purchaseDate: daysAgo(320),
        targetDailyCost: 30
      },
      {
        id: generateUUID(),
        name: '手沖濾杯與溫控壺',
        price: 3280,
        category: '生活',
        icon: '☕️',
        colorHex: '#C4AE91',
        purchaseDate: daysAgo(95),
        targetDailyCost: 40
      },
      {
        id: generateUUID(),
        name: '極簡帆布後背包',
        price: 2650,
        category: '包袋',
        icon: '🎒',
        colorHex: '#C6A3A2',
        purchaseDate: daysAgo(140),
        targetDailyCost: 20
      }
    ];
    state.items.push(...samples);
    saveItems();
    renderAll();
    showToast(t('toast_sample_loaded'));
  }

  function loadSampleSubs() {
    const daysAhead = (n) => new Date(Date.now() + n * 86400000).toISOString();
    const samples = [
      {
        id: generateUUID(),
        name: 'iCloud+ 200GB',
        price: 90,
        billingCycle: 'monthly',
        category: '雲端',
        icon: '☁️',
        colorHex: '#A8BAC2',
        nextBillingDate: daysAhead(5),
        isActive: true,
        note: 'Apple Pay 自動扣款',
        createdAt: new Date().toISOString()
      },
      {
        id: generateUUID(),
        name: 'Spotify Premium',
        price: 149,
        billingCycle: 'monthly',
        category: '音樂',
        icon: '🎵',
        colorHex: '#A9B6A0',
        nextBillingDate: daysAhead(12),
        isActive: true,
        note: '個人方案',
        createdAt: new Date().toISOString()
      },
      {
        id: generateUUID(),
        name: 'YouTube Premium',
        price: 1990,
        billingCycle: 'yearly',
        category: '影音',
        icon: '📺',
        colorHex: '#C6A3A2',
        nextBillingDate: daysAhead(48),
        isActive: true,
        note: '年繳方案較划算',
        createdAt: new Date().toISOString()
      }
    ];
    state.subscriptions.push(...samples);
    saveSubscriptions();
    renderAll();
    showToast(t('toast_sub_sample_loaded'));
  }

  /* ----------------------------- DOM Refs ----------------------------------- */
  const el = {
    pageTitle: document.getElementById('pageTitle'),
    pageToolbar: document.getElementById('pageToolbar'),
    btnAdd: document.getElementById('btnAdd'),
    btnFilter: document.getElementById('btnFilter'),
    btnSort: document.getElementById('btnSort'),
    filterDot: document.getElementById('filterDot'),
    viewHome: document.getElementById('view-home'),
    viewSubs: document.getElementById('view-subs'),
    viewStats: document.getElementById('view-stats'),
    viewSettings: document.getElementById('view-settings'),
    fabSearch: document.getElementById('fabSearch'),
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
    repeat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>`,
    creditCard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2.5"></rect><line x1="2" y1="10" x2="22" y2="10"></line><line x1="6" y1="15" x2="10" y2="15"></line></svg>`,
    cube: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    sealCheck: `<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clip-rule="evenodd"/></svg>`,
    arrowDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>`,
    tray: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>`,
    chevronsUpDown: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>`,
    check: `<svg class="popover-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.65" y1="16.65" x2="21" y2="21"></line></svg>`,
    closeX: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    dollar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 1.5 5 4.5a2.5 2.5 0 0 1-5 0"></path><line x1="12" y1="6.5" x2="12" y2="17.5"></line></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><line x1="3" y1="12" x2="21" y2="12"></line><path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"></path></svg>`,
    upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 16h5v5"></path></svg>`,
    shareIos: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`
  };

  /* ----------------------------- Render Chrome ------------------------------ */
  function updateChrome() {
    const titleMap = {
      home: t('app_title'),
      subs: t('tab_subs'),
      stats: t('tab_stats'),
      settings: t('tab_settings')
    };
    el.pageTitle.textContent = titleMap[state.activeTab] || t('app_title');
    document.title = t('app_title');

    const showToolbar = state.activeTab === 'home' || state.activeTab === 'subs';
    el.pageToolbar.classList.toggle('hidden', !showToolbar);

    const hasActiveFilter =
      (state.activeTab === 'home' && state.home.selectedCategory !== '__ALL__') ||
      (state.activeTab === 'subs' && state.subs.selectedCategory !== '__ALL__');
    el.filterDot.classList.toggle('hidden', !hasActiveFilter);

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const tab = btn.dataset.tab;
      btn.classList.toggle('active', tab === state.activeTab);
      const span = btn.querySelector('span');
      if (span && span.dataset.i18n) {
        span.textContent = t(span.dataset.i18n);
      }
    });

    el.viewHome.classList.toggle('active', state.activeTab === 'home');
    el.viewSubs.classList.toggle('active', state.activeTab === 'subs');
    el.viewStats.classList.toggle('active', state.activeTab === 'stats');
    el.viewSettings.classList.toggle('active', state.activeTab === 'settings');

    const showFab = showToolbar && state.settings.showSearchButton;
    el.fabSearch.classList.toggle('hidden', !showFab);
    const isSearchOpen = state.activeTab === 'home' ? state.home.showSearchBar : state.subs.showSearchBar;
    el.fabSearch.innerHTML = isSearchOpen ? ICONS.closeX : ICONS.search;
  }

  /* ----------------------------- Render Home (Items) ------------------------ */
  function getHomeFilteredItems() {
    let list = state.items;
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
      case 'dailyCostAsc':
        sorted.sort((a, b) => getItemMetrics(a).dailyCost - getItemMetrics(b).dailyCost);
        break;
      case 'daysOwnedDesc':
        sorted.sort((a, b) => getItemMetrics(b).daysOwned - getItemMetrics(a).daysOwned);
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
    const estDailyCost = filtered.reduce((acc, i) => acc + getItemMetrics(i).dailyCost, 0);

    let html = '';

    if (state.home.showSearchBar) {
      html += `
        <div class="search-capsule">
          ${ICONS.search}
          <input id="homeSearchInput" type="search" value="${escHtml(state.home.searchText)}" placeholder="${escHtml(t('search_placeholder'))}" autocomplete="off" />
          ${state.home.searchText ? `<button type="button" class="search-clear-btn" id="btnClearHomeSearch" aria-label="清除搜尋">✕</button>` : ''}
        </div>
      `;
    }

    if (state.home.selectedCategory !== '__ALL__') {
      html += `
        <div class="active-filters-row">
          <span class="filter-tag">
            ${escHtml(state.home.selectedCategory)}
            <button type="button" id="btnClearHomeCategory" aria-label="清除分類篩選">✕</button>
          </span>
        </div>
      `;
    }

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

    if (filtered.length === 0) {
      const hasAnyItems = state.items.length > 0;
      html += `
        <div class="washi-card empty-card">
          <span style="color: var(--accent-oat); display:inline-flex;">${ICONS.tray}</span>
          <div class="empty-title">${escHtml(t('empty_home_title'))}</div>
          <div class="empty-sub">${escHtml(t('empty_home_sub'))}</div>
          ${
            !hasAnyItems
              ? `<div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:6px;">
                   <button type="button" class="empty-cta" id="btnEmptyAddItem">${escHtml(t('add_first_item'))}</button>
                   <button type="button" class="chip-btn" style="padding:10px 18px;" id="btnLoadSampleItems">${escHtml(t('load_sample'))}</button>
                 </div>`
              : ''
          }
        </div>
      `;
    } else {
      html += `<div class="item-list">`;
      for (const item of filtered) {
        const m = getItemMetrics(item);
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
              <div class="item-sub">${escHtml(formatDecimal(m.dailyCost))}${escHtml(t('per_day'))}</div>
            </div>
            <div class="item-metric">
              <div class="item-metric-num">${m.daysOwned.toLocaleString('en-US')}</div>
              <div class="item-metric-label">${escHtml(t('days_owned'))}</div>
            </div>
          </button>
        `;
      }
      html += `</div>`;
    }

    el.viewHome.innerHTML = html;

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
    document.getElementById('btnClearHomeSearch')?.addEventListener('click', () => {
      state.home.searchText = '';
      renderHome();
      document.getElementById('homeSearchInput')?.focus();
    });
    document.getElementById('btnClearHomeCategory')?.addEventListener('click', () => {
      state.home.selectedCategory = '__ALL__';
      renderAll();
    });
    document.getElementById('btnEmptyAddItem')?.addEventListener('click', () => openItemFormSheet(null));
    document.getElementById('btnLoadSampleItems')?.addEventListener('click', loadSampleItems);

    el.viewHome.querySelectorAll('.item-row-card').forEach((card) => {
      card.addEventListener('click', () => openItemDetailSheet(card.dataset.itemId));
    });
  }

  /* ----------------------------- Render Subscriptions (Independent) --------- */
  function getFilteredSubs() {
    let list = state.subscriptions;
    if (state.subs.selectedCategory !== '__ALL__') {
      list = list.filter((s) => s.category === state.subs.selectedCategory);
    }
    const q = state.subs.searchText.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          (s.note && s.note.toLowerCase().includes(q))
      );
    }

    const sorted = [...list];
    switch (state.subs.sortOption) {
      case 'monthlyDesc':
        sorted.sort((a, b) => getSubMetrics(b).monthlyEquivalent - getSubMetrics(a).monthlyEquivalent);
        break;
      case 'newest':
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'renewalAsc':
      default:
        sorted.sort((a, b) => {
          if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
          return getSubMetrics(a).daysUntilRenewal - getSubMetrics(b).daysUntilRenewal;
        });
        break;
    }
    return sorted;
  }

  function renderSubs() {
    const filtered = getFilteredSubs();
    const activeFiltered = filtered.filter((s) => s.isActive);
    const monthlyTotal = activeFiltered.reduce((acc, s) => acc + getSubMetrics(s).monthlyEquivalent, 0);
    const yearlyTotal = activeFiltered.reduce((acc, s) => acc + getSubMetrics(s).yearlyEquivalent, 0);

    let html = '';

    if (state.subs.showSearchBar) {
      html += `
        <div class="search-capsule">
          ${ICONS.search}
          <input id="subSearchInput" type="search" value="${escHtml(state.subs.searchText)}" placeholder="${escHtml(t('sub_search_placeholder'))}" autocomplete="off" />
          ${state.subs.searchText ? `<button type="button" class="search-clear-btn" id="btnClearSubSearch" aria-label="清除搜尋">✕</button>` : ''}
        </div>
      `;
    }

    if (state.subs.selectedCategory !== '__ALL__') {
      html += `
        <div class="active-filters-row">
          <span class="filter-tag">
            ${escHtml(state.subs.selectedCategory)}
            <button type="button" id="btnClearSubCategory" aria-label="清除分類篩選">✕</button>
          </span>
        </div>
      `;
    }

    html += `
      <div class="washi-card">
        <div class="summary-grid">
          <div class="summary-col">
            <div class="summary-label">
              <span style="color: var(--accent-slate); display:inline-flex;">${ICONS.repeat}</span>
              <span>${escHtml(t('sub_monthly_total'))}</span>
            </div>
            <div class="summary-value">${escHtml(formatWhole(monthlyTotal))}</div>
          </div>
          <div class="summary-col">
            <div class="summary-label">
              <span style="color: var(--accent-rose); display:inline-flex;">${ICONS.calendar}</span>
              <span>${escHtml(t('sub_yearly_total'))}</span>
            </div>
            <div class="summary-value">${escHtml(formatWhole(yearlyTotal))}</div>
          </div>
        </div>
      </div>
    `;

    if (filtered.length === 0) {
      const hasAnySubs = state.subscriptions.length > 0;
      html += `
        <div class="washi-card empty-card">
          <span style="color: var(--accent-slate); display:inline-flex;">${ICONS.creditCard}</span>
          <div class="empty-title">${escHtml(t('sub_empty_title'))}</div>
          <div class="empty-sub">${escHtml(t('sub_empty_sub'))}</div>
          ${
            !hasAnySubs
              ? `<div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:6px;">
                   <button type="button" class="empty-cta" id="btnEmptyAddSub">${escHtml(t('sub_add_btn'))}</button>
                   <button type="button" class="chip-btn" style="padding:10px 18px;" id="btnLoadSampleSubs">${escHtml(t('sub_load_sample'))}</button>
                 </div>`
              : ''
          }
        </div>
      `;
    } else {
      html += `<div class="item-list">`;
      for (const sub of filtered) {
        const m = getSubMetrics(sub);
        const renewalText = !sub.isActive
          ? t('sub_paused')
          : m.daysUntilRenewal === 0
            ? t('sub_due_today')
            : t('sub_due_in', m.daysUntilRenewal);
        const isSoon = sub.isActive && m.daysUntilRenewal <= 3;

        html += `
          <button type="button" class="item-row-card ${sub.isActive ? '' : 'is-paused'}" data-sub-id="${escHtml(sub.id)}">
            <div class="item-icon-box" style="background-color: ${hexToRgba(sub.colorHex, 0.28)};">
              ${escHtml(sub.icon)}
            </div>
            <div class="item-info">
              <div class="item-title-line">
                <span class="item-name">${escHtml(sub.name)}</span>
                ${!sub.isActive ? `<span class="paused-badge">${escHtml(t('sub_paused'))}</span>` : ''}
              </div>
              <div class="item-price">${escHtml(formatWhole(sub.price))}${escHtml(getCycleSuffix(sub.billingCycle))}</div>
              <div class="renewal-pill ${isSoon ? 'soon' : ''}">${escHtml(renewalText)} · ${escHtml(formatDecimal(m.dailyEquivalent))}${escHtml(t('per_day'))}</div>
            </div>
            <div class="item-metric">
              <div class="item-metric-num" style="font-size:20px;">${escHtml(formatWhole(m.monthlyEquivalent))}</div>
              <div class="item-metric-label">${escHtml(t('per_month'))}</div>
            </div>
          </button>
        `;
      }
      html += `</div>`;
    }

    el.viewSubs.innerHTML = html;

    const searchInput = document.getElementById('subSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.subs.searchText = e.target.value;
        const caret = e.target.selectionStart;
        renderSubs();
        const nextInput = document.getElementById('subSearchInput');
        if (nextInput) {
          nextInput.focus();
          try { nextInput.setSelectionRange(caret, caret); } catch (_) {}
        }
      });
    }
    document.getElementById('btnClearSubSearch')?.addEventListener('click', () => {
      state.subs.searchText = '';
      renderSubs();
      document.getElementById('subSearchInput')?.focus();
    });
    document.getElementById('btnClearSubCategory')?.addEventListener('click', () => {
      state.subs.selectedCategory = '__ALL__';
      renderAll();
    });
    document.getElementById('btnEmptyAddSub')?.addEventListener('click', () => openSubFormSheet(null));
    document.getElementById('btnLoadSampleSubs')?.addEventListener('click', loadSampleSubs);

    el.viewSubs.querySelectorAll('.item-row-card').forEach((card) => {
      card.addEventListener('click', () => openSubDetailSheet(card.dataset.subId));
    });
  }

  /* ----------------------------- Render Stats (Items Only) ------------------ */
  function renderStats() {
    const items = state.items;
    const achievedGoalCount = items.filter((i) => getItemMetrics(i).isGoalReached).length;

    let lowestDailyItem = null;
    let lowestDailyVal = Infinity;
    for (const item of items) {
      const dc = getItemMetrics(item).dailyCost;
      if (dc < lowestDailyVal) {
        lowestDailyVal = dc;
        lowestDailyItem = item;
      }
    }

    const cats = Array.from(new Set(items.map((i) => i.category))).sort();
    if (state.stats.selectedCategory !== '__ALL__' && !cats.includes(state.stats.selectedCategory)) {
      state.stats.selectedCategory = '__ALL__';
    }

    const scopedItems =
      state.stats.selectedCategory === '__ALL__'
        ? items
        : items.filter((i) => i.category === state.stats.selectedCategory);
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

    el.viewStats.innerHTML = `
      <div class="washi-card">
        <div class="summary-grid">
          <div class="summary-col">
            <div class="summary-label">
              <span style="color: var(--accent-oat); display:inline-flex;">${ICONS.cube}</span>
              <span>${escHtml(t('total_items_count'))}</span>
            </div>
            <div class="summary-value">${items.length.toLocaleString('en-US')}</div>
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
          <span>${escHtml(t('lowest_daily_title'))}</span>
        </h2>
        ${
          lowestDailyItem
            ? `<button type="button" class="best-item-row" id="btnBestItem" data-item-id="${escHtml(lowestDailyItem.id)}">
                 <div class="item-icon-box sm" style="background-color: ${hexToRgba(lowestDailyItem.colorHex, 0.28)};">
                   ${escHtml(lowestDailyItem.icon)}
                 </div>
                 <span class="best-item-name">${escHtml(lowestDailyItem.name)}</span>
                 <span class="best-item-cost">${escHtml(formatDecimal(lowestDailyVal))}${escHtml(t('per_day'))}</span>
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

    document.getElementById('btnBestItem')?.addEventListener('click', (e) => {
      openItemDetailSheet(e.currentTarget.dataset.itemId);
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

  /* ----------------------------- Render Settings ---------------------------- */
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

      <div class="settings-section-header">${escHtml(t('sec_display'))}</div>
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

      <div class="settings-section-header">${escHtml(t('sec_update'))}</div>
      <div class="washi-card pad-16">
        <button type="button" class="settings-row" id="btnCheckUpdate" style="padding:0;" ${state.updateCheck.checking ? 'disabled' : ''}>
          <div class="icon-badge" style="background-color: var(--accent-lavender);">
            <span class="${state.updateCheck.checking ? 'spin-icon' : ''}" style="display:inline-flex;">${ICONS.refresh}</span>
          </div>
          <span class="settings-label">${escHtml(state.updateCheck.checking ? t('checking_update') : t('check_update_btn'))}</span>
          <span class="version-pill">v${escHtml(APP_VERSION)}</span>
        </button>
      </div>
      ${
        state.updateCheck.statusText
          ? `<div class="update-status-note">${escHtml(state.updateCheck.statusText)}</div>`
          : `<div class="settings-footnote">${escHtml(t('update_footnote'))}</div>`
      }

      ${
        !isStandalone
          ? `<div class="washi-card pad-16 pwa-tip-card">
               <div style="display:flex; align-items:center; gap:10px;">
                 <div class="icon-badge" style="background-color: var(--accent-rose);">${ICONS.shareIos}</div>
                 <div class="settings-sub-title">${escHtml(t('pwa_tip_title'))}</div>
               </div>
               <div class="settings-desc" style="margin-top:0;">${escHtml(t('pwa_tip_desc'))}</div>
             </div>`
          : ''
      }
    `;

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

    document.getElementById('chkShowSearch')?.addEventListener('change', (e) => {
      state.settings.showSearchButton = e.target.checked;
      if (!e.target.checked) {
        state.home.showSearchBar = false;
        state.home.searchText = '';
        state.subs.showSearchBar = false;
        state.subs.searchText = '';
      }
      saveSettings();
      renderAll();
    });

    document.getElementById('btnExport')?.addEventListener('click', exportBackup);
    document.getElementById('btnImport')?.addEventListener('click', () => {
      el.importFileInput.value = '';
      el.importFileInput.click();
    });

    document.getElementById('btnCheckUpdate')?.addEventListener('click', checkForUpdates);
  }

  function renderAll() {
    updateChrome();
    renderHome();
    renderSubs();
    renderStats();
    renderSettings();
  }

  /* ----------------------------- Check for Updates -------------------------- */
  async function checkForUpdates() {
    if (state.updateCheck.checking) return;
    state.updateCheck.checking = true;
    state.updateCheck.statusText = t('checking_update');
    renderSettings();

    try {
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const remote = await res.json();
      const remoteVersion = String(remote.version || '').trim();
      const remoteUpdatedAt = String(remote.updatedAt || '').trim();

      const hasNewerVersion =
        (remoteVersion && remoteVersion !== APP_VERSION) ||
        (remoteUpdatedAt && remoteUpdatedAt !== APP_UPDATED_AT);

      if (hasNewerVersion) {
        const displayVer = remoteVersion || APP_VERSION;
        const msg = t('update_found_toast', displayVer);
        state.updateCheck.statusText = msg;
        renderSettings();
        showToast(msg, 3500);

        // Unregister all Service Workers
        if ('serviceWorker' in navigator) {
          try {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.unregister()));
          } catch (_) {}
        }

        // Clear all Cache Storage entries
        if ('caches' in window) {
          try {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          } catch (_) {}
        }

        setTimeout(() => {
          const url = new URL(window.location.href);
          url.searchParams.set('_refresh', String(Date.now()));
          window.location.replace(url.toString());
        }, 900);
      } else {
        const msg = t('update_latest_toast', APP_VERSION);
        state.updateCheck.checking = false;
        state.updateCheck.statusText = msg;
        renderSettings();
        showToast(msg);
      }
    } catch (_) {
      const msg = t('update_failed_toast');
      state.updateCheck.checking = false;
      state.updateCheck.statusText = msg;
      renderSettings();
      showToast(msg);
    }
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

  /* ----------------------------- Item Detail & Form Sheets ------------------ */
  function openItemDetailSheet(itemId) {
    const item = state.items.find((x) => x.id === itemId);
    if (!item) return;
    state.sheet = { type: 'item-detail', id: itemId };
    const m = getItemMetrics(item);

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
            <span class="metric-box-label">${escHtml(t('metric_daily'))}</span>
            <span class="metric-box-val">${escHtml(formatDecimal(m.dailyCost))}</span>
          </div>
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(t('metric_days'))}</span>
            <span class="metric-box-val">${m.daysOwned.toLocaleString('en-US')}</span>
          </div>
        </div>

        <div class="washi-card pad-16 detail-meta-list">
          <div class="detail-meta-row">
            <span>${escHtml(t('meta_purchase_date'))}</span>
            <strong>${escHtml(formatDisplayDate(item.purchaseDate))}</strong>
          </div>
          ${
            item.targetDailyCost
              ? `<div class="detail-meta-row">
                   <span>${escHtml(t('meta_target_daily'))}</span>
                   <strong>${escHtml(formatDecimal(item.targetDailyCost))}${escHtml(t('per_day'))}</strong>
                 </div>
                 ${
                   !m.isGoalReached
                     ? `<div class="detail-meta-row">
                          <span>${escHtml(t('meta_goal_remain'))}</span>
                          <strong>${escHtml(t('goal_remain_days', m.remainingDaysToGoal))}</strong>
                        </div>`
                     : ''
                 }`
              : ''
          }
        </div>

        <button type="button" class="btn-danger-text" id="btnDeleteItem">
          ${escHtml(t('delete_item'))}
        </button>
      </div>
    `;

    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');

    document.getElementById('btnSheetClose')?.addEventListener('click', closeSheet);
    document.getElementById('btnSheetEdit')?.addEventListener('click', () => openItemFormSheet(item.id));
    document.getElementById('btnDeleteItem')?.addEventListener('click', () => confirmDeleteItem(item));
  }

  function openItemFormSheet(itemId) {
    const existing = itemId ? state.items.find((x) => x.id === itemId) : null;
    state.sheet = { type: 'item-form', id: existing ? existing.id : null };

    const draft = existing
      ? {
          name: existing.name,
          priceText: String(existing.price),
          category: existing.category,
          icon: existing.icon,
          colorHex: existing.colorHex,
          purchaseDate: toDateInputValue(existing.purchaseDate),
          targetDailyText: existing.targetDailyCost ? String(existing.targetDailyCost) : ''
        }
      : {
          name: '',
          priceText: '',
          category: '3C',
          icon: '📱',
          colorHex: '#A8BAC2',
          purchaseDate: toDateInputValue(new Date().toISOString()),
          targetDailyText: ''
        };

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
            ${ITEM_CATEGORIES.map((cat) => `<button type="button" class="chip-btn" data-quick-cat="${escHtml(cat)}">${escHtml(cat)}</button>`).join('')}
          </div>
          <div class="form-field">
            <label for="inpCategory">${escHtml(t('field_custom_cat'))}</label>
            <input id="inpCategory" class="form-input" type="text" value="${escHtml(draft.category)}" />
          </div>
          <div class="chip-scroll">
            ${ITEM_ICONS.map((emoji) => `<button type="button" class="emoji-btn" data-quick-icon="${escHtml(emoji)}">${escHtml(emoji)}</button>`).join('')}
          </div>
          <div class="form-field">
            <label for="inpIcon">${escHtml(t('field_custom_icon'))}</label>
            <input id="inpIcon" class="form-input" type="text" maxlength="4" value="${escHtml(draft.icon)}" />
          </div>
        </div>

        <div class="form-section-title">${escHtml(t('sec_color'))}</div>
        <div class="washi-card pad-16">
          <div class="swatch-header">
            <span id="swatchFamilyLabel">${escHtml(selectedSwatch.family)}</span>
            <span class="swatch-selected-pill">
              <span class="swatch-dot-mini" id="swatchDotMini" style="background-color: ${safeHex(draft.colorHex)};"></span>
              <span id="swatchNameLabel">${escHtml(selectedSwatch.name)}</span>
            </span>
          </div>
          <div class="swatch-grid">
            ${ALL_SWATCHES.map((sw) => {
              const isSel = sw.hex.toLowerCase() === draft.colorHex.toLowerCase();
              return `<button type="button" class="swatch-btn ${isSel ? 'selected' : ''}" data-swatch="${sw.hex}" style="background-color: ${sw.hex};" title="${escHtml(sw.name)}" aria-label="${escHtml(sw.name)}"></button>`;
            }).join('')}
          </div>
        </div>

        <div class="form-section-title">${escHtml(t('sec_goal'))}</div>
        <div class="washi-card pad-16 form-group">
          <div class="form-field">
            <label for="inpTarget">${escHtml(t('field_target_daily'))}</label>
            <input id="inpTarget" class="form-input" type="number" inputmode="decimal" min="0" step="any" value="${escHtml(draft.targetDailyText)}" placeholder="${escHtml(t('field_target_ph'))}" />
          </div>
        </div>
      </div>
    `;

    const syncVisualSelection = () => {
      const sw = ALL_SWATCHES.find((x) => x.hex.toLowerCase() === draft.colorHex.toLowerCase()) || ALL_SWATCHES[3];
      const famEl = document.getElementById('swatchFamilyLabel');
      const nameEl = document.getElementById('swatchNameLabel');
      const dotEl = document.getElementById('swatchDotMini');
      if (famEl) famEl.textContent = sw.family;
      if (nameEl) nameEl.textContent = sw.name;
      if (dotEl) dotEl.style.backgroundColor = safeHex(draft.colorHex);

      el.sheetContainer.querySelectorAll('[data-swatch]').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.swatch.toLowerCase() === draft.colorHex.toLowerCase());
      });
      el.sheetContainer.querySelectorAll('[data-quick-cat]').forEach((btn) => {
        const active = btn.dataset.quickCat === draft.category;
        btn.style.backgroundColor = active ? hexToRgba(draft.colorHex, 0.48) : '';
        btn.style.fontWeight = active ? '600' : '';
      });
      el.sheetContainer.querySelectorAll('[data-quick-icon]').forEach((btn) => {
        const active = btn.dataset.quickIcon === draft.icon;
        btn.style.backgroundColor = active ? hexToRgba(draft.colorHex, 0.45) : '';
      });
    };

    const updateSaveDisabled = () => {
      const btn = document.getElementById('btnFormSave');
      if (btn) btn.disabled = !(draft.name.trim().length > 0 && Number(draft.priceText) > 0);
    };

    syncVisualSelection();

    document.getElementById('btnFormCancel')?.addEventListener('click', closeSheet);
    document.getElementById('btnFormSave')?.addEventListener('click', () => {
      const price = Number(draft.priceText);
      if (!draft.name.trim() || !(price > 0)) return;
      const targetNum = Number(draft.targetDailyText);
      const target = draft.targetDailyText.trim() !== '' && targetNum > 0 ? targetNum : null;
      const cleanCategory = draft.category.trim() || t('uncategorized');
      const cleanIcon = draft.icon.trim() || '📦';

      if (existing) {
        existing.name = draft.name.trim();
        existing.price = price;
        existing.category = cleanCategory;
        existing.icon = cleanIcon;
        existing.colorHex = safeHex(draft.colorHex);
        existing.purchaseDate = fromDateInputValue(draft.purchaseDate);
        existing.targetDailyCost = target;
      } else {
        state.items.unshift({
          id: generateUUID(),
          name: draft.name.trim(),
          price,
          category: cleanCategory,
          icon: cleanIcon,
          colorHex: safeHex(draft.colorHex),
          purchaseDate: fromDateInputValue(draft.purchaseDate),
          targetDailyCost: target
        });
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
      syncVisualSelection();
    });
    document.getElementById('inpIcon')?.addEventListener('input', (e) => {
      draft.icon = e.target.value;
      syncVisualSelection();
    });
    document.getElementById('inpTarget')?.addEventListener('input', (e) => {
      draft.targetDailyText = e.target.value;
    });

    el.sheetContainer.querySelectorAll('[data-quick-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.category = btn.dataset.quickCat;
        const inp = document.getElementById('inpCategory');
        if (inp) inp.value = draft.category;
        syncVisualSelection();
      });
    });

    el.sheetContainer.querySelectorAll('[data-quick-icon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.icon = btn.dataset.quickIcon;
        const inp = document.getElementById('inpIcon');
        if (inp) inp.value = draft.icon;
        syncVisualSelection();
      });
    });

    el.sheetContainer.querySelectorAll('[data-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.colorHex = btn.dataset.swatch;
        syncVisualSelection();
      });
    });

    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');
  }

  /* ----------------------------- Subscription Detail & Form Sheets ---------- */
  function openSubDetailSheet(subId) {
    const sub = state.subscriptions.find((x) => x.id === subId);
    if (!sub) return;
    state.sheet = { type: 'sub-detail', id: subId };
    const m = getSubMetrics(sub);
    const renewalStr = !sub.isActive
      ? t('sub_paused')
      : m.daysUntilRenewal === 0
        ? t('sub_due_today')
        : `${formatDisplayDate(m.effectiveNextDate.toISOString())} · ${t('sub_due_in', m.daysUntilRenewal)}`;

    el.sheetContainer.innerHTML = `
      <div class="sheet-header">
        <button type="button" class="sheet-action-btn" id="btnSheetClose">${escHtml(t('close'))}</button>
        <h2 class="sheet-title">${escHtml(t('sub_detail_title'))}</h2>
        <button type="button" class="sheet-action-btn primary" id="btnSheetEdit">${escHtml(t('edit'))}</button>
      </div>
      <div class="sheet-body">
        <div class="washi-card detail-hero">
          <div class="item-icon-box lg" style="background-color: ${hexToRgba(sub.colorHex, 0.32)};">
            ${escHtml(sub.icon)}
          </div>
          <h3 class="detail-name">${escHtml(sub.name)}</h3>
          <div class="detail-pills">
            <span class="detail-pill">${escHtml(sub.category)}</span>
            <span class="detail-pill ${sub.isActive ? 'reached' : ''}">${escHtml(sub.isActive ? t('sub_active') : t('sub_paused'))}</span>
          </div>
        </div>

        <div class="metrics-3col">
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(t('sub_metric_cycle'))}</span>
            <span class="metric-box-val">${escHtml(formatWhole(sub.price))}</span>
          </div>
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(t('sub_metric_monthly'))}</span>
            <span class="metric-box-val">${escHtml(formatDecimal(m.monthlyEquivalent))}</span>
          </div>
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(t('sub_metric_daily'))}</span>
            <span class="metric-box-val">${escHtml(formatDecimal(m.dailyEquivalent))}</span>
          </div>
        </div>

        <div class="washi-card pad-16 detail-meta-list">
          <div class="detail-meta-row">
            <span>${escHtml(t('sub_meta_cycle'))}</span>
            <strong>${escHtml(getCycleLabel(sub.billingCycle))}</strong>
          </div>
          <div class="detail-meta-row">
            <span>${escHtml(t('sub_meta_next'))}</span>
            <strong>${escHtml(renewalStr)}</strong>
          </div>
          <div class="detail-meta-row">
            <span>${escHtml(t('sub_meta_yearly'))}</span>
            <strong>${escHtml(formatWhole(m.yearlyEquivalent))}${escHtml(t('per_year'))}</strong>
          </div>
          ${
            sub.note
              ? `<div class="detail-meta-row">
                   <span>${escHtml(t('sub_meta_note'))}</span>
                   <strong style="max-width:65%; text-align:right;">${escHtml(sub.note)}</strong>
                 </div>`
              : ''
          }
        </div>

        <button type="button" class="btn-secondary-full" id="btnToggleSubActive">
          <span style="width:18px; height:18px; display:inline-flex;">${sub.isActive ? ICONS.pause : ICONS.play}</span>
          <span>${escHtml(sub.isActive ? t('sub_pause_action') : t('sub_resume_action'))}</span>
        </button>

        <button type="button" class="btn-danger-text" id="btnDeleteSub">
          ${escHtml(t('sub_delete_action'))}
        </button>
      </div>
    `;

    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');

    document.getElementById('btnSheetClose')?.addEventListener('click', closeSheet);
    document.getElementById('btnSheetEdit')?.addEventListener('click', () => openSubFormSheet(sub.id));
    document.getElementById('btnToggleSubActive')?.addEventListener('click', () => {
      sub.isActive = !sub.isActive;
      saveSubscriptions();
      renderAll();
      openSubDetailSheet(sub.id);
      showToast(sub.isActive ? t('toast_sub_resumed') : t('toast_sub_paused'));
    });
    document.getElementById('btnDeleteSub')?.addEventListener('click', () => confirmDeleteSub(sub));
  }

  function openSubFormSheet(subId) {
    const existing = subId ? state.subscriptions.find((x) => x.id === subId) : null;
    state.sheet = { type: 'sub-form', id: existing ? existing.id : null };

    const defaultNext = new Date();
    defaultNext.setMonth(defaultNext.getMonth() + 1);

    const draft = existing
      ? {
          name: existing.name,
          priceText: String(existing.price),
          billingCycle: existing.billingCycle,
          category: existing.category,
          icon: existing.icon,
          colorHex: existing.colorHex,
          nextBillingDate: toDateInputValue(existing.nextBillingDate),
          isActive: existing.isActive,
          note: existing.note || ''
        }
      : {
          name: '',
          priceText: '',
          billingCycle: 'monthly',
          category: '影音',
          icon: '📺',
          colorHex: '#A8BAC2',
          nextBillingDate: toDateInputValue(defaultNext.toISOString()),
          isActive: true,
          note: ''
        };

    const selectedSwatch =
      ALL_SWATCHES.find((sw) => sw.hex.toLowerCase() === draft.colorHex.toLowerCase()) || ALL_SWATCHES[3];
    const canSave = draft.name.trim().length > 0 && Number(draft.priceText) > 0;

    el.sheetContainer.innerHTML = `
      <div class="sheet-header">
        <button type="button" class="sheet-action-btn" id="btnFormCancel">${escHtml(t('cancel'))}</button>
        <h2 class="sheet-title">${escHtml(existing ? t('sub_form_edit') : t('sub_form_add'))}</h2>
        <button type="button" class="sheet-action-btn primary" id="btnFormSave" ${canSave ? '' : 'disabled'}>${escHtml(t('save'))}</button>
      </div>
      <div class="sheet-body">
        <div class="form-section-title">${escHtml(t('sec_basic'))}</div>
        <div class="washi-card pad-16 form-group">
          <div class="form-field">
            <label for="inpSubName">${escHtml(t('sub_field_name'))}</label>
            <input id="inpSubName" class="form-input" type="text" value="${escHtml(draft.name)}" placeholder="${escHtml(t('sub_field_name_ph'))}" />
          </div>
          <div class="form-field">
            <label for="inpSubPrice">${escHtml(t('sub_field_price'))} (${escHtml(state.settings.currencyCode)})</label>
            <input id="inpSubPrice" class="form-input" type="number" inputmode="decimal" min="0" step="any" value="${escHtml(draft.priceText)}" placeholder="${escHtml(t('field_price_ph'))}" />
          </div>
          <div class="form-field">
            <label>${escHtml(t('sub_field_cycle'))}</label>
            <div class="segmented-control" id="segSubCycle">
              ${BILLING_CYCLES.map(
                (cy) => `<button type="button" class="segmented-option ${draft.billingCycle === cy ? 'active' : ''}" data-cycle="${cy}">${escHtml(getCycleLabel(cy))}</button>`
              ).join('')}
            </div>
          </div>
          <div class="form-field">
            <label for="inpSubDate">${escHtml(t('sub_field_next_date'))}</label>
            <input id="inpSubDate" class="form-input" type="date" value="${escHtml(draft.nextBillingDate)}" />
          </div>
          <div class="form-field">
            <label for="inpSubNote">${escHtml(t('sub_field_note'))}</label>
            <input id="inpSubNote" class="form-input" type="text" value="${escHtml(draft.note)}" placeholder="${escHtml(t('sub_field_note_ph'))}" />
          </div>
          <div class="settings-row" style="padding:4px 0 0;">
            <span class="settings-label" id="lblSubActiveStatus" style="font-size:14px;">${escHtml(t('sub_field_active'))}（${escHtml(draft.isActive ? t('sub_active') : t('sub_paused'))}）</span>
            <label class="ios-switch">
              <input type="checkbox" id="chkSubActive" ${draft.isActive ? 'checked' : ''} />
              <span class="ios-switch-slider"></span>
            </label>
          </div>
        </div>

        <div class="form-section-title">${escHtml(t('sec_cat_icon'))}</div>
        <div class="washi-card pad-16 form-group">
          <div class="chip-scroll">
            ${SUB_CATEGORIES.map((cat) => `<button type="button" class="chip-btn" data-quick-cat="${escHtml(cat)}">${escHtml(cat)}</button>`).join('')}
          </div>
          <div class="form-field">
            <label for="inpSubCat">${escHtml(t('field_custom_cat'))}</label>
            <input id="inpSubCat" class="form-input" type="text" value="${escHtml(draft.category)}" />
          </div>
          <div class="chip-scroll">
            ${SUB_ICONS.map((emoji) => `<button type="button" class="emoji-btn" data-quick-icon="${escHtml(emoji)}">${escHtml(emoji)}</button>`).join('')}
          </div>
          <div class="form-field">
            <label for="inpSubIcon">${escHtml(t('field_custom_icon'))}</label>
            <input id="inpSubIcon" class="form-input" type="text" maxlength="4" value="${escHtml(draft.icon)}" />
          </div>
        </div>

        <div class="form-section-title">${escHtml(t('sec_color'))}</div>
        <div class="washi-card pad-16">
          <div class="swatch-header">
            <span id="swatchFamilyLabel">${escHtml(selectedSwatch.family)}</span>
            <span class="swatch-selected-pill">
              <span class="swatch-dot-mini" id="swatchDotMini" style="background-color: ${safeHex(draft.colorHex)};"></span>
              <span id="swatchNameLabel">${escHtml(selectedSwatch.name)}</span>
            </span>
          </div>
          <div class="swatch-grid">
            ${ALL_SWATCHES.map((sw) => {
              const isSel = sw.hex.toLowerCase() === draft.colorHex.toLowerCase();
              return `<button type="button" class="swatch-btn ${isSel ? 'selected' : ''}" data-swatch="${sw.hex}" style="background-color: ${sw.hex};" title="${escHtml(sw.name)}" aria-label="${escHtml(sw.name)}"></button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    const syncSubVisualSelection = () => {
      const sw = ALL_SWATCHES.find((x) => x.hex.toLowerCase() === draft.colorHex.toLowerCase()) || ALL_SWATCHES[3];
      const famEl = document.getElementById('swatchFamilyLabel');
      const nameEl = document.getElementById('swatchNameLabel');
      const dotEl = document.getElementById('swatchDotMini');
      if (famEl) famEl.textContent = sw.family;
      if (nameEl) nameEl.textContent = sw.name;
      if (dotEl) dotEl.style.backgroundColor = safeHex(draft.colorHex);

      el.sheetContainer.querySelectorAll('[data-swatch]').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.swatch.toLowerCase() === draft.colorHex.toLowerCase());
      });
      el.sheetContainer.querySelectorAll('[data-quick-cat]').forEach((btn) => {
        const active = btn.dataset.quickCat === draft.category;
        btn.style.backgroundColor = active ? hexToRgba(draft.colorHex, 0.48) : '';
        btn.style.fontWeight = active ? '600' : '';
      });
      el.sheetContainer.querySelectorAll('[data-quick-icon]').forEach((btn) => {
        const active = btn.dataset.quickIcon === draft.icon;
        btn.style.backgroundColor = active ? hexToRgba(draft.colorHex, 0.45) : '';
      });
    };

    const updateSaveDisabled = () => {
      const btn = document.getElementById('btnFormSave');
      if (btn) btn.disabled = !(draft.name.trim().length > 0 && Number(draft.priceText) > 0);
    };

    syncSubVisualSelection();

    document.getElementById('btnFormCancel')?.addEventListener('click', closeSheet);
    document.getElementById('btnFormSave')?.addEventListener('click', () => {
      const price = Number(draft.priceText);
      if (!draft.name.trim() || !(price > 0)) return;
      const cleanCategory = draft.category.trim() || t('uncategorized');
      const cleanIcon = draft.icon.trim() || '💳';

      if (existing) {
        existing.name = draft.name.trim();
        existing.price = price;
        existing.billingCycle = draft.billingCycle;
        existing.category = cleanCategory;
        existing.icon = cleanIcon;
        existing.colorHex = safeHex(draft.colorHex);
        existing.nextBillingDate = fromDateInputValue(draft.nextBillingDate);
        existing.isActive = draft.isActive;
        existing.note = draft.note.trim();
      } else {
        state.subscriptions.unshift({
          id: generateUUID(),
          name: draft.name.trim(),
          price,
          billingCycle: draft.billingCycle,
          category: cleanCategory,
          icon: cleanIcon,
          colorHex: safeHex(draft.colorHex),
          nextBillingDate: fromDateInputValue(draft.nextBillingDate),
          isActive: draft.isActive,
          note: draft.note.trim(),
          createdAt: new Date().toISOString()
        });
      }

      saveSubscriptions();
      closeSheet();
      renderAll();
    });

    document.getElementById('inpSubName')?.addEventListener('input', (e) => {
      draft.name = e.target.value;
      updateSaveDisabled();
    });
    document.getElementById('inpSubPrice')?.addEventListener('input', (e) => {
      draft.priceText = e.target.value;
      updateSaveDisabled();
    });
    document.getElementById('inpSubDate')?.addEventListener('change', (e) => {
      draft.nextBillingDate = e.target.value;
    });
    document.getElementById('inpSubNote')?.addEventListener('input', (e) => {
      draft.note = e.target.value;
    });
    document.getElementById('inpSubCat')?.addEventListener('input', (e) => {
      draft.category = e.target.value;
      syncSubVisualSelection();
    });
    document.getElementById('inpSubIcon')?.addEventListener('input', (e) => {
      draft.icon = e.target.value;
      syncSubVisualSelection();
    });
    document.getElementById('chkSubActive')?.addEventListener('change', (e) => {
      draft.isActive = e.target.checked;
      const lbl = document.getElementById('lblSubActiveStatus');
      if (lbl) lbl.textContent = `${t('sub_field_active')}（${draft.isActive ? t('sub_active') : t('sub_paused')}）`;
    });

    el.sheetContainer.querySelectorAll('#segSubCycle .segmented-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.billingCycle = btn.dataset.cycle;
        el.sheetContainer.querySelectorAll('#segSubCycle .segmented-option').forEach((b) => {
          b.classList.toggle('active', b.dataset.cycle === draft.billingCycle);
        });
      });
    });

    el.sheetContainer.querySelectorAll('[data-quick-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.category = btn.dataset.quickCat;
        const inp = document.getElementById('inpSubCat');
        if (inp) inp.value = draft.category;
        syncSubVisualSelection();
      });
    });

    el.sheetContainer.querySelectorAll('[data-quick-icon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.icon = btn.dataset.quickIcon;
        const inp = document.getElementById('inpSubIcon');
        if (inp) inp.value = draft.icon;
        syncSubVisualSelection();
      });
    });

    el.sheetContainer.querySelectorAll('[data-swatch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.colorHex = btn.dataset.swatch;
        syncSubVisualSelection();
      });
    });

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

  function confirmDeleteItem(item) {
    showDialog({
      title: t('confirm_delete_title'),
      message: t('confirm_delete_msg', item.name),
      cancelLabel: t('cancel'),
      confirmLabel: t('delete_item'),
      danger: true,
      onConfirm: () => {
        state.items = state.items.filter((x) => x.id !== item.id);
        saveItems();
        closeSheet();
        renderAll();
        showToast(t('toast_deleted'));
      }
    });
  }

  function confirmDeleteSub(sub) {
    showDialog({
      title: t('sub_confirm_delete_title'),
      message: t('sub_confirm_delete_msg', sub.name),
      cancelLabel: t('cancel'),
      confirmLabel: t('sub_delete_action'),
      danger: true,
      onConfirm: () => {
        state.subscriptions = state.subscriptions.filter((x) => x.id !== sub.id);
        saveSubscriptions();
        closeSheet();
        renderAll();
        showToast(t('toast_sub_deleted'));
      }
    });
  }

  let toastTimer = null;
  function showToast(message, duration = 2400) {
    clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.classList.remove('hidden');
    toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, duration);
  }

  /* ----------------------------- JSON Export / Import ----------------------- */
  function exportBackup() {
    const payload = {
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      items: state.items,
      subscriptions: state.subscriptions
    };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const filename = `物帳本備份-${toDateInputValue(new Date().toISOString())}.json`;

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
        let rawItems = [];
        let rawSubs = [];

        if (Array.isArray(parsed)) {
          // Legacy items-only JSON array backup
          rawItems = parsed;
        } else if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.items)) rawItems = parsed.items;
          if (Array.isArray(parsed.subscriptions)) rawSubs = parsed.subscriptions;
        } else {
          throw new Error('Invalid format');
        }

        const existingItemIDs = new Set(state.items.map((x) => x.id));
        let addedItems = 0;
        for (const raw of rawItems) {
          if (!raw || typeof raw !== 'object' || !raw.name) continue;
          const normalized = normalizeItem(raw);
          if (!existingItemIDs.has(normalized.id)) {
            state.items.push(normalized);
            existingItemIDs.add(normalized.id);
            addedItems += 1;
          }
        }

        const existingSubIDs = new Set(state.subscriptions.map((x) => x.id));
        let addedSubs = 0;
        for (const raw of rawSubs) {
          if (!raw || typeof raw !== 'object' || !raw.name) continue;
          const normalized = normalizeSub(raw);
          if (!existingSubIDs.has(normalized.id)) {
            state.subscriptions.push(normalized);
            existingSubIDs.add(normalized.id);
            addedSubs += 1;
          }
        }

        saveItems();
        saveSubscriptions();
        renderAll();
        showDialog({
          title: t('backup_dialog_title'),
          message: t('import_success', addedItems, addedSubs),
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
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.tab;
        closePopover();
        renderAll();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });

    // Contextual Toolbar: Add
    el.btnAdd.addEventListener('click', () => {
      closePopover();
      if (state.activeTab === 'subs') {
        openSubFormSheet(null);
      } else {
        openItemFormSheet(null);
      }
    });

    // Contextual Toolbar: Filter
    el.btnFilter.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.activeTab === 'subs') {
        const cats = Array.from(new Set(state.subscriptions.map((s) => s.category))).sort();
        openPopover(el.btnFilter, [
          {
            label: t('all_categories'),
            checked: state.subs.selectedCategory === '__ALL__',
            onClick: () => {
              state.subs.selectedCategory = '__ALL__';
              renderAll();
            }
          },
          ...cats.map((c) => ({
            label: c,
            checked: state.subs.selectedCategory === c,
            onClick: () => {
              state.subs.selectedCategory = c;
              renderAll();
            }
          }))
        ]);
      } else {
        const cats = Array.from(new Set(state.items.map((i) => i.category))).sort();
        openPopover(el.btnFilter, [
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
        ]);
      }
    });

    // Contextual Toolbar: Sort
    el.btnSort.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.activeTab === 'subs') {
        const subSorts = ['renewalAsc', 'monthlyDesc', 'newest'];
        openPopover(
          el.btnSort,
          subSorts.map((key) => ({
            label: t(`sub_sort_${key}`),
            checked: state.subs.sortOption === key,
            onClick: () => {
              state.subs.sortOption = key;
              renderSubs();
            }
          }))
        );
      } else {
        const itemSorts = ['newest', 'priceDesc', 'dailyCostAsc', 'daysOwnedDesc'];
        openPopover(
          el.btnSort,
          itemSorts.map((key) => ({
            label: t(`sort_${key}`),
            checked: state.home.sortOption === key,
            onClick: () => {
              state.home.sortOption = key;
              renderHome();
            }
          }))
        );
      }
    });

    // Floating Search FAB (contextual for Home / Subs)
    el.fabSearch.addEventListener('click', () => {
      if (state.activeTab === 'subs') {
        state.subs.showSearchBar = !state.subs.showSearchBar;
        if (!state.subs.showSearchBar) state.subs.searchText = '';
        updateChrome();
        renderSubs();
        if (state.subs.showSearchBar) document.getElementById('subSearchInput')?.focus();
      } else {
        state.home.showSearchBar = !state.home.showSearchBar;
        if (!state.home.showSearchBar) state.home.searchText = '';
        updateChrome();
        renderHome();
        if (state.home.showSearchBar) document.getElementById('homeSearchInput')?.focus();
      }
    });

    el.popoverBackdrop.addEventListener('click', closePopover);
    el.sheetBackdrop.addEventListener('click', closeSheet);
    el.dialogBackdrop.addEventListener('click', (e) => {
      if (e.target === el.dialogBackdrop) closeDialog();
    });

    el.importFileInput.addEventListener('change', (e) => {
      handleImportFile(e.target.files?.[0]);
    });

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
        navigator.serviceWorker
          .register('./sw.js', { updateViaCache: 'none' })
          .catch(() => {});
      });
    }
  }

  /* ----------------------------- Boot --------------------------------------- */
  loadState();
  initListeners();
  renderAll();
  registerServiceWorker();
})();
