/* ==========================================================================
   物帳本 (ItemLedger) PWA v1.7
   - Daily-cost Item Ledger + Item Usage Status & End Date
   - Independent Subscriptions Ledger (separate storage & stats)
   - Editable / Deletable Custom Categories for Items & Subscriptions
   - Gemini AI Icon Generator (referencing TransitTrip AI Settings)
   - Network-First SW + Independent version.json Update Checker
   ========================================================================== */

(() => {
  'use strict';

  /* ----------------------------- App Version -------------------------------- */
  const APP_VERSION = '2.1';
  const APP_UPDATED_AT = '2026-12-04T21:12:00+08:00';
  const FONT_CACHE_NAME = 'item-ledger-fonts-v1';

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

  /* ----------------------------- Theme Swatches (Grouped by Color) ---------- */
  const SWATCH_GROUPS = [
    {
      family: '粉杏色系',
      swatches: [
        { id: 'C6A3A2', name: '灰粉玫瑰', hex: '#C6A3A2' },
        { id: 'D8B9B2', name: '裸粉色', hex: '#D8B9B2' },
        { id: 'E2C9C0', name: '奶茶粉', hex: '#E2C9C0' },
        { id: 'D9B9AC', name: '柔霧珊瑚', hex: '#D9B9AC' },
        { id: 'E8C8B9', name: '蜜桃奶霜', hex: '#E8C8B9' },
        { id: 'DCC1A9', name: '奶茶橘', hex: '#DCC1A9' },
        { id: 'DEC4AD', name: '裸杏色', hex: '#DEC4AD' },
        { id: 'E8CDB7', name: '奶油杏', hex: '#E8CDB7' },
        { id: 'E6D3BE', name: '淡杏仁', hex: '#E6D3BE' }
      ]
    },
    {
      family: '奶油黃系',
      swatches: [
        { id: 'D4C69E', name: '柔霧芥末', hex: '#D4C69E' },
        { id: 'E5D4AA', name: '淡蜂蜜', hex: '#E5D4AA' },
        { id: 'DCCFAF', name: '燕麥黃', hex: '#DCCFAF' },
        { id: 'E8DDBB', name: '奶油黃', hex: '#E8DDBB' },
        { id: 'EDE2C8', name: '香草奶黃', hex: '#EDE2C8' },
        { id: 'E8DFC9', name: '奶油米黃', hex: '#E8DFC9' }
      ]
    },
    {
      family: '大地棕系',
      swatches: [
        { id: 'B9A794', name: '淡可可', hex: '#B9A794' },
        { id: 'B8A99A', name: '灰褐色', hex: '#B8A99A' },
        { id: 'BFB3A3', name: '灰奶茶', hex: '#BFB3A3' },
        { id: 'C4AE91', name: '燕麥棕', hex: '#C4AE91' },
        { id: 'C7B49D', name: '拿鐵色', hex: '#C7B49D' },
        { id: 'CDB394', name: '淺焦糖', hex: '#CDB394' },
        { id: 'CDBBA5', name: '奶油咖啡', hex: '#CDBBA5' },
        { id: 'D5C3A8', name: '奶茶米', hex: '#D5C3A8' },
        { id: 'D8C8B2', name: '燕麥奶茶', hex: '#D8C8B2' }
      ]
    },
    {
      family: '鼠尾草綠系',
      swatches: [
        { id: 'A9B6A0', name: '鼠尾草綠', hex: '#A9B6A0' },
        { id: 'B9C1AD', name: '灰鼠尾草', hex: '#B9C1AD' },
        { id: 'BFC2A5', name: '奶油橄欖', hex: '#BFC2A5' },
        { id: 'C0C9B5', name: '灰橄欖綠', hex: '#C0C9B5' },
        { id: 'C7CDAF', name: '奶油抹茶', hex: '#C7CDAF' },
        { id: 'C3D0C3', name: '奶油青綠', hex: '#C3D0C3' },
        { id: 'D0D5C5', name: '薄荷灰綠', hex: '#D0D5C5' },
        { id: 'D0D8CA', name: '薄荷奶霜', hex: '#D0D8CA' },
        { id: 'D5D7BC', name: '淡開心果', hex: '#D5D7BC' }
      ]
    },
    {
      family: '藍紫色系',
      swatches: [
        { id: 'A8BAC2', name: '霧藍色', hex: '#A8BAC2' },
        { id: 'BCC9CC', name: '灰藍色', hex: '#BCC9CC' },
        { id: 'C9D2D0', name: '淡青灰', hex: '#C9D2D0' },
        { id: 'B9AEBF', name: '灰薰衣草', hex: '#B9AEBF' },
        { id: 'CDC2CC', name: '藕紫色', hex: '#CDC2CC' },
        { id: 'D8CED1', name: '淡藕粉紫', hex: '#D8CED1' }
      ]
    }
  ];

  const ALL_SWATCHES = SWATCH_GROUPS.flatMap((g) =>
    g.swatches.map((sw) => ({ ...sw, family: g.family }))
  );

  const DEFAULT_ITEM_CATEGORIES = ['3C', '家電', '服飾', '包袋', '文具', '運動', '生活'];
  const ITEM_ICONS = ['📱', '✏️', '💻', '🎧', '📷', '⌚️', '🎒', '👟', '☕️', '📚', '🛋️', '🚲'];

  const DEFAULT_SUB_CATEGORIES = ['影音', '雲端', '音樂', 'AI', '軟體', '會員', '生活'];
  const SUB_ICONS = ['📺', '☁️', '🎵', '🤖', '📱', '📰', '🎮', '💳', '✨', '🛡️', '📦', '🏋️'];
  const BILLING_CYCLES = ['weekly', 'monthly', 'quarterly', 'semiannually', 'yearly'];

  const FONT_OPTIONS = [
    { id: 'system', name: '系統預設', desc: 'iOS 原生蘋方／SF Pro', cssFamily: 'var(--font-system)' },
    { id: 'iansui', name: '芫荽體', desc: '溫潤手寫硬筆楷書 (Iansui)', cssFamily: "'Iansui', var(--font-system)" },
    { id: 'lxgw', name: '霞鶩文楷等寬', desc: '溫雅書卷等寬體 (LXGW WenKai)', cssFamily: "'LXGWWenKaiMonoTC', var(--font-system)" },
    { id: 'maoken', name: '貓啃什錦黑', desc: '圓潤俏皮手帳黑體 (Maoken)', cssFamily: "'MaokenAssortedSansTC', var(--font-system)" },
    { id: 'yozai', name: '悠哉體', desc: '自然隨性手寫筆記 (Yozai)', cssFamily: "'Yozai', var(--font-system)" },
    { id: 'chenyuluoyan', name: '辰宇落雁體', desc: '優雅纖細鋼筆字 (ChenYuluoyan)', cssFamily: "'ChenYuluoyan', var(--font-system)" },
    { id: 'maple', name: 'Maple Mono', desc: '俐落等寬數字與英文 (Maple Mono)', cssFamily: "'MapleMono', var(--font-system)" }
  ];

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
      sort_priceDesc: '總金額由高到低',
      sort_priceAsc: '總金額由低到高',
      sort_dailyCostDesc: '每日成本由高到低',
      sort_dailyCostAsc: '每日成本由低到高',
      sort_daysOwnedDesc: '持有天數由高到低',
      sort_daysOwnedAsc: '持有天數由低到高',
      sub_sort_renewalAsc: '下次扣款最近',
      sub_sort_monthlyDesc: '每月費用由高到低',
      sub_sort_monthlyAsc: '每月費用由低到高',
      sub_sort_priceDesc: '每期金額由高到低',
      sub_sort_priceAsc: '每期金額由低到高',
      sub_sort_newest: '最新加入',
      search_placeholder: '搜尋物品、分類或備註',
      sub_search_placeholder: '搜尋訂閱名稱、分類或備註',
      total_assets: '總資產',
      daily_cost_est: '預計每日成本',
      per_day: '/天',
      per_month: '/月',
      per_year: '/年',
      per_week: '/週',
      per_quarter: '/季',
      per_semiannually: '/半年',
      days_owned: '持有天數',
      goal_reached_badge: '已達標',
      item_in_use: '使用中',
      item_stopped: '已停用',
      field_usage_status: '使用狀態',
      field_end_date: '結束使用日期',
      meta_end_date: '結束使用日期',
      item_stop_action: '結束使用（標記停用）',
      item_resume_action: '恢復使用中',
      toast_item_stopped: '已標記為停用並鎖定持有天數',
      toast_item_resumed: '已恢復為使用中',
      empty_home_title: '目前沒有物品紀錄',
      empty_home_sub: '點擊右上角「+」新增你的第一件物品',
      add_first_item: '新增物品',
      load_sample: '載入範例物品',
      // Categories management
      cat_quick_label: '分類標籤',
      cat_manage_btn: '刪除分類',
      cat_done_btn: '完成',
      cat_add_ph: '輸入新分類名稱',
      cat_add_btn: '新增',
      cat_added_toast: (c) => `已新增分類「${c}」`,
      cat_exists_toast: '此分類已存在',
      cat_deleted_toast: (c) => `已刪除分類「${c}」`,
      cat_min_one_toast: '至少需保留一個分類',
      cat_mgr_title: '分類管理',
      cat_mgr_items_tab: '物品分類',
      cat_mgr_subs_tab: '訂閱分類',
      delete_short: '刪除',
      // AI Icon
      sec_ai: 'AI 功能',
      ai_settings_btn: 'AI 功能設定',
      ai_configured: '已設定',
      ai_not_configured: '未設定',
      ai_modal_title: 'AI 功能設定',
      ai_key_label: 'Gemini API Key（僅保存在本機）',
      ai_key_ph: '貼上 AQ.... 或 AIza... 開頭的金鑰',
      ai_key_desc: '設定你自己的 Google AI Studio（Gemini）API Key 後，即可在新增／編輯「物品」或「訂閱」時，依名稱一鍵生成和紙低飽和扁平插畫風圖示。此金鑰僅保存在你的裝置本機，不會上傳到 GitHub，也不會匯出到 JSON 備份檔。',
      ai_clear_key: '清除已儲存的金鑰',
      ai_key_saved: '已儲存 Gemini API Key',
      ai_key_cleared: '已清除 Gemini API Key',
      ai_gen_btn: 'AI 依名稱生成圖示',
      ai_generating: 'AI 生成中...',
      ai_clear_icon: '改回使用 Emoji 圖示',
      ai_need_name: '請先輸入名稱再生成 AI 圖示',
      ai_need_key: '請先至「設定 → AI 功能設定」填寫 Gemini API Key',
      ai_gen_success: (name) => `已為「${name}」生成 AI 插畫圖示`,
      ai_quota_err: '目前 Gemini 免費方案配額暫時受限或已達上限，請稍後再試',
      ai_call_err: (msg) => `Gemini API 呼叫失敗：${msg}`,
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
      cycle_semiannually: '半年',
      cycle_yearly: '每年',
      sub_detail_title: '訂閱詳情',
      sub_form_add: '新增訂閱',
      sub_form_edit: '編輯訂閱',
      sub_field_name: '訂閱名稱',
      sub_field_name_ph: '例：iCloud+ 200GB',
      sub_field_price: '每期費用',
      sub_field_cycle: '扣款週期',
      sub_field_purchase_date: '購買日期',
      sub_field_end_date: '結束使用日期',
      sub_ended_on: (d) => `結束於 ${d}`,
      sub_field_note: '備註（選填）',
      sub_field_note_ph: '例：信用卡自動扣款、家庭方案',
      sub_field_active: '目前訂閱狀態',
      sub_metric_cycle: '每期費用',
      sub_metric_monthly: '換算每月',
      sub_metric_daily: '換算每日',
      sub_meta_cycle: '扣款週期',
      sub_meta_purchase_date: '購買日期',
      sub_meta_end_date: '結束使用日期',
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
      avg_days_owned: '平均持有天數',
      lowest_daily_title: '每日成本最低',
      no_stats_yet: '尚無統計資料',
      category_breakdown: '資產分類統計',
      no_category_data: '尚無分類資料',
      // Settings
      sec_general: '一般',
      default_currency: '預設貨幣',
      app_language: '應用語言',
      lang_footnote: '切換語言後將立即套用至目前介面。',
      sec_appearance: '外觀與字體',
      appearance_label: '外觀主題',
      appearance_light: '淺色',
      appearance_dark: '深色',
      appearance_system: '跟隨系統',
      font_label: '字體選擇',
      font_sheet_title: '選擇字體',
      font_preview_sample: '物帳本 $1,280 · $16.50/天',
      font_changed_toast: (name) => `已切換字體為「${name}」`,
      sec_display: '介面與分類',
      show_search_btn: '顯示搜尋按鈕',
      sec_backup: '資料備份',
      export_btn: '匯出',
      import_btn: '匯入',
      backup_footnote: '將物品紀錄、訂閱紀錄與自訂分類一併匯出為 JSON 備份檔（不含 API Key）。匯入只會新增新紀錄，不會覆寫已有資料。',
      sec_update: '版本與更新',
      check_update_btn: '檢查更新',
      checking_update: '正在檢查更新...',
      clear_cache_btn: '清除快取',
      clear_cache_title: '清除快取',
      clear_cache_msg: '將清除所有字體與離線快取以釋放空間，不會影響手機內已儲存的物品、訂閱、分類與設定資料。',
      clear_cache_confirm: '確定清除',
      clear_cache_done: '已清除所有字體與離線快取（資料未受影響）',
      update_found_toast: (v) => `發現新版 v${v}，正在更新...`,
      update_latest_toast: (v) => `目前已是最新版本（v${v}）`,
      update_failed_toast: '無法連線檢查更新，請確認網路狀態。',
      update_footnote: '更新或清除快取皆只會處理程式與字體暫存，手機內已儲存的物品、訂閱、分類與設定資料皆會完整保留。',
      // Extra Costs
      extra_costs_title: '附加費用',
      extra_costs_total: (val) => `總計 ${val}`,
      extra_costs_add: '新增',
      extra_costs_modal_title: '新增附加費用',
      extra_costs_field_title: '標題',
      extra_costs_field_title_ph: '例：保護貼、手機殼、維修費用等',
      extra_costs_field_amount: '金額',
      extra_costs_field_date: '購買日期',
      extra_costs_incl_short: (val) => `含附加 ${val}`,
      extra_costs_added_toast: '已新增附加費用',
      metric_total_cost: '總花費',
      meta_base_price: '物品原價',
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
      field_item_note: '備註（選填）',
      field_item_note_ph: '例：官網購入、兩年保固、贈品',
      meta_item_note: '備註',
      sec_cat_icon: '分類與圖示',
      field_custom_icon: '自訂圖示（Emoji）',
      sec_color: '低飽和標籤配色',
      detail_title: '物品詳情',
      metric_price: '購入金額',
      metric_daily: '每日成本',
      metric_days: '持有天數',
      meta_purchase_date: '購入日期',
      meta_target_daily: '目標每日成本',
      meta_goal_remain: '達標預估',
      goal_remain_days: (d) => `再持有 ${d} 天達標`,
      days_unit: '天',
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
      sort_priceDesc: '总金额由高到低',
      sort_priceAsc: '总金额由低到高',
      sort_dailyCostDesc: '每日成本由高到低',
      sort_dailyCostAsc: '每日成本由低到高',
      sort_daysOwnedDesc: '持有天数由高到低',
      sort_daysOwnedAsc: '持有天数由低到高',
      sub_sort_renewalAsc: '下次扣款最近',
      sub_sort_monthlyDesc: '每月费用由高到低',
      sub_sort_monthlyAsc: '每月费用由低到高',
      sub_sort_priceDesc: '每期金额由高到低',
      sub_sort_priceAsc: '每期金额由低到高',
      sub_sort_newest: '最新加入',
      search_placeholder: '搜索物品、分类或备注',
      sub_search_placeholder: '搜索订阅名称、分类或备注',
      total_assets: '总资产',
      daily_cost_est: '预计每日成本',
      per_day: '/天',
      per_month: '/月',
      per_year: '/年',
      per_week: '/周',
      per_quarter: '/季',
      per_semiannually: '/半年',
      days_owned: '持有天数',
      goal_reached_badge: '已达标',
      item_in_use: '使用中',
      item_stopped: '已停用',
      field_usage_status: '使用状态',
      field_end_date: '结束使用日期',
      meta_end_date: '结束使用日期',
      item_stop_action: '结束使用（标记停用）',
      item_resume_action: '恢复使用中',
      toast_item_stopped: '已标记为停用并锁定持有天数',
      toast_item_resumed: '已恢复为使用中',
      empty_home_title: '目前没有物品记录',
      empty_home_sub: '点击右上角“+”添加你的第一件物品',
      add_first_item: '添加物品',
      load_sample: '载入示例物品',
      cat_quick_label: '分类标签',
      cat_manage_btn: '删除分类',
      cat_done_btn: '完成',
      cat_add_ph: '输入新分类名称',
      cat_add_btn: '新增',
      cat_added_toast: (c) => `已新增分类“${c}”`,
      cat_exists_toast: '此分类已存在',
      cat_deleted_toast: (c) => `已删除分类“${c}”`,
      cat_min_one_toast: '至少需保留一个分类',
      cat_mgr_title: '分类管理',
      cat_mgr_items_tab: '物品分类',
      cat_mgr_subs_tab: '订阅分类',
      delete_short: '删除',
      sec_ai: 'AI 功能',
      ai_settings_btn: 'AI 功能设置',
      ai_configured: '已设置',
      ai_not_configured: '未设置',
      ai_modal_title: 'AI 功能设置',
      ai_key_label: 'Gemini API Key（仅保存在本机）',
      ai_key_ph: '粘贴 AQ.... 或 AIza... 开头的密钥',
      ai_key_desc: '设置你自己的 Google AI Studio（Gemini）API Key 后，即可在新增／编辑“物品”或“订阅”时，依名称一键生成和纸低饱和扁平插画风图标。此密钥仅保存在你的设备本机，不会上传到 GitHub，也不会导出到 JSON 备份文件。',
      ai_clear_key: '清除已保存的密钥',
      ai_key_saved: '已保存 Gemini API Key',
      ai_key_cleared: '已清除 Gemini API Key',
      ai_gen_btn: 'AI 依名称生成图标',
      ai_generating: 'AI 生成中...',
      ai_clear_icon: '改回使用 Emoji 图标',
      ai_need_name: '请先输入名称再生成 AI 图标',
      ai_need_key: '请先至“设置 → AI 功能设置”填写 Gemini API Key',
      ai_gen_success: (name) => `已为“${name}”生成 AI 插画图标`,
      ai_quota_err: '目前 Gemini 免费方案配额暂时受限或已达上限，请稍后再试',
      ai_call_err: (msg) => `Gemini API 调用失败：${msg}`,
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
      cycle_semiannually: '半年',
      cycle_yearly: '每年',
      sub_detail_title: '订阅详情',
      sub_form_add: '新增订阅',
      sub_form_edit: '编辑订阅',
      sub_field_name: '订阅名称',
      sub_field_name_ph: '例：iCloud+ 200GB',
      sub_field_price: '每期费用',
      sub_field_cycle: '扣款周期',
      sub_field_purchase_date: '购买日期',
      sub_field_end_date: '结束使用日期',
      sub_ended_on: (d) => `结束于 ${d}`,
      sub_field_note: '备注（选填）',
      sub_field_note_ph: '例：信用卡自动扣款、家庭方案',
      sub_field_active: '当前订阅状态',
      sub_metric_cycle: '每期费用',
      sub_metric_monthly: '折合每月',
      sub_metric_daily: '折合每日',
      sub_meta_cycle: '扣款周期',
      sub_meta_purchase_date: '购买日期',
      sub_meta_end_date: '结束使用日期',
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
      avg_days_owned: '平均持有天数',
      lowest_daily_title: '每日成本最低',
      no_stats_yet: '暂无统计数据',
      category_breakdown: '资产分类统计',
      no_category_data: '暂无分类数据',
      sec_general: '常规',
      default_currency: '默认货币',
      app_language: '应用语言',
      lang_footnote: '切换语言后将立即生效。',
      sec_appearance: '外观与字体',
      appearance_label: '外观主题',
      appearance_light: '浅色',
      appearance_dark: '深色',
      appearance_system: '跟随系统',
      font_label: '字体选择',
      font_sheet_title: '选择字体',
      font_preview_sample: '物账本 $1,280 · $16.50/天',
      font_changed_toast: (name) => `已切换字体为“${name}”`,
      sec_display: '界面与分类',
      show_search_btn: '显示搜索按钮',
      sec_backup: '数据备份',
      export_btn: '导出',
      import_btn: '导入',
      backup_footnote: '将物品记录、订阅记录与自定义分类一并导出为 JSON 备份文件（不含 API Key）。导入只会新增新记录，不会覆盖已有数据。',
      sec_update: '版本与更新',
      check_update_btn: '检查更新',
      checking_update: '正在检查更新...',
      clear_cache_btn: '清除缓存',
      clear_cache_title: '清除缓存',
      clear_cache_msg: '将清除所有字体与离线缓存以释放空间，不会影响手机内已保存的物品、订阅、分类与设置数据。',
      clear_cache_confirm: '确定清除',
      clear_cache_done: '已清除所有字体与离线缓存（数据未受影响）',
      update_found_toast: (v) => `发现新版 v${v}，正在更新...`,
      update_latest_toast: (v) => `目前已是最新版本（v${v}）`,
      update_failed_toast: '无法连接服务器检查更新，请确认网络状态。',
      update_footnote: '更新或清除缓存均只处理程序与字体暂存，手机内已保存的物品、订阅、分类与设置数据都会完整保留。',
      extra_costs_title: '附加费用',
      extra_costs_total: (val) => `总计 ${val}`,
      extra_costs_add: '添加',
      extra_costs_modal_title: '添加附加费用',
      extra_costs_field_title: '标题',
      extra_costs_field_title_ph: '例如：购买配件、维修费用等',
      extra_costs_field_amount: '金额',
      extra_costs_field_date: '购买日期',
      extra_costs_incl_short: (val) => `含附加 ${val}`,
      extra_costs_added_toast: '已添加附加费用',
      metric_total_cost: '总花费',
      meta_base_price: '物品原价',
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
      field_item_note: '备注（选填）',
      field_item_note_ph: '例：官网购入、两年保修、赠品',
      meta_item_note: '备注',
      sec_cat_icon: '分类与图标',
      field_custom_icon: '自定义图标（Emoji）',
      sec_color: '低饱和标签配色',
      detail_title: '物品详情',
      metric_price: '购入金额',
      metric_daily: '每日成本',
      metric_days: '持有天数',
      meta_purchase_date: '购入日期',
      meta_target_daily: '目标每日成本',
      meta_goal_remain: '达标预估',
      goal_remain_days: (d) => `再持有 ${d} 天达标`,
      days_unit: '天',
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
      sort_priceDesc: 'Total Price: High to Low',
      sort_priceAsc: 'Total Price: Low to High',
      sort_dailyCostDesc: 'Daily Cost: High to Low',
      sort_dailyCostAsc: 'Daily Cost: Low to High',
      sort_daysOwnedDesc: 'Days Owned: High to Low',
      sort_daysOwnedAsc: 'Days Owned: Low to High',
      sub_sort_renewalAsc: 'Next Renewal',
      sub_sort_monthlyDesc: 'Monthly Cost: High to Low',
      sub_sort_monthlyAsc: 'Monthly Cost: Low to High',
      sub_sort_priceDesc: 'Cycle Price: High to Low',
      sub_sort_priceAsc: 'Cycle Price: Low to High',
      sub_sort_newest: 'Newest First',
      search_placeholder: 'Search items, categories, or notes',
      sub_search_placeholder: 'Search subscriptions, categories, or notes',
      total_assets: 'Total Assets',
      daily_cost_est: 'Est. Daily Cost',
      per_day: '/day',
      per_month: '/mo',
      per_year: '/yr',
      per_week: '/wk',
      per_quarter: '/qtr',
      per_semiannually: '/6mo',
      days_owned: 'Days Owned',
      goal_reached_badge: 'Goal Met',
      item_in_use: 'In Use',
      item_stopped: 'Stopped',
      field_usage_status: 'Usage Status',
      field_end_date: 'End of Use Date',
      meta_end_date: 'Ended On',
      item_stop_action: 'Mark as Stopped',
      item_resume_action: 'Mark as In Use',
      toast_item_stopped: 'Item marked as stopped',
      toast_item_resumed: 'Item restored to In Use',
      empty_home_title: 'No Items Yet',
      empty_home_sub: 'Tap "+" in the top-right to add your first item',
      add_first_item: 'Add Item',
      load_sample: 'Load Sample Items',
      cat_quick_label: 'Categories',
      cat_manage_btn: 'Delete',
      cat_done_btn: 'Done',
      cat_add_ph: 'New category name',
      cat_add_btn: 'Add',
      cat_added_toast: (c) => `Added category "${c}"`,
      cat_exists_toast: 'Category already exists',
      cat_deleted_toast: (c) => `Deleted category "${c}"`,
      cat_min_one_toast: 'Keep at least one category',
      cat_mgr_title: 'Manage Categories',
      cat_mgr_items_tab: 'Item Categories',
      cat_mgr_subs_tab: 'Sub Categories',
      delete_short: 'Delete',
      sec_ai: 'AI Features',
      ai_settings_btn: 'AI Settings',
      ai_configured: 'Configured',
      ai_not_configured: 'Not Set',
      ai_modal_title: 'AI Settings',
      ai_key_label: 'Gemini API Key (Stored Locally Only)',
      ai_key_ph: 'Paste key starting with AQ.... or AIza...',
      ai_key_desc: 'Add your Google AI Studio (Gemini) API Key to generate custom Washi flat 2D illustration icons by item or subscription name. Your key stays strictly on this device and is never uploaded or exported.',
      ai_clear_key: 'Clear Saved API Key',
      ai_key_saved: 'Gemini API Key saved',
      ai_key_cleared: 'Gemini API Key cleared',
      ai_gen_btn: 'Generate Icon with AI',
      ai_generating: 'Generating...',
      ai_clear_icon: 'Switch back to Emoji',
      ai_need_name: 'Enter a name before generating an AI icon',
      ai_need_key: 'Set your Gemini API Key in Settings → AI Settings first',
      ai_gen_success: (name) => `Generated AI icon for "${name}"`,
      ai_quota_err: 'Gemini free-tier quota is temporarily limited. Please try again later.',
      ai_call_err: (msg) => `Gemini API error: ${msg}`,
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
      cycle_semiannually: '6 Mos',
      cycle_yearly: 'Yearly',
      sub_detail_title: 'Subscription',
      sub_form_add: 'New Subscription',
      sub_form_edit: 'Edit Subscription',
      sub_field_name: 'Service Name',
      sub_field_name_ph: 'e.g. iCloud+ 200GB',
      sub_field_price: 'Cycle Amount',
      sub_field_cycle: 'Billing Cycle',
      sub_field_purchase_date: 'Purchase Date',
      sub_field_end_date: 'End Date',
      sub_ended_on: (d) => `Ended ${d}`,
      sub_field_note: 'Note (optional)',
      sub_field_note_ph: 'e.g. Auto-pay card, family plan',
      sub_field_active: 'Subscription Status',
      sub_metric_cycle: 'Per Cycle',
      sub_metric_monthly: 'Monthly Eq.',
      sub_metric_daily: 'Daily Eq.',
      sub_meta_cycle: 'Billing Cycle',
      sub_meta_purchase_date: 'Purchase Date',
      sub_meta_end_date: 'End Date',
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
      avg_days_owned: 'Avg. Days Owned',
      lowest_daily_title: 'Lowest Daily Cost',
      no_stats_yet: 'No statistics yet',
      category_breakdown: 'Assets by Category',
      no_category_data: 'No category data yet',
      sec_general: 'General',
      default_currency: 'Currency',
      app_language: 'Language',
      lang_footnote: 'Language changes apply immediately.',
      sec_appearance: 'Appearance & Font',
      appearance_label: 'Appearance',
      appearance_light: 'Light',
      appearance_dark: 'Dark',
      appearance_system: 'System',
      font_label: 'Font',
      font_sheet_title: 'Choose Font',
      font_preview_sample: 'ItemLedger $1,280 · $16.50/day',
      font_changed_toast: (name) => `Font changed to "${name}"`,
      sec_display: 'Display & Categories',
      show_search_btn: 'Show Search Button',
      sec_backup: 'Backup & Restore',
      export_btn: 'Export',
      import_btn: 'Import',
      backup_footnote: 'Export items, subscriptions, and custom categories as JSON (excludes API Key). Importing only adds new records without overwriting existing ones.',
      sec_update: 'Version & Updates',
      check_update_btn: 'Check for Updates',
      checking_update: 'Checking for updates...',
      clear_cache_btn: 'Clear Cache',
      clear_cache_title: 'Clear Cache',
      clear_cache_msg: 'Clears all font and offline caches without touching your saved items, subscriptions, categories, or settings.',
      clear_cache_confirm: 'Clear Cache',
      clear_cache_done: 'Cleared all font & offline caches (data untouched)',
      update_found_toast: (v) => `New version v${v} found, updating...`,
      update_latest_toast: (v) => `Already up to date (v${v})`,
      update_failed_toast: 'Unable to check updates. Please check your connection.',
      update_footnote: 'Updates and cache clears never touch your saved items, subscriptions, categories, or settings.',
      extra_costs_title: 'Extra Costs',
      extra_costs_total: (val) => `Total ${val}`,
      extra_costs_add: 'Add',
      extra_costs_modal_title: 'Add Extra Cost',
      extra_costs_field_title: 'Title',
      extra_costs_field_title_ph: 'e.g. Case, screen protector, repair',
      extra_costs_field_amount: 'Amount',
      extra_costs_field_date: 'Purchase Date',
      extra_costs_incl_short: (val) => `incl. ${val} extra`,
      extra_costs_added_toast: 'Extra cost added',
      metric_total_cost: 'Total Cost',
      meta_base_price: 'Base Price',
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
      field_item_note: 'Note (optional)',
      field_item_note_ph: 'e.g. Official store, 2-year warranty, gift',
      meta_item_note: 'Note',
      sec_cat_icon: 'Category & Icon',
      field_custom_icon: 'Custom Icon (Emoji)',
      sec_color: 'Muted Label Color',
      detail_title: 'Item Details',
      metric_price: 'Price',
      metric_daily: 'Daily Cost',
      metric_days: 'Days Owned',
      meta_purchase_date: 'Purchased',
      meta_target_daily: 'Target Daily Cost',
      meta_goal_remain: 'Goal Progress',
      goal_remain_days: (d) => `${d} more days to goal`,
      days_unit: 'days',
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
  const STORAGE_ITEM_CATS_KEY = 'washi_item_ledger_item_cats_v1';
  const STORAGE_SUB_CATS_KEY = 'washi_item_ledger_sub_cats_v1';
  const STORAGE_SETTINGS_KEY = 'washi_item_ledger_settings_v1';
  const GEMINI_KEY_STORAGE = 'itemledger_gemini_key_v1';

  /* ----------------------------- App State ---------------------------------- */
  const state = {
    activeTab: 'home',
    items: [],
    subscriptions: [],
    itemCategories: [...DEFAULT_ITEM_CATEGORIES],
    subCategories: [...DEFAULT_SUB_CATEGORIES],
    settings: {
      currencyCode: 'TWD',
      appLanguage: '繁體中文',
      appearance: 'light',
      fontFamily: 'system',
      showSearchButton: true,
      homeSortOption: 'newest',
      subsSortOption: 'renewalAsc'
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
      case 'semiannually':
        d.setMonth(d.getMonth() + 6);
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

  /* ----------------------------- Appearance & Font -------------------------- */
  const darkMediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function applyAppearance() {
    const mode = state.settings.appearance || 'light';
    const isDark = mode === 'dark' || (mode === 'system' && darkMediaQuery && darkMediaQuery.matches);
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#1A1917' : '#F5F1E8');
    }
  }

  function applyFont() {
    const fontId = state.settings.fontFamily || 'system';
    if (fontId === 'system') {
      delete document.documentElement.dataset.font;
    } else {
      document.documentElement.dataset.font = fontId;
    }
  }

  function getSelectedFontOption() {
    const id = state.settings.fontFamily || 'system';
    return FONT_OPTIONS.find((f) => f.id === id) || FONT_OPTIONS[0];
  }

  /* ----------------------------- IndexedDB Mirror (Data Safety) ------------- */
  const IDB_NAME = 'washi_item_ledger_db';
  const IDB_STORE = 'kv';

  function openLedgerIdb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('No IDB'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function mirrorToIdb(key, value) {
    openLedgerIdb()
      .then((db) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(value, key);
      })
      .catch(() => {});
  }

  function readFromIdb(key) {
    return openLedgerIdb()
      .then(
        (db) =>
          new Promise((resolve) => {
            const tx = db.transaction(IDB_STORE, 'readonly');
            const req = tx.objectStore(IDB_STORE).get(key);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(undefined);
          })
      )
      .catch(() => undefined);
  }

  async function restoreFromIdbIfNeeded() {
    // Only recover from IDB mirror if localStorage was unexpectedly cleared
    let restored = false;
    try {
      if (!localStorage.getItem(STORAGE_ITEMS_KEY)) {
        const items = await readFromIdb(STORAGE_ITEMS_KEY);
        if (Array.isArray(items) && items.length > 0) {
          state.items = items.map(normalizeItem);
          localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(state.items));
          restored = true;
        }
      }
      if (!localStorage.getItem(STORAGE_SUBS_KEY)) {
        const subs = await readFromIdb(STORAGE_SUBS_KEY);
        if (Array.isArray(subs) && subs.length > 0) {
          state.subscriptions = subs.map(normalizeSub);
          localStorage.setItem(STORAGE_SUBS_KEY, JSON.stringify(state.subscriptions));
          restored = true;
        }
      }
      if (!localStorage.getItem(STORAGE_ITEM_CATS_KEY)) {
        const cats = await readFromIdb(STORAGE_ITEM_CATS_KEY);
        if (Array.isArray(cats) && cats.length > 0) {
          state.itemCategories = normalizeCategoryList(cats, DEFAULT_ITEM_CATEGORIES);
          localStorage.setItem(STORAGE_ITEM_CATS_KEY, JSON.stringify(state.itemCategories));
          restored = true;
        }
      }
      if (!localStorage.getItem(STORAGE_SUB_CATS_KEY)) {
        const scats = await readFromIdb(STORAGE_SUB_CATS_KEY);
        if (Array.isArray(scats) && scats.length > 0) {
          state.subCategories = normalizeCategoryList(scats, DEFAULT_SUB_CATEGORIES);
          localStorage.setItem(STORAGE_SUB_CATS_KEY, JSON.stringify(state.subCategories));
          restored = true;
        }
      }
      if (!localStorage.getItem(STORAGE_SETTINGS_KEY)) {
        const s = await readFromIdb(STORAGE_SETTINGS_KEY);
        if (s && typeof s === 'object') {
          state.settings = { ...state.settings, ...s };
          if (state.settings.homeSortOption) state.home.sortOption = state.settings.homeSortOption;
          if (state.settings.subsSortOption) state.subs.sortOption = state.settings.subsSortOption;
          localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
          applyAppearance();
          applyFont();
          restored = true;
        }
      }
    } catch (_) {}
    if (restored) renderAll();
  }

  function sanitizeAiIcon(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.type === 'image' && typeof raw.data === 'string' && raw.data.startsWith('data:image/')) {
      return { type: 'image', data: raw.data, model: String(raw.model || '') };
    }
    if (raw.type === 'svg' && typeof raw.data === 'string') {
      const clean = sanitizeSvgMarkup(raw.data);
      if (clean) return { type: 'svg', data: clean, model: String(raw.model || '') };
    }
    return null;
  }

  function renderIconContent(record) {
    const ai = record && record.aiIcon;
    if (ai && ai.type === 'image' && ai.data && ai.data.startsWith('data:image/')) {
      return `<img class="ai-icon-img" src="${escHtml(ai.data)}" alt="${escHtml(record.name || '')}" />`;
    }
    if (ai && ai.type === 'svg' && ai.data) {
      return `<span class="ai-icon-svg">${ai.data}</span>`;
    }
    return escHtml((record && record.icon) || '📦');
  }

  function renderSwatchGroupsHtml(selectedHex) {
    const sel = safeHex(selectedHex).toLowerCase();
    return `
      <div class="swatch-groups">
        ${SWATCH_GROUPS.map(
          (group) => `
            <div class="swatch-group">
              <div class="swatch-group-label">${escHtml(group.family)}</div>
              <div class="swatch-grid">
                ${group.swatches
                  .map((sw) => {
                    const isSel = sw.hex.toLowerCase() === sel;
                    return `<button type="button" class="swatch-btn ${isSel ? 'selected' : ''}" data-swatch="${sw.hex}" style="background-color: ${sw.hex};" title="${escHtml(sw.name)}" aria-label="${escHtml(sw.name)}"></button>`;
                  })
                  .join('')}
              </div>
            </div>
          `
        ).join('')}
      </div>
    `;
  }

  /* ----------------------------- Gemini AI Icon Engine ---------------------- */
  function getGeminiApiKey() {
    try {
      return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
    } catch (_) {
      return '';
    }
  }

  function setGeminiApiKey(key) {
    try {
      const clean = (key || '').trim();
      if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
      sessionStorage.removeItem('itemledger_skip_image_models');
      sessionStorage.removeItem('itemledger_working_text_model');
    } catch (_) {}
  }

  function sanitizeSvgMarkup(rawSvg) {
    const match = String(rawSvg || '').match(/<svg[\s\S]*?<\/svg>/i);
    if (!match) return null;
    const parser = new DOMParser();
    const doc = parser.parseFromString(match[0], 'image/svg+xml');
    if (doc.querySelector('parsererror')) return null;
    const svg = doc.querySelector('svg');
    if (!svg) return null;
    svg.querySelectorAll('script,foreignObject,iframe,object,embed,link,style').forEach((n) => n.remove());
    svg.querySelectorAll('*').forEach((node) => {
      [...node.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = attr.value.toLowerCase();
        if (name.startsWith('on') || val.includes('javascript:') || (name === 'href' && !val.startsWith('#'))) {
          node.removeAttribute(attr.name);
        }
      });
    });
    if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', '0 0 64 64');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    return svg.outerHTML;
  }

  function compressImageDataUrl(dataUrl, maxSize = 160, quality = 0.86) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = maxSize;
          canvas.height = maxSize;
          const ctx = canvas.getContext('2d');
          // Center-crop square
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, maxSize, maxSize);
          let out = canvas.toDataURL('image/webp', quality);
          if (!out.startsWith('data:image/webp')) {
            out = canvas.toDataURL('image/jpeg', quality);
          }
          resolve(out);
        } catch (_) {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  function parseModelVersionScore(name) {
    const id = String(name || '').toLowerCase();
    const m = id.match(/gemini-(\d+)(?:\.(\d+))?/);
    const major = m ? parseInt(m[1], 10) : 0;
    const minor = m && m[2] ? parseInt(m[2], 10) : 0;
    let bonus = 0;
    if (id.includes('flash')) bonus += 0.4;
    if (id.includes('lite')) bonus -= 0.1;
    if (id.includes('exp') || id.includes('preview')) bonus -= 0.05;
    return major * 100 + minor + bonus;
  }

  function rankTextModelForFreeTier(name) {
    const id = String(name || '').toLowerCase().replace(/^models\//, '');
    const preferredOrder = [
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-flash-latest',
      'gemini-flash-lite-latest',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite'
    ];
    const exactIdx = preferredOrder.indexOf(id);
    if (exactIdx !== -1) return 2000 - exactIdx * 10;

    const isFlash = id.includes('flash');
    const isUnstable = id.includes('preview') || id.includes('exp') || id.includes('thinking');
    const isPaidTier = id.includes('neon') || id.includes('pro') || id.includes('ultra');

    if (isFlash && !isUnstable) return 1500 + parseModelVersionScore(id) * 0.1;
    if (isFlash) return 1000 + parseModelVersionScore(id) * 0.1;
    if (!isPaidTier) return 500 + parseModelVersionScore(id) * 0.1;
    return parseModelVersionScore(id) * 0.1;
  }

  async function discoverGeminiModels(apiKey) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey }
    });
    if (!res.ok) {
      let detail = '';
      try {
        const j = await res.json();
        detail = j?.error?.message || '';
      } catch (_) {}
      const err = new Error(detail || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    const json = await res.json();
    const models = Array.isArray(json.models) ? json.models : [];
    const usable = models.filter(
      (m) =>
        Array.isArray(m.supportedGenerationMethods) &&
        m.supportedGenerationMethods.includes('generateContent') &&
        typeof m.name === 'string' &&
        m.name.toLowerCase().includes('gemini')
    );

    const imageModels = usable
      .filter((m) => m.name.toLowerCase().includes('image'))
      .sort((a, b) => parseModelVersionScore(b.name) - parseModelVersionScore(a.name))
      .map((m) => m.name.replace(/^models\//, ''));

    const textModels = usable
      .filter((m) => {
        const n = m.name.toLowerCase();
        return (
          !n.includes('image') &&
          !n.includes('tts') &&
          !n.includes('audio') &&
          !n.includes('embedding') &&
          !n.includes('vision') &&
          !n.includes('robotics') &&
          !n.includes('computer-use') &&
          !n.includes('deep-research')
        );
      })
      .sort((a, b) => rankTextModelForFreeTier(b.name) - rankTextModelForFreeTier(a.name))
      .map((m) => m.name.replace(/^models\//, ''));

    return { imageModels, textModels };
  }

  async function callGeminiEndpoint(baseUrl, modelId, apiKey, body, useQueryKey = false) {
    const cleanId = modelId.replace(/^models\//, '');
    const url = useQueryKey
      ? `${baseUrl}/${encodeURIComponent(cleanId)}:generateContent?key=${encodeURIComponent(apiKey)}`
      : `${baseUrl}/${encodeURIComponent(cleanId)}:generateContent`;
    const headers = { 'Content-Type': 'application/json' };
    if (!useQueryKey) headers['x-goog-api-key'] = apiKey;
    return fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
  }

  async function generateAiIcon(name, kind, accentHex) {
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error(t('ai_need_name'));
    const apiKey = getGeminiApiKey();
    if (!apiKey) throw new Error(t('ai_need_key'));

    const tint = safeHex(accentHex);
    const kindHint = kind === 'sub' ? 'digital subscription service or app' : 'personal everyday item or gadget';

    const imgPrompt = `Create a square 1:1 minimalist app icon illustration representing "${cleanName}" (${kindHint}).
Strict style rules:
1. Low-saturation muted Morandi pastel color palette harmonized with warm washi cream (#F5F1E8) and accent color ${tint}.
2. Japanese & Korean cozy healing-style flat 2D vector illustration with simple, recognizable centered silhouette and generous breathing space.
3. Strictly flat 2D finish: NO 3D rendering, NO photorealism, NO drop shadows, NO glossy reflections, NO text, NO letters, NO watermark.
4. Soft solid pastel background harmonized with ${tint}, subject cleanly centered.`;

    const svgPrompt = `Design a crisp minimalist square icon for "${cleanName}" (${kindHint}) as a single clean <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">...</svg>.
Strict style rules:
1. Japanese & Korean cozy healing-style flat 2D vector illustration with simple, immediately recognizable geometric shapes centered inside 64x64 with 8px padding.
2. Low-saturation muted Morandi palette harmonized with warm washi paper (#F5F1E8), deep warm ink (#2E2C29), soft cream (#FDFBF7), and accent tint ${tint}.
3. Transparent background (no outer full-bleed background rectangle), strictly flat 2D: NO gradients, NO shadows, NO filters, NO text elements.
4. Output ONLY raw <svg>...</svg> markup with no markdown fences or commentary.`;

    const AI_STUDIO_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
    const VERTEX_EXPRESS_BASE = 'https://aiplatform.googleapis.com/v1/publishers/google/models';

    let imageModels = [];
    let textModels = [];
    let useVertexFallback = false;
    let lastError = '';

    try {
      const discovered = await discoverGeminiModels(apiKey);
      imageModels = discovered.imageModels;
      textModels = discovered.textModels;
    } catch (err) {
      lastError = err.message || '';
      if (apiKey.startsWith('AQ.')) {
        useVertexFallback = true;
      }
    }

    if (!imageModels.length) {
      imageModels = ['gemini-2.5-flash-image', 'gemini-3.1-flash-image-preview'];
    }
    const freeTierFallbacks = [
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-flash-latest',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite'
    ];
    const mergedTextModels = [];
    const rememberModel = (() => {
      try { return sessionStorage.getItem('itemledger_working_text_model') || ''; } catch (_) { return ''; }
    })();
    [rememberModel, ...textModels, ...freeTierFallbacks].forEach((m) => {
      if (m && !mergedTextModels.includes(m)) mergedTextModels.push(m);
    });

    const baseUrl = useVertexFallback ? VERTEX_EXPRESS_BASE : AI_STUDIO_BASE;
    const useQueryKey = useVertexFallback;

    // 1. Try image generation models first (skip immediately if free tier returns limit: 0)
    const skipImg = (() => {
      try { return sessionStorage.getItem('itemledger_skip_image_models') === '1'; } catch (_) { return false; }
    })();

    if (!skipImg) {
      for (const modelId of imageModels.slice(0, 2)) {
        try {
          const imgRes = await callGeminiEndpoint(
            baseUrl,
            modelId,
            apiKey,
            {
              contents: [{ role: 'user', parts: [{ text: imgPrompt }] }],
              generationConfig: { responseModalities: ['IMAGE', 'TEXT'] }
            },
            useQueryKey
          );
          if (imgRes.ok) {
            const imgJson = await imgRes.json();
            const parts = imgJson?.candidates?.[0]?.content?.parts || [];
            const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
            if (imgPart) {
              const mime = imgPart.inlineData.mimeType || 'image/png';
              const compressed = await compressImageDataUrl(`data:${mime};base64,${imgPart.inlineData.data}`, 160, 0.86);
              return { type: 'image', data: compressed, model: modelId };
            }
          } else {
            const j = await imgRes.json().catch(() => ({}));
            const msg = j?.error?.message || `HTTP ${imgRes.status}`;
            lastError = msg;
            if (imgRes.status === 429 && /limit:\s*0|free_tier/i.test(msg)) {
              try { sessionStorage.setItem('itemledger_skip_image_models', '1'); } catch (_) {}
              break;
            }
          }
        } catch (e) {
          lastError = e.message || lastError;
        }
      }
    }

    // 2. Fallback to Free-Tier Flash text model for crisp flat SVG icon
    for (const modelId of mergedTextModels.slice(0, 10)) {
      try {
        const svgRes = await callGeminiEndpoint(
          baseUrl,
          modelId,
          apiKey,
          {
            contents: [{ role: 'user', parts: [{ text: svgPrompt }] }]
          },
          useQueryKey
        );
        if (svgRes.ok) {
          const svgJson = await svgRes.json();
          const rawText = (svgJson?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
          const cleanSvg = sanitizeSvgMarkup(rawText);
          if (cleanSvg) {
            try { sessionStorage.setItem('itemledger_working_text_model', modelId); } catch (_) {}
            return { type: 'svg', data: cleanSvg, model: modelId };
          }
        } else {
          const j = await svgRes.json().catch(() => ({}));
          lastError = j?.error?.message || `HTTP ${svgRes.status}`;
        }
      } catch (e) {
        lastError = e.message || lastError;
      }
    }

    if (/quota|rate-limit|limit:\s*0|429/i.test(lastError)) {
      throw new Error(t('ai_quota_err'));
    }
    throw new Error(t('ai_call_err', lastError || 'API Key'));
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

  /* ----------------------------- Item Metrics (Daily Only + Extra Costs) ---- */
  function getItemMetrics(item) {
    const now = new Date();
    const purchaseDate = new Date(item.purchaseDate);
    const isInUse = item.isInUse !== false;
    const effectiveEnd = !isInUse && item.endDate ? new Date(item.endDate) : now;
    const daysOwned = Math.max(1, diffCalendarDays(purchaseDate, effectiveEnd) + 1);
    const price = Number(item.price) || 0;
    const extras = Array.isArray(item.extraCosts) ? item.extraCosts : [];
    const extraTotal = extras.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
    const totalCost = price + extraTotal;
    const dailyCost = totalCost / daysOwned;

    return {
      isInUse,
      daysOwned,
      extraTotal,
      totalCost,
      dailyCost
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
      case 'semiannually':
        monthlyEquivalent = price / 6;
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

    const today = startOfLocalDay(new Date());
    const baseDate = startOfLocalDay(sub.purchaseDate || sub.nextBillingDate || new Date());
    let nextDate = baseDate;
    if (baseDate.getTime() === today.getTime()) {
      nextDate = addCycleToDate(baseDate, sub.billingCycle);
    } else {
      let guard = 0;
      while (nextDate < today && guard < 120) {
        nextDate = addCycleToDate(nextDate, sub.billingCycle);
        guard += 1;
      }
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
      case 'semiannually': return t('per_semiannually');
      case 'yearly': return t('per_year');
      case 'monthly':
      default: return t('per_month');
    }
  }

  function getCycleLabel(cycle) {
    return t(`cycle_${cycle}`) || t('cycle_monthly');
  }

  /* ----------------------------- Persistence -------------------------------- */
  function normalizeExtraCost(raw) {
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : generateUUID(),
      title: String(raw.title || '').trim() || '附加費用',
      amount: Number(raw.amount) || 0,
      date: raw.date ? new Date(raw.date).toISOString() : new Date().toISOString()
    };
  }

  function normalizeItem(raw) {
    const isInUse = raw.isInUse !== undefined ? Boolean(raw.isInUse) : true;
    const extraCosts = Array.isArray(raw.extraCosts)
      ? raw.extraCosts.filter((e) => e && Number(e.amount) > 0).map(normalizeExtraCost)
      : [];
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : generateUUID(),
      name: String(raw.name || '').trim() || 'Untitled',
      price: Number(raw.price) || 0,
      category: String(raw.category || '3C').trim() || '3C',
      icon: String(raw.icon || '📱').trim() || '📱',
      aiIcon: sanitizeAiIcon(raw.aiIcon),
      colorHex: safeHex(raw.colorHex),
      purchaseDate: raw.purchaseDate ? new Date(raw.purchaseDate).toISOString() : new Date().toISOString(),
      isInUse,
      endDate: !isInUse && raw.endDate ? new Date(raw.endDate).toISOString() : null,
      note: String(raw.note || '').replace(/\r\n/g, '\n').trim(),
      extraCosts
    };
  }

  function normalizeSub(raw) {
    const cycle = BILLING_CYCLES.includes(raw.billingCycle) ? raw.billingCycle : 'monthly';
    const rawDate = raw.purchaseDate || raw.nextBillingDate;
    const isActive = raw.isActive !== undefined ? Boolean(raw.isActive) : true;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : generateUUID(),
      name: String(raw.name || '').trim() || 'Untitled',
      price: Number(raw.price) || 0,
      billingCycle: cycle,
      category: String(raw.category || '影音').trim() || '影音',
      icon: String(raw.icon || '📺').trim() || '📺',
      aiIcon: sanitizeAiIcon(raw.aiIcon),
      colorHex: safeHex(raw.colorHex),
      purchaseDate: rawDate ? new Date(rawDate).toISOString() : new Date().toISOString(),
      isActive,
      endDate: !isActive && raw.endDate ? new Date(raw.endDate).toISOString() : null,
      note: String(raw.note || '').trim(),
      createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : new Date().toISOString()
    };
  }

  function normalizeCategoryList(raw, fallback) {
    if (!Array.isArray(raw)) return [...fallback];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      const clean = String(item || '').trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
    return out.length > 0 ? out : [...fallback];
  }

  function loadState() {
    try {
      const rawSettings = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (rawSettings) {
        const parsed = JSON.parse(rawSettings);
        state.settings = { ...state.settings, ...parsed };
      }
    } catch (_) {}

    if (state.settings.homeSortOption) {
      state.home.sortOption = state.settings.homeSortOption;
    }
    if (state.settings.subsSortOption) {
      state.subs.sortOption = state.settings.subsSortOption;
    }

    try {
      const rawItems = localStorage.getItem(STORAGE_ITEMS_KEY);
      if (rawItems) {
        const parsed = JSON.parse(rawItems);
        if (Array.isArray(parsed)) state.items = parsed.map(normalizeItem);
      }
    } catch (_) {}

    try {
      const rawSubs = localStorage.getItem(STORAGE_SUBS_KEY);
      if (rawSubs) {
        const parsed = JSON.parse(rawSubs);
        if (Array.isArray(parsed)) state.subscriptions = parsed.map(normalizeSub);
      }
    } catch (_) {}

    try {
      const rawItemCats = localStorage.getItem(STORAGE_ITEM_CATS_KEY);
      if (rawItemCats) state.itemCategories = normalizeCategoryList(JSON.parse(rawItemCats), DEFAULT_ITEM_CATEGORIES);
    } catch (_) {}

    try {
      const rawSubCats = localStorage.getItem(STORAGE_SUB_CATS_KEY);
      if (rawSubCats) state.subCategories = normalizeCategoryList(JSON.parse(rawSubCats), DEFAULT_SUB_CATEGORIES);
    } catch (_) {}
  }

  function saveItems() {
    try { localStorage.setItem(STORAGE_ITEMS_KEY, JSON.stringify(state.items)); } catch (_) {}
    mirrorToIdb(STORAGE_ITEMS_KEY, state.items);
  }

  function saveSubscriptions() {
    try { localStorage.setItem(STORAGE_SUBS_KEY, JSON.stringify(state.subscriptions)); } catch (_) {}
    mirrorToIdb(STORAGE_SUBS_KEY, state.subscriptions);
  }

  function saveCategories() {
    try {
      localStorage.setItem(STORAGE_ITEM_CATS_KEY, JSON.stringify(state.itemCategories));
      localStorage.setItem(STORAGE_SUB_CATS_KEY, JSON.stringify(state.subCategories));
    } catch (_) {}
    mirrorToIdb(STORAGE_ITEM_CATS_KEY, state.itemCategories);
    mirrorToIdb(STORAGE_SUB_CATS_KEY, state.subCategories);
  }

  function saveSettings() {
    try { localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings)); } catch (_) {}
    mirrorToIdb(STORAGE_SETTINGS_KEY, state.settings);
  }

  function addCategory(kind, name) {
    const clean = String(name || '').trim();
    if (!clean) return { ok: false, reason: 'empty' };
    const list = kind === 'sub' ? state.subCategories : state.itemCategories;
    if (list.includes(clean)) return { ok: false, reason: 'exists' };
    list.push(clean);
    saveCategories();
    return { ok: true, value: clean };
  }

  function deleteCategory(kind, name) {
    const list = kind === 'sub' ? state.subCategories : state.itemCategories;
    if (list.length <= 1) return { ok: false, reason: 'min_one' };
    const idx = list.indexOf(name);
    if (idx === -1) return { ok: false, reason: 'missing' };
    list.splice(idx, 1);
    saveCategories();
    if (kind === 'sub' && state.subs.selectedCategory === name) {
      state.subs.selectedCategory = '__ALL__';
    }
    if (kind === 'item' && state.home.selectedCategory === name) {
      state.home.selectedCategory = '__ALL__';
    }
    return { ok: true };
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
        aiIcon: null,
        colorHex: '#A8BAC2',
        purchaseDate: daysAgo(210),
        isInUse: true,
        endDate: null,
        note: 'Apple 官網購入，含 AppleCare+'
      },
      {
        id: generateUUID(),
        name: 'AirPods Pro 2',
        price: 7490,
        category: '3C',
        icon: '🎧',
        aiIcon: null,
        colorHex: '#A9B6A0',
        purchaseDate: daysAgo(320),
        isInUse: true,
        endDate: null,
        note: 'USB-C 版本'
      },
      {
        id: generateUUID(),
        name: '手沖濾杯與溫控壺',
        price: 3280,
        category: '生活',
        icon: '☕️',
        aiIcon: null,
        colorHex: '#C4AE91',
        purchaseDate: daysAgo(95),
        isInUse: true,
        endDate: null,
        note: ''
      },
      {
        id: generateUUID(),
        name: '極簡帆布後背包',
        price: 2650,
        category: '包袋',
        icon: '🎒',
        aiIcon: null,
        colorHex: '#C6A3A2',
        purchaseDate: daysAgo(140),
        isInUse: true,
        endDate: null,
        note: ''
      }
    ];
    state.items.push(...samples);
    saveItems();
    renderAll();
    showToast(t('toast_sample_loaded'));
  }

  function loadSampleSubs() {
    const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
    const samples = [
      {
        id: generateUUID(),
        name: 'iCloud+ 200GB',
        price: 90,
        billingCycle: 'monthly',
        category: '雲端',
        icon: '☁️',
        aiIcon: null,
        colorHex: '#A8BAC2',
        purchaseDate: daysAgo(25),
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
        aiIcon: null,
        colorHex: '#A9B6A0',
        purchaseDate: daysAgo(18),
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
        aiIcon: null,
        colorHex: '#C6A3A2',
        purchaseDate: daysAgo(317),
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
    chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
    check: `<svg class="popover-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="16.65" y1="16.65" x2="21" y2="21"></line></svg>`,
    closeX: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    dollar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 1.5 5 4.5a2.5 2.5 0 0 1-5 0"></path><line x1="12" y1="6.5" x2="12" y2="17.5"></line></svg>`,
    globe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><line x1="3" y1="12" x2="21" y2="12"></line><path d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"></path></svg>`,
    tag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>`,
    sparkle: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"/></svg>`,
    moonSun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`,
    fontAa: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line></svg>`,
    upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 16h5v5"></path></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>`,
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
      if (span && span.dataset.i18n) span.textContent = t(span.dataset.i18n);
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
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          (i.note && i.note.toLowerCase().includes(q)) ||
          (Array.isArray(i.extraCosts) && i.extraCosts.some((e) => e.title.toLowerCase().includes(q)))
      );
    }

    const sorted = [...list];
    switch (state.home.sortOption) {
      case 'priceDesc':
        sorted.sort((a, b) => getItemMetrics(b).totalCost - getItemMetrics(a).totalCost);
        break;
      case 'priceAsc':
        sorted.sort((a, b) => getItemMetrics(a).totalCost - getItemMetrics(b).totalCost);
        break;
      case 'dailyCostDesc':
        sorted.sort((a, b) => getItemMetrics(b).dailyCost - getItemMetrics(a).dailyCost);
        break;
      case 'dailyCostAsc':
        sorted.sort((a, b) => getItemMetrics(a).dailyCost - getItemMetrics(b).dailyCost);
        break;
      case 'daysOwnedDesc':
        sorted.sort((a, b) => getItemMetrics(b).daysOwned - getItemMetrics(a).daysOwned);
        break;
      case 'daysOwnedAsc':
        sorted.sort((a, b) => getItemMetrics(a).daysOwned - getItemMetrics(b).daysOwned);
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
    const totalAssets = filtered.reduce((acc, i) => acc + getItemMetrics(i).totalCost, 0);
    // Ongoing daily cost counts items currently in use
    const estDailyCost = filtered
      .filter((i) => i.isInUse !== false)
      .reduce((acc, i) => acc + getItemMetrics(i).dailyCost, 0);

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
          <button type="button" class="item-row-card ${m.isInUse ? '' : 'is-paused'}" data-item-id="${escHtml(item.id)}">
            <div class="item-icon-box" style="background-color: ${hexToRgba(item.colorHex, 0.28)};">
              ${renderIconContent(item)}
            </div>
            <div class="item-info">
              <div class="item-title-line">
                <span class="item-name">${escHtml(item.name)}</span>
                ${!m.isInUse ? `<span class="paused-badge">${escHtml(t('item_stopped'))}</span>` : ''}
              </div>
              <div class="item-price">
                ${escHtml(formatWhole(m.totalCost))}${m.extraTotal > 0 ? ` <span style="font-size:12px; font-weight:500;">(${escHtml(t('extra_costs_incl_short', formatWhole(m.extraTotal)))})</span>` : ''}
              </div>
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
      case 'monthlyAsc':
        sorted.sort((a, b) => getSubMetrics(a).monthlyEquivalent - getSubMetrics(b).monthlyEquivalent);
        break;
      case 'priceDesc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'priceAsc':
        sorted.sort((a, b) => a.price - b.price);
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
          ? sub.endDate
            ? t('sub_ended_on', formatDisplayDate(sub.endDate))
            : t('sub_paused')
          : m.daysUntilRenewal === 0
            ? t('sub_due_today')
            : t('sub_due_in', m.daysUntilRenewal);
        const isSoon = sub.isActive && m.daysUntilRenewal <= 3;

        html += `
          <button type="button" class="item-row-card ${sub.isActive ? '' : 'is-paused'}" data-sub-id="${escHtml(sub.id)}">
            <div class="item-icon-box" style="background-color: ${hexToRgba(sub.colorHex, 0.28)};">
              ${renderIconContent(sub)}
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
    const avgDaysOwned =
      items.length > 0
        ? Math.round(items.reduce((acc, i) => acc + getItemMetrics(i).daysOwned, 0) / items.length)
        : 0;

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
    const scopedTotal = scopedItems.reduce((acc, i) => acc + getItemMetrics(i).totalCost, 0);

    const grouped = new Map();
    for (const item of scopedItems) {
      if (!grouped.has(item.category)) {
        grouped.set(item.category, { category: item.category, amount: 0, colorHex: item.colorHex });
      }
      grouped.get(item.category).amount += getItemMetrics(item).totalCost;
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
              <span style="color: var(--accent-sage); display:inline-flex;">${ICONS.calendar}</span>
              <span>${escHtml(t('avg_days_owned'))}</span>
            </div>
            <div class="summary-value">${items.length === 0 ? '—' : `${avgDaysOwned.toLocaleString('en-US')} ${escHtml(t('days_unit'))}`}</div>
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
                   ${renderIconContent(lowestDailyItem)}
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
    const hasAiKey = Boolean(getGeminiApiKey());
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

      <div class="settings-section-header">${escHtml(t('sec_appearance'))}</div>
      <div class="washi-card pad-16" style="display:flex; flex-direction:column; gap:14px;">
        <div style="display:flex; align-items:center; gap:12px;">
          <div class="icon-badge" style="background-color: var(--accent-oat);">${ICONS.moonSun}</div>
          <span class="settings-label">${escHtml(t('appearance_label'))}</span>
        </div>
        <div class="segmented-control" id="segAppearance">
          <button type="button" class="segmented-option ${(s.appearance || 'light') === 'light' ? 'active' : ''}" data-appearance="light">${escHtml(t('appearance_light'))}</button>
          <button type="button" class="segmented-option ${s.appearance === 'dark' ? 'active' : ''}" data-appearance="dark">${escHtml(t('appearance_dark'))}</button>
          <button type="button" class="segmented-option ${s.appearance === 'system' ? 'active' : ''}" data-appearance="system">${escHtml(t('appearance_system'))}</button>
        </div>
        <div class="settings-divider"></div>
        <button type="button" class="settings-row" id="btnFontPicker" style="padding:2px 0 0;">
          <div class="icon-badge" style="background-color: var(--accent-slate);">${ICONS.fontAa}</div>
          <span class="settings-label">${escHtml(t('font_label'))}</span>
          <span class="version-pill">${escHtml(getSelectedFontOption().name)}</span>
          <span style="width:16px; height:16px; color:var(--text-secondary); display:inline-flex;">${ICONS.chevronRight}</span>
        </button>
      </div>

      <div class="settings-section-header">${escHtml(t('sec_ai'))}</div>
      <div class="washi-card pad-16">
        <button type="button" class="settings-row" id="btnAiSettings" style="padding:0;">
          <div class="icon-badge" style="background-color: var(--accent-rose);">${ICONS.sparkle}</div>
          <span class="settings-label">${escHtml(t('ai_settings_btn'))}</span>
          <span class="${hasAiKey ? 'status-pill-ok' : 'version-pill'}">${escHtml(hasAiKey ? t('ai_configured') : t('ai_not_configured'))}</span>
        </button>
      </div>

      <div class="settings-section-header">${escHtml(t('sec_display'))}</div>
      <div class="washi-card pad-16">
        <button type="button" class="settings-row" id="btnCatManager">
          <div class="icon-badge" style="background-color: var(--accent-oat);">${ICONS.tag}</div>
          <span class="settings-label">${escHtml(t('cat_mgr_title'))}</span>
          <span style="width:16px; height:16px; color:var(--text-secondary); display:inline-flex;">${ICONS.chevronRight}</span>
        </button>
        <div class="settings-divider"></div>
        <div class="settings-row">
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
        <button type="button" class="settings-row" id="btnCheckUpdate" ${state.updateCheck.checking ? 'disabled' : ''}>
          <div class="icon-badge" style="background-color: var(--accent-lavender);">
            <span class="${state.updateCheck.checking ? 'spin-icon' : ''}" style="display:inline-flex;">${ICONS.refresh}</span>
          </div>
          <span class="settings-label">${escHtml(state.updateCheck.checking ? t('checking_update') : t('check_update_btn'))}</span>
          <span class="version-pill">v${escHtml(APP_VERSION)}</span>
        </button>
        <div class="settings-divider"></div>
        <button type="button" class="settings-row" id="btnClearCache">
          <div class="icon-badge" style="background-color: var(--accent-rose);">${ICONS.trash}</div>
          <span class="settings-label">${escHtml(t('clear_cache_btn'))}</span>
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

    document.querySelectorAll('#segAppearance .segmented-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.appearance = btn.dataset.appearance;
        applyAppearance();
        saveSettings();
        renderSettings();
      });
    });

    document.getElementById('btnFontPicker')?.addEventListener('click', openFontPickerSheet);
    document.getElementById('btnAiSettings')?.addEventListener('click', openAiKeySheet);
    document.getElementById('btnCatManager')?.addEventListener('click', () => openCategoryManagerSheet('item'));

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
    document.getElementById('btnClearCache')?.addEventListener('click', confirmClearAllCaches);
  }

  function renderAll() {
    updateChrome();
    renderHome();
    renderSubs();
    renderStats();
    renderSettings();
  }

  /* ----------------------------- Font Picker Sheet -------------------------- */
  function openFontPickerSheet() {
    state.sheet = { type: 'font-picker' };
    const currentId = state.settings.fontFamily || 'system';

    el.sheetContainer.innerHTML = `
      <div class="sheet-header">
        <button type="button" class="sheet-action-btn" id="btnSheetClose">${escHtml(t('close'))}</button>
        <h2 class="sheet-title">${escHtml(t('font_sheet_title'))}</h2>
        <span style="width:40px;"></span>
      </div>
      <div class="sheet-body">
        <div class="font-option-list">
          ${FONT_OPTIONS.map(
            (f) => `
              <button type="button" class="font-option-card ${f.id === currentId ? 'active' : ''}" data-font-id="${escHtml(f.id)}">
                <div class="font-option-head">
                  <div>
                    <div class="font-option-title">${escHtml(f.name)}</div>
                    <div class="font-option-sub">${escHtml(f.desc)}</div>
                  </div>
                  ${f.id === currentId ? ICONS.check : ''}
                </div>
              </button>
            `
          ).join('')}
        </div>
      </div>
    `;

    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');

    document.getElementById('btnSheetClose')?.addEventListener('click', closeSheet);
    el.sheetContainer.querySelectorAll('[data-font-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenId = btn.dataset.fontId;
        state.settings.fontFamily = chosenId;
        applyFont();
        saveSettings();
        const opt = getSelectedFontOption();
        closeSheet();
        renderSettings();
        showToast(t('font_changed_toast', opt.name));
      });
    });
  }

  /* ----------------------------- AI Key Settings Sheet ---------------------- */
  function openAiKeySheet() {
    const currentKey = getGeminiApiKey();
    state.sheet = { type: 'ai-settings' };

    el.sheetContainer.innerHTML = `
      <div class="sheet-header">
        <button type="button" class="sheet-action-btn" id="btnSheetClose">${escHtml(t('cancel'))}</button>
        <h2 class="sheet-title">${escHtml(t('ai_modal_title'))}</h2>
        <button type="button" class="sheet-action-btn primary" id="btnSaveAiKey">${escHtml(t('save'))}</button>
      </div>
      <div class="sheet-body">
        <div class="washi-card pad-16 form-group">
          <div class="form-field">
            <label for="inpGeminiKey">${escHtml(t('ai_key_label'))}</label>
            <input id="inpGeminiKey" class="form-input" type="password" value="${escHtml(currentKey)}" placeholder="${escHtml(t('ai_key_ph'))}" autocomplete="off" />
          </div>
          <div class="settings-desc" style="margin-top:0; font-size:13px; line-height:1.6;">
            ${escHtml(t('ai_key_desc'))}
          </div>
        </div>
        ${
          currentKey
            ? `<button type="button" class="btn-danger-text" id="btnClearAiKey">${escHtml(t('ai_clear_key'))}</button>`
            : ''
        }
      </div>
    `;

    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');

    document.getElementById('btnSheetClose')?.addEventListener('click', closeSheet);
    document.getElementById('btnClearAiKey')?.addEventListener('click', () => {
      const inp = document.getElementById('inpGeminiKey');
      if (inp) inp.value = '';
    });
    document.getElementById('btnSaveAiKey')?.addEventListener('click', () => {
      const val = (document.getElementById('inpGeminiKey')?.value || '').trim();
      setGeminiApiKey(val);
      closeSheet();
      renderSettings();
      showToast(val ? t('ai_key_saved') : t('ai_key_cleared'));
    });
  }

  /* ----------------------------- Category Manager Sheet --------------------- */
  function openCategoryManagerSheet(initialKind = 'item') {
    let activeKind = initialKind;
    state.sheet = { type: 'cat-manager' };

    el.sheetContainer.innerHTML = `
      <div class="sheet-header">
        <button type="button" class="sheet-action-btn" id="btnSheetClose">${escHtml(t('close'))}</button>
        <h2 class="sheet-title">${escHtml(t('cat_mgr_title'))}</h2>
        <span style="width:40px;"></span>
      </div>
      <div class="sheet-body">
        <div class="segmented-control" id="segCatMgr">
          <button type="button" class="segmented-option ${activeKind === 'item' ? 'active' : ''}" data-kind="item">${escHtml(t('cat_mgr_items_tab'))}</button>
          <button type="button" class="segmented-option ${activeKind === 'sub' ? 'active' : ''}" data-kind="sub">${escHtml(t('cat_mgr_subs_tab'))}</button>
        </div>

        <div class="washi-card pad-16 form-group">
          <div class="inline-add-row">
            <input id="inpCatMgrNew" class="form-input" type="text" placeholder="${escHtml(t('cat_add_ph'))}" />
            <button type="button" class="inline-add-btn" id="btnCatMgrAdd">${escHtml(t('cat_add_btn'))}</button>
          </div>
          <div class="cat-list-manage" id="catMgrList"></div>
        </div>
      </div>
    `;

    const renderList = () => {
      const list = activeKind === 'sub' ? state.subCategories : state.itemCategories;
      const box = document.getElementById('catMgrList');
      if (!box) return;
      box.innerHTML = list
        .map(
          (cat) => `
            <div class="cat-manage-item">
              <span>${escHtml(cat)}</span>
              <button type="button" class="cat-manage-del" data-del-cat="${escHtml(cat)}">${escHtml(t('delete_short'))}</button>
            </div>
          `
        )
        .join('');

      box.querySelectorAll('[data-del-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.dataset.delCat;
          const res = deleteCategory(activeKind, name);
          if (!res.ok) {
            if (res.reason === 'min_one') showToast(t('cat_min_one_toast'));
            return;
          }
          renderList();
          renderAll();
          showToast(t('cat_deleted_toast', name));
        });
      });
    };

    const doAdd = () => {
      const inp = document.getElementById('inpCatMgrNew');
      const val = (inp?.value || '').trim();
      if (!val) return;
      const res = addCategory(activeKind, val);
      if (!res.ok) {
        if (res.reason === 'exists') showToast(t('cat_exists_toast'));
        return;
      }
      inp.value = '';
      renderList();
      renderAll();
      showToast(t('cat_added_toast', val));
    };

    renderList();
    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');

    document.getElementById('btnSheetClose')?.addEventListener('click', closeSheet);
    document.getElementById('btnCatMgrAdd')?.addEventListener('click', doAdd);
    document.getElementById('inpCatMgrNew')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doAdd();
      }
    });
    el.sheetContainer.querySelectorAll('#segCatMgr .segmented-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeKind = btn.dataset.kind;
        el.sheetContainer.querySelectorAll('#segCatMgr .segmented-option').forEach((b) => {
          b.classList.toggle('active', b.dataset.kind === activeKind);
        });
        renderList();
      });
    });
  }

  /* ----------------------------- Clear All Caches (Data Safe) --------------- */
  function confirmClearAllCaches() {
    showDialog({
      title: t('clear_cache_title'),
      message: t('clear_cache_msg'),
      cancelLabel: t('cancel'),
      confirmLabel: t('clear_cache_confirm'),
      onConfirm: async () => {
        // Safely persist all user data before touching caches
        saveItems();
        saveSubscriptions();
        saveCategories();
        saveSettings();

        if ('caches' in window) {
          try {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          } catch (_) {}
        }

        try {
          sessionStorage.removeItem('itemledger_skip_image_models');
          sessionStorage.removeItem('itemledger_working_text_model');
        } catch (_) {}

        showToast(t('clear_cache_done'), 2800);
      }
    });
  }

  /* ----------------------------- Add Extra Cost Modal ----------------------- */
  function openAddExtraCostDialog(onAdd) {
    const todayStr = toDateInputValue(new Date().toISOString());
    el.dialogBox.classList.add('form-dialog');
    el.dialogBox.innerHTML = `
      <h3 class="dialog-title">${escHtml(t('extra_costs_modal_title'))}</h3>
      <div class="form-group" style="margin-bottom: 18px;">
        <div class="form-field">
          <label for="dlgExtraTitle">${escHtml(t('extra_costs_field_title'))}</label>
          <input id="dlgExtraTitle" class="form-input" type="text" placeholder="${escHtml(t('extra_costs_field_title_ph'))}" />
        </div>
        <div class="form-field">
          <label for="dlgExtraAmount">${escHtml(t('extra_costs_field_amount'))} (${escHtml(state.settings.currencyCode)})</label>
          <input id="dlgExtraAmount" class="form-input" type="number" inputmode="decimal" min="0" step="any" placeholder="0.00" />
        </div>
        <div class="form-field">
          <label for="dlgExtraDate">${escHtml(t('extra_costs_field_date'))}</label>
          <input id="dlgExtraDate" class="form-input" type="date" value="${escHtml(todayStr)}" />
        </div>
      </div>
      <div class="dialog-actions">
        <button type="button" class="dialog-btn" id="dlgCancel">${escHtml(t('close'))}</button>
        <button type="button" class="dialog-btn primary" id="dlgExtraConfirm" disabled>${escHtml(t('extra_costs_add'))}</button>
      </div>
    `;
    el.dialogBackdrop.classList.remove('hidden');

    const titleInp = document.getElementById('dlgExtraTitle');
    const amountInp = document.getElementById('dlgExtraAmount');
    const dateInp = document.getElementById('dlgExtraDate');
    const confirmBtn = document.getElementById('dlgExtraConfirm');

    const syncBtn = () => {
      if (confirmBtn) {
        confirmBtn.disabled = !(titleInp.value.trim().length > 0 && Number(amountInp.value) > 0);
      }
    };

    titleInp?.addEventListener('input', syncBtn);
    amountInp?.addEventListener('input', syncBtn);
    document.getElementById('dlgCancel')?.addEventListener('click', closeDialog);
    confirmBtn?.addEventListener('click', () => {
      const title = titleInp.value.trim();
      const amount = Number(amountInp.value);
      if (!title || !(amount > 0)) return;
      const entry = {
        id: generateUUID(),
        title,
        amount,
        date: fromDateInputValue(dateInp.value || todayStr)
      };
      closeDialog();
      onAdd(entry);
    });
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

        // Ensure all user data is flushed to both localStorage & IndexedDB before reload
        saveItems();
        saveSubscriptions();
        saveCategories();
        saveSettings();

        if ('serviceWorker' in navigator) {
          try {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.unregister()));
          } catch (_) {}
        }

        // Only clear app asset caches (preserve persistent font cache & NEVER touch localStorage/IndexedDB)
        if ('caches' in window) {
          try {
            const keys = await caches.keys();
            await Promise.all(keys.filter((k) => k !== FONT_CACHE_NAME).map((k) => caches.delete(k)));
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

  /* ----------------------------- Shared Form Helper: Category + AI Icon ----- */
  function bindCategoryAndIconControls({ kind, draft, getNameFn, syncVisualFn }) {
    let manageCats = false;
    let isGenerating = false;

    const renderCategoryChips = () => {
      const list = kind === 'sub' ? state.subCategories : state.itemCategories;
      const chipBox = document.getElementById('catChipList');
      if (!chipBox) return;

      chipBox.innerHTML = list
        .map(
          (cat) => `
            <button type="button" class="chip-btn" data-quick-cat="${escHtml(cat)}">
              <span>${escHtml(cat)}</span>
              ${manageCats ? `<span class="chip-del-x" data-del-chip="${escHtml(cat)}" aria-label="刪除分類">✕</span>` : ''}
            </button>
          `
        )
        .join('');

      chipBox.querySelectorAll('[data-quick-cat]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const cat = btn.dataset.quickCat;
          if (manageCats && e.target.closest('[data-del-chip]')) {
            e.stopPropagation();
            const res = deleteCategory(kind, cat);
            if (!res.ok) {
              if (res.reason === 'min_one') showToast(t('cat_min_one_toast'));
              return;
            }
            const nextList = kind === 'sub' ? state.subCategories : state.itemCategories;
            if (draft.category === cat) draft.category = nextList[0] || t('uncategorized');
            renderCategoryChips();
            syncVisualFn();
            showToast(t('cat_deleted_toast', cat));
            return;
          }
          if (manageCats) return;
          draft.category = cat;
          syncVisualFn();
        });
      });

      syncVisualFn();
    };

    const updateIconPreview = () => {
      const box = document.getElementById('iconPreviewBox');
      if (box) {
        box.style.backgroundColor = hexToRgba(draft.colorHex, 0.28);
        box.innerHTML = renderIconContent({ name: getNameFn(), icon: draft.icon, aiIcon: draft.aiIcon });
      }
      const clearBtn = document.getElementById('btnClearAiIcon');
      if (clearBtn) clearBtn.classList.toggle('hidden', !draft.aiIcon);
    };

    renderCategoryChips();
    updateIconPreview();

    const manageBtn = document.getElementById('btnToggleCatManage');
    manageBtn?.addEventListener('click', () => {
      manageCats = !manageCats;
      manageBtn.classList.toggle('active', manageCats);
      manageBtn.textContent = manageCats ? t('cat_done_btn') : t('cat_manage_btn');
      renderCategoryChips();
    });

    const doAddCategory = () => {
      const inp = document.getElementById('inpNewCat');
      const val = (inp?.value || '').trim();
      if (!val) return;
      const res = addCategory(kind, val);
      if (!res.ok) {
        if (res.reason === 'exists') {
          draft.category = val;
          syncVisualFn();
          showToast(t('cat_exists_toast'));
        }
        return;
      }
      draft.category = val;
      inp.value = '';
      renderCategoryChips();
      showToast(t('cat_added_toast', val));
    };

    document.getElementById('btnAddNewCat')?.addEventListener('click', doAddCategory);
    document.getElementById('inpNewCat')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doAddCategory();
      }
    });

    // Emoji quick selection clears AI icon and updates preview in-place
    el.sheetContainer.querySelectorAll('[data-quick-icon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.icon = btn.dataset.quickIcon;
        draft.aiIcon = null;
        const inp = document.getElementById('inpFormIcon');
        if (inp) inp.value = draft.icon;
        updateIconPreview();
        syncVisualFn();
      });
    });

    document.getElementById('inpFormIcon')?.addEventListener('input', (e) => {
      draft.icon = e.target.value;
      draft.aiIcon = null;
      updateIconPreview();
      syncVisualFn();
    });

    document.getElementById('btnClearAiIcon')?.addEventListener('click', () => {
      draft.aiIcon = null;
      updateIconPreview();
    });

    document.getElementById('btnGenAiIcon')?.addEventListener('click', async () => {
      if (isGenerating) return;
      const targetName = getNameFn().trim();
      if (!targetName) {
        showToast(t('ai_need_name'));
        return;
      }
      if (!getGeminiApiKey()) {
        showToast(t('ai_need_key'), 3000);
        return;
      }

      isGenerating = true;
      const btn = document.getElementById('btnGenAiIcon');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `<span class="spin-icon" style="display:inline-flex;">${ICONS.refresh}</span><span>${escHtml(t('ai_generating'))}</span>`;
      }

      try {
        const result = await generateAiIcon(targetName, kind, draft.colorHex);
        draft.aiIcon = result;
        updateIconPreview();
        showToast(t('ai_gen_success', targetName));
      } catch (err) {
        showToast(err?.message || t('ai_quota_err'), 3400);
      } finally {
        isGenerating = false;
        const btnNow = document.getElementById('btnGenAiIcon');
        if (btnNow) {
          btnNow.disabled = false;
          btnNow.innerHTML = `${ICONS.sparkle}<span>${escHtml(t('ai_gen_btn'))}</span>`;
        }
      }
    });

    return { updateIconPreview, renderCategoryChips };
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
            ${renderIconContent(item)}
          </div>
          <h3 class="detail-name">${escHtml(item.name)}</h3>
          <div class="detail-pills">
            <span class="detail-pill">${escHtml(item.category)}</span>
            <span class="detail-pill ${m.isInUse ? 'reached' : ''}">${escHtml(m.isInUse ? t('item_in_use') : t('item_stopped'))}</span>
          </div>
        </div>

        <div class="metrics-3col">
          <div class="washi-card pad-14 metric-box">
            <span class="metric-box-label">${escHtml(m.extraTotal > 0 ? t('metric_total_cost') : t('metric_price'))}</span>
            <span class="metric-box-val">${escHtml(formatWhole(m.totalCost))}</span>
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
          ${
            m.extraTotal > 0
              ? `<div class="detail-meta-row">
                   <span>${escHtml(t('meta_base_price'))}</span>
                   <strong>${escHtml(formatWhole(item.price))}</strong>
                 </div>`
              : ''
          }
          <div class="detail-meta-row">
            <span>${escHtml(t('meta_purchase_date'))}</span>
            <strong>${escHtml(formatDisplayDate(item.purchaseDate))}</strong>
          </div>
          ${
            !m.isInUse && item.endDate
              ? `<div class="detail-meta-row">
                   <span>${escHtml(t('meta_end_date'))}</span>
                   <strong>${escHtml(formatDisplayDate(item.endDate))}</strong>
                 </div>`
              : ''
          }
          ${
            item.note
              ? `<div class="detail-note-block">
                   <span class="detail-note-label">${escHtml(t('meta_item_note'))}</span>
                   <div class="detail-note-text">${escHtml(item.note)}</div>
                 </div>`
              : ''
          }
        </div>

        <div class="washi-card pad-16">
          <div class="extra-cost-header">
            <div class="extra-cost-title-wrap">
              <span style="width:18px; height:18px; color:var(--accent-oat); display:inline-flex;">${ICONS.creditCard}</span>
              <span class="extra-cost-title">${escHtml(t('extra_costs_title'))}</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${m.extraTotal > 0 ? `<span class="extra-cost-total">${escHtml(t('extra_costs_total', formatWhole(m.extraTotal)))}</span>` : ''}
              <button type="button" class="btn-pill-sm" id="btnDetailAddExtra">${escHtml(t('extra_costs_add'))}</button>
            </div>
          </div>
          ${
            Array.isArray(item.extraCosts) && item.extraCosts.length > 0
              ? `<div class="extra-cost-list">
                  ${item.extraCosts
                    .map(
                      (ec) => `
                        <div class="extra-cost-row">
                          <div class="extra-cost-info">
                            <span class="extra-cost-name">${escHtml(ec.title)}</span>
                            <span class="extra-cost-meta">${escHtml(formatWhole(ec.amount))} · ${escHtml(formatDisplayDate(ec.date))}</span>
                          </div>
                          <button type="button" class="cat-manage-del" data-detail-del-extra="${escHtml(ec.id)}">${escHtml(t('delete_short'))}</button>
                        </div>
                      `
                    )
                    .join('')}
                </div>`
              : ''
          }
        </div>

        <button type="button" class="btn-secondary-full" id="btnToggleItemInUse">
          <span style="width:18px; height:18px; display:inline-flex;">${m.isInUse ? ICONS.pause : ICONS.play}</span>
          <span>${escHtml(m.isInUse ? t('item_stop_action') : t('item_resume_action'))}</span>
        </button>

        <button type="button" class="btn-danger-text" id="btnDeleteItem">
          ${escHtml(t('delete_item'))}
        </button>
      </div>
    `;

    el.sheetBackdrop.classList.remove('hidden');
    el.sheetContainer.classList.remove('hidden');

    document.getElementById('btnSheetClose')?.addEventListener('click', closeSheet);
    document.getElementById('btnSheetEdit')?.addEventListener('click', () => openItemFormSheet(item.id));
    document.getElementById('btnDetailAddExtra')?.addEventListener('click', () => {
      openAddExtraCostDialog((entry) => {
        if (!Array.isArray(item.extraCosts)) item.extraCosts = [];
        item.extraCosts.push(entry);
        saveItems();
        renderAll();
        openItemDetailSheet(item.id);
        showToast(t('extra_costs_added_toast'));
      });
    });
    el.sheetContainer.querySelectorAll('[data-detail-del-extra]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const eid = btn.dataset.detailDelExtra;
        item.extraCosts = (item.extraCosts || []).filter((e) => e.id !== eid);
        saveItems();
        renderAll();
        openItemDetailSheet(item.id);
      });
    });
    document.getElementById('btnToggleItemInUse')?.addEventListener('click', () => {
      if (item.isInUse !== false) {
        item.isInUse = false;
        item.endDate = new Date().toISOString();
        showToast(t('toast_item_stopped'));
      } else {
        item.isInUse = true;
        item.endDate = null;
        showToast(t('toast_item_resumed'));
      }
      saveItems();
      renderAll();
      openItemDetailSheet(item.id);
    });
    document.getElementById('btnDeleteItem')?.addEventListener('click', () => confirmDeleteItem(item));
  }

  function openItemFormSheet(itemId) {
    const existing = itemId ? state.items.find((x) => x.id === itemId) : null;
    state.sheet = { type: 'item-form', id: existing ? existing.id : null };

    const defaultCat = state.itemCategories[0] || '3C';
    const draft = existing
      ? {
          name: existing.name,
          priceText: String(existing.price),
          category: existing.category,
          icon: existing.icon,
          aiIcon: existing.aiIcon ? { ...existing.aiIcon } : null,
          colorHex: existing.colorHex,
          purchaseDate: toDateInputValue(existing.purchaseDate),
          isInUse: existing.isInUse !== false,
          endDate: existing.endDate ? toDateInputValue(existing.endDate) : toDateInputValue(new Date().toISOString()),
          note: existing.note || '',
          extraCosts: Array.isArray(existing.extraCosts) ? existing.extraCosts.map((e) => ({ ...e })) : []
        }
      : {
          name: '',
          priceText: '',
          category: defaultCat,
          icon: '📱',
          aiIcon: null,
          colorHex: '#A8BAC2',
          purchaseDate: toDateInputValue(new Date().toISOString()),
          isInUse: true,
          endDate: toDateInputValue(new Date().toISOString()),
          note: '',
          extraCosts: []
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
          <div class="settings-row" style="padding:4px 0 0;">
            <span class="settings-label" id="lblItemUsageStatus" style="font-size:14px;">${escHtml(t('field_usage_status'))}（${escHtml(draft.isInUse ? t('item_in_use') : t('item_stopped'))}）</span>
            <label class="ios-switch">
              <input type="checkbox" id="chkItemInUse" ${draft.isInUse ? 'checked' : ''} />
              <span class="ios-switch-slider"></span>
            </label>
          </div>
          <div class="form-field ${draft.isInUse ? 'hidden' : ''}" id="endDateWrap">
            <label for="inpEndDate">${escHtml(t('field_end_date'))}</label>
            <input id="inpEndDate" class="form-input" type="date" value="${escHtml(draft.endDate)}" />
          </div>
          <div class="form-field">
            <label for="inpItemNote">${escHtml(t('field_item_note'))}</label>
            <textarea id="inpItemNote" class="form-textarea" rows="3" placeholder="${escHtml(t('field_item_note_ph'))}">${escHtml(draft.note)}</textarea>
          </div>
        </div>

        <div class="washi-card pad-16">
          <div class="extra-cost-header">
            <div class="extra-cost-title-wrap">
              <span class="extra-cost-title">${escHtml(t('extra_costs_title'))}</span>
              <span class="extra-cost-total" id="formExtraTotalLabel"></span>
            </div>
            <button type="button" class="btn-pill-sm" id="btnFormAddExtra">${escHtml(t('extra_costs_add'))}</button>
          </div>
          <div class="extra-cost-list" id="formExtraCostList"></div>
        </div>

        <div class="form-section-title">${escHtml(t('sec_cat_icon'))}</div>
        <div class="washi-card pad-16 form-group">
          <div class="cat-header-row">
            <span style="font-size:13px; color:var(--text-secondary); font-weight:500;">${escHtml(t('cat_quick_label'))}</span>
            <button type="button" class="cat-manage-toggle" id="btnToggleCatManage">${escHtml(t('cat_manage_btn'))}</button>
          </div>
          <div class="chip-scroll" id="catChipList"></div>
          <div class="inline-add-row">
            <input id="inpNewCat" class="form-input" type="text" placeholder="${escHtml(t('cat_add_ph'))}" />
            <button type="button" class="inline-add-btn" id="btnAddNewCat">${escHtml(t('cat_add_btn'))}</button>
          </div>

          <div class="ai-icon-bar">
            <div class="item-icon-box" id="iconPreviewBox" style="background-color: ${hexToRgba(draft.colorHex, 0.28)};"></div>
            <div class="ai-icon-controls">
              <button type="button" class="btn-ai-gen" id="btnGenAiIcon">
                ${ICONS.sparkle}
                <span>${escHtml(t('ai_gen_btn'))}</span>
              </button>
              <button type="button" class="btn-ai-clear ${draft.aiIcon ? '' : 'hidden'}" id="btnClearAiIcon">
                ${escHtml(t('ai_clear_icon'))}
              </button>
            </div>
          </div>

          <div class="chip-scroll">
            ${ITEM_ICONS.map((emoji) => `<button type="button" class="emoji-btn" data-quick-icon="${escHtml(emoji)}">${escHtml(emoji)}</button>`).join('')}
          </div>
          <div class="form-field">
            <label for="inpFormIcon">${escHtml(t('field_custom_icon'))}</label>
            <input id="inpFormIcon" class="form-input" type="text" maxlength="4" value="${escHtml(draft.icon)}" />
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
          ${renderSwatchGroupsHtml(draft.colorHex)}
        </div>
      </div>
    `;

    let iconCtrl = null;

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
        const active = !draft.aiIcon && btn.dataset.quickIcon === draft.icon;
        btn.style.backgroundColor = active ? hexToRgba(draft.colorHex, 0.45) : '';
      });
      iconCtrl?.updateIconPreview();
    };

    iconCtrl = bindCategoryAndIconControls({
      kind: 'item',
      draft,
      getNameFn: () => draft.name,
      syncVisualFn: syncVisualSelection
    });

    const renderFormExtraCosts = () => {
      const listEl = document.getElementById('formExtraCostList');
      const totalEl = document.getElementById('formExtraTotalLabel');
      const sum = draft.extraCosts.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
      if (totalEl) totalEl.textContent = sum > 0 ? t('extra_costs_total', formatWhole(sum)) : '';
      if (!listEl) return;
      if (draft.extraCosts.length === 0) {
        listEl.innerHTML = '';
        listEl.style.marginTop = '0';
        return;
      }
      listEl.style.marginTop = '10px';
      listEl.innerHTML = draft.extraCosts
        .map(
          (ec) => `
            <div class="extra-cost-row">
              <div class="extra-cost-info">
                <span class="extra-cost-name">${escHtml(ec.title)}</span>
                <span class="extra-cost-meta">${escHtml(formatWhole(ec.amount))} · ${escHtml(formatDisplayDate(ec.date))}</span>
              </div>
              <button type="button" class="cat-manage-del" data-form-del-extra="${escHtml(ec.id)}">${escHtml(t('delete_short'))}</button>
            </div>
          `
        )
        .join('');

      listEl.querySelectorAll('[data-form-del-extra]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const eid = btn.dataset.formDelExtra;
          draft.extraCosts = draft.extraCosts.filter((e) => e.id !== eid);
          renderFormExtraCosts();
        });
      });
    };

    renderFormExtraCosts();

    document.getElementById('btnFormAddExtra')?.addEventListener('click', () => {
      openAddExtraCostDialog((entry) => {
        draft.extraCosts.push(entry);
        renderFormExtraCosts();
        showToast(t('extra_costs_added_toast'));
      });
    });

    const updateSaveDisabled = () => {
      const btn = document.getElementById('btnFormSave');
      if (btn) btn.disabled = !(draft.name.trim().length > 0 && Number(draft.priceText) > 0);
    };

    document.getElementById('btnFormCancel')?.addEventListener('click', closeSheet);
    document.getElementById('btnFormSave')?.addEventListener('click', () => {
      const price = Number(draft.priceText);
      if (!draft.name.trim() || !(price > 0)) return;
      const cleanCategory = draft.category.trim() || state.itemCategories[0] || t('uncategorized');
      const cleanIcon = draft.icon.trim() || '📦';
      const endDateIso = !draft.isInUse ? fromDateInputValue(draft.endDate || toDateInputValue(new Date().toISOString())) : null;

      if (!state.itemCategories.includes(cleanCategory)) {
        state.itemCategories.push(cleanCategory);
        saveCategories();
      }

      if (existing) {
        existing.name = draft.name.trim();
        existing.price = price;
        existing.category = cleanCategory;
        existing.icon = cleanIcon;
        existing.aiIcon = draft.aiIcon ? { ...draft.aiIcon } : null;
        existing.colorHex = safeHex(draft.colorHex);
        existing.purchaseDate = fromDateInputValue(draft.purchaseDate);
        existing.isInUse = draft.isInUse;
        existing.endDate = endDateIso;
        existing.note = draft.note.trim();
        existing.extraCosts = draft.extraCosts.map((e) => ({ ...e }));
      } else {
        state.items.unshift({
          id: generateUUID(),
          name: draft.name.trim(),
          price,
          category: cleanCategory,
          icon: cleanIcon,
          aiIcon: draft.aiIcon ? { ...draft.aiIcon } : null,
          colorHex: safeHex(draft.colorHex),
          purchaseDate: fromDateInputValue(draft.purchaseDate),
          isInUse: draft.isInUse,
          endDate: endDateIso,
          note: draft.note.trim(),
          extraCosts: draft.extraCosts.map((e) => ({ ...e }))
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
    document.getElementById('chkItemInUse')?.addEventListener('change', (e) => {
      draft.isInUse = e.target.checked;
      const lbl = document.getElementById('lblItemUsageStatus');
      if (lbl) lbl.textContent = `${t('field_usage_status')}（${draft.isInUse ? t('item_in_use') : t('item_stopped')}）`;
      const endWrap = document.getElementById('endDateWrap');
      if (endWrap) endWrap.classList.toggle('hidden', draft.isInUse);
      if (!draft.isInUse && !draft.endDate) {
        draft.endDate = toDateInputValue(new Date().toISOString());
        const endInp = document.getElementById('inpEndDate');
        if (endInp) endInp.value = draft.endDate;
      }
    });
    document.getElementById('inpEndDate')?.addEventListener('change', (e) => {
      draft.endDate = e.target.value;
    });
    document.getElementById('inpItemNote')?.addEventListener('input', (e) => {
      draft.note = e.target.value;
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
            ${renderIconContent(sub)}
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
            <span>${escHtml(t('sub_meta_purchase_date'))}</span>
            <strong>${escHtml(formatDisplayDate(sub.purchaseDate))}</strong>
          </div>
          ${
            !sub.isActive && sub.endDate
              ? `<div class="detail-meta-row">
                   <span>${escHtml(t('sub_meta_end_date'))}</span>
                   <strong>${escHtml(formatDisplayDate(sub.endDate))}</strong>
                 </div>`
              : `<div class="detail-meta-row">
                   <span>${escHtml(t('sub_meta_next'))}</span>
                   <strong>${escHtml(renewalStr)}</strong>
                 </div>`
          }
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
      if (sub.isActive) {
        sub.isActive = false;
        sub.endDate = new Date().toISOString();
        showToast(t('toast_sub_paused'));
      } else {
        sub.isActive = true;
        sub.endDate = null;
        showToast(t('toast_sub_resumed'));
      }
      saveSubscriptions();
      renderAll();
      openSubDetailSheet(sub.id);
    });
    document.getElementById('btnDeleteSub')?.addEventListener('click', () => confirmDeleteSub(sub));
  }

  function openSubFormSheet(subId) {
    const existing = subId ? state.subscriptions.find((x) => x.id === subId) : null;
    state.sheet = { type: 'sub-form', id: existing ? existing.id : null };

    const defaultCat = state.subCategories[0] || '影音';

    const draft = existing
      ? {
          name: existing.name,
          priceText: String(existing.price),
          billingCycle: existing.billingCycle,
          category: existing.category,
          icon: existing.icon,
          aiIcon: existing.aiIcon ? { ...existing.aiIcon } : null,
          colorHex: existing.colorHex,
          purchaseDate: toDateInputValue(existing.purchaseDate),
          isActive: existing.isActive,
          endDate: existing.endDate ? toDateInputValue(existing.endDate) : toDateInputValue(new Date().toISOString()),
          note: existing.note || ''
        }
      : {
          name: '',
          priceText: '',
          billingCycle: 'monthly',
          category: defaultCat,
          icon: '📺',
          aiIcon: null,
          colorHex: '#A8BAC2',
          purchaseDate: toDateInputValue(new Date().toISOString()),
          isActive: true,
          endDate: toDateInputValue(new Date().toISOString()),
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
            <label for="inpSubDate">${escHtml(t('sub_field_purchase_date'))}</label>
            <input id="inpSubDate" class="form-input" type="date" value="${escHtml(draft.purchaseDate)}" />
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
          <div class="form-field ${draft.isActive ? 'hidden' : ''}" id="subEndDateWrap">
            <label for="inpSubEndDate">${escHtml(t('sub_field_end_date'))}</label>
            <input id="inpSubEndDate" class="form-input" type="date" value="${escHtml(draft.endDate)}" />
          </div>
        </div>

        <div class="form-section-title">${escHtml(t('sec_cat_icon'))}</div>
        <div class="washi-card pad-16 form-group">
          <div class="cat-header-row">
            <span style="font-size:13px; color:var(--text-secondary); font-weight:500;">${escHtml(t('cat_quick_label'))}</span>
            <button type="button" class="cat-manage-toggle" id="btnToggleCatManage">${escHtml(t('cat_manage_btn'))}</button>
          </div>
          <div class="chip-scroll" id="catChipList"></div>
          <div class="inline-add-row">
            <input id="inpNewCat" class="form-input" type="text" placeholder="${escHtml(t('cat_add_ph'))}" />
            <button type="button" class="inline-add-btn" id="btnAddNewCat">${escHtml(t('cat_add_btn'))}</button>
          </div>

          <div class="ai-icon-bar">
            <div class="item-icon-box" id="iconPreviewBox" style="background-color: ${hexToRgba(draft.colorHex, 0.28)};"></div>
            <div class="ai-icon-controls">
              <button type="button" class="btn-ai-gen" id="btnGenAiIcon">
                ${ICONS.sparkle}
                <span>${escHtml(t('ai_gen_btn'))}</span>
              </button>
              <button type="button" class="btn-ai-clear ${draft.aiIcon ? '' : 'hidden'}" id="btnClearAiIcon">
                ${escHtml(t('ai_clear_icon'))}
              </button>
            </div>
          </div>

          <div class="chip-scroll">
            ${SUB_ICONS.map((emoji) => `<button type="button" class="emoji-btn" data-quick-icon="${escHtml(emoji)}">${escHtml(emoji)}</button>`).join('')}
          </div>
          <div class="form-field">
            <label for="inpFormIcon">${escHtml(t('field_custom_icon'))}</label>
            <input id="inpFormIcon" class="form-input" type="text" maxlength="4" value="${escHtml(draft.icon)}" />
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
          ${renderSwatchGroupsHtml(draft.colorHex)}
        </div>
      </div>
    `;

    let iconCtrl = null;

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
        const active = !draft.aiIcon && btn.dataset.quickIcon === draft.icon;
        btn.style.backgroundColor = active ? hexToRgba(draft.colorHex, 0.45) : '';
      });
      iconCtrl?.updateIconPreview();
    };

    iconCtrl = bindCategoryAndIconControls({
      kind: 'sub',
      draft,
      getNameFn: () => draft.name,
      syncVisualFn: syncSubVisualSelection
    });

    const updateSaveDisabled = () => {
      const btn = document.getElementById('btnFormSave');
      if (btn) btn.disabled = !(draft.name.trim().length > 0 && Number(draft.priceText) > 0);
    };

    document.getElementById('btnFormCancel')?.addEventListener('click', closeSheet);
    document.getElementById('btnFormSave')?.addEventListener('click', () => {
      const price = Number(draft.priceText);
      if (!draft.name.trim() || !(price > 0)) return;
      const cleanCategory = draft.category.trim() || state.subCategories[0] || t('uncategorized');
      const cleanIcon = draft.icon.trim() || '💳';

      if (!state.subCategories.includes(cleanCategory)) {
        state.subCategories.push(cleanCategory);
        saveCategories();
      }

      const endDateIso = !draft.isActive ? fromDateInputValue(draft.endDate || toDateInputValue(new Date().toISOString())) : null;

      if (existing) {
        existing.name = draft.name.trim();
        existing.price = price;
        existing.billingCycle = draft.billingCycle;
        existing.category = cleanCategory;
        existing.icon = cleanIcon;
        existing.aiIcon = draft.aiIcon ? { ...draft.aiIcon } : null;
        existing.colorHex = safeHex(draft.colorHex);
        existing.purchaseDate = fromDateInputValue(draft.purchaseDate);
        existing.isActive = draft.isActive;
        existing.endDate = endDateIso;
        existing.note = draft.note.trim();
      } else {
        state.subscriptions.unshift({
          id: generateUUID(),
          name: draft.name.trim(),
          price,
          billingCycle: draft.billingCycle,
          category: cleanCategory,
          icon: cleanIcon,
          aiIcon: draft.aiIcon ? { ...draft.aiIcon } : null,
          colorHex: safeHex(draft.colorHex),
          purchaseDate: fromDateInputValue(draft.purchaseDate),
          isActive: draft.isActive,
          endDate: endDateIso,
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
      draft.purchaseDate = e.target.value;
    });
    document.getElementById('inpSubNote')?.addEventListener('input', (e) => {
      draft.note = e.target.value;
    });
    document.getElementById('chkSubActive')?.addEventListener('change', (e) => {
      draft.isActive = e.target.checked;
      const lbl = document.getElementById('lblSubActiveStatus');
      if (lbl) lbl.textContent = `${t('sub_field_active')}（${draft.isActive ? t('sub_active') : t('sub_paused')}）`;
      const endWrap = document.getElementById('subEndDateWrap');
      if (endWrap) endWrap.classList.toggle('hidden', draft.isActive);
      if (!draft.isActive && !draft.endDate) {
        draft.endDate = toDateInputValue(new Date().toISOString());
        const endInp = document.getElementById('inpSubEndDate');
        if (endInp) endInp.value = draft.endDate;
      }
    });
    document.getElementById('inpSubEndDate')?.addEventListener('change', (e) => {
      draft.endDate = e.target.value;
    });

    el.sheetContainer.querySelectorAll('#segSubCycle .segmented-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.billingCycle = btn.dataset.cycle;
        el.sheetContainer.querySelectorAll('#segSubCycle .segmented-option').forEach((b) => {
          b.classList.toggle('active', b.dataset.cycle === draft.billingCycle);
        });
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
    el.dialogBox.classList.remove('form-dialog');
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
      itemCategories: state.itemCategories,
      subCategories: state.subCategories,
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
          rawItems = parsed;
        } else if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.items)) rawItems = parsed.items;
          if (Array.isArray(parsed.subscriptions)) rawSubs = parsed.subscriptions;
          if (Array.isArray(parsed.itemCategories)) {
            parsed.itemCategories.forEach((c) => addCategory('item', c));
          }
          if (Array.isArray(parsed.subCategories)) {
            parsed.subCategories.forEach((c) => addCategory('sub', c));
          }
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
        saveCategories();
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

    el.btnAdd.addEventListener('click', () => {
      closePopover();
      if (state.activeTab === 'subs') {
        openSubFormSheet(null);
      } else {
        openItemFormSheet(null);
      }
    });

    el.btnFilter.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.activeTab === 'subs') {
        const cats = Array.from(new Set([...state.subCategories, ...state.subscriptions.map((s) => s.category)]));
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
        const cats = Array.from(new Set([...state.itemCategories, ...state.items.map((i) => i.category)]));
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

    el.btnSort.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.activeTab === 'subs') {
        const subSorts = ['renewalAsc', 'monthlyDesc', 'monthlyAsc', 'priceDesc', 'priceAsc', 'newest'];
        openPopover(
          el.btnSort,
          subSorts.map((key) => ({
            label: t(`sub_sort_${key}`),
            checked: state.subs.sortOption === key,
            onClick: () => {
              state.subs.sortOption = key;
              state.settings.subsSortOption = key;
              saveSettings();
              renderSubs();
            }
          }))
        );
      } else {
        const itemSorts = [
          'newest',
          'priceDesc',
          'priceAsc',
          'dailyCostDesc',
          'dailyCostAsc',
          'daysOwnedDesc',
          'daysOwnedAsc'
        ];
        openPopover(
          el.btnSort,
          itemSorts.map((key) => ({
            label: t(`sort_${key}`),
            checked: state.home.sortOption === key,
            onClick: () => {
              state.home.sortOption = key;
              state.settings.homeSortOption = key;
              saveSettings();
              renderHome();
            }
          }))
        );
      }
    });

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
  applyAppearance();
  applyFont();
  if (darkMediaQuery) {
    const onThemeChange = () => {
      if (state.settings.appearance === 'system') applyAppearance();
    };
    if (typeof darkMediaQuery.addEventListener === 'function') {
      darkMediaQuery.addEventListener('change', onThemeChange);
    } else if (typeof darkMediaQuery.addListener === 'function') {
      darkMediaQuery.addListener(onThemeChange);
    }
  }
  initListeners();
  renderAll();
  restoreFromIdbIfNeeded();
  if (navigator.storage && typeof navigator.storage.persist === 'function') {
    navigator.storage.persist().catch(() => {});
  }
  registerServiceWorker();
})();
