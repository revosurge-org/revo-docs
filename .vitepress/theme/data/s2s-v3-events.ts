import { cryptoEvents } from './s2s-v3-crypto-events'

// Shared dataset for the S2S Events v3 interactive payload explorer.
//
// Source of truth: the control-plane event catalog seeder
// (BuiltinPresetDefinitions) + the s2s-ingestor envelope contract.
// V3 events use a nested envelope: { event, timestamp, identity{}, context{} }.
// A field's `slot` says where it lives in that envelope; context fields may use
// dotted paths (e.g. "privacy.email_hash" => context.privacy.email_hash).

export type Lang = 'en' | 'cn' | 'hk'
export type Req = 'required' | 'suggested' | 'optional' | 'required_if_no_client_user_id'
export type Slot = 'envelope' | 'identity' | 'context'
export type FieldType = 'String' | 'Number' | 'Boolean'
export type Scope = 'standard' | 'igaming' | 'crypto'

export interface I18n {
  en: string
  cn?: string
  hk?: string
}

export interface FieldDef {
  path: string
  slot: Slot
  type: FieldType
  req: Req
  value: string | number | boolean
  desc: I18n
  enumValues?: string[]
  pii?: boolean
  monetary?: boolean
}

export interface EventDef {
  name: string
  scope: Scope
  category: string
  categoryLabel: I18n
  description?: I18n
  fields: FieldDef[]
}

const TS_SAMPLE = 1718280000000
const HASH_SAMPLE = '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b'

const tri = (en: string, cn: string, hk: string): I18n => ({ en, cn, hk })

// ---- field factory -------------------------------------------------------
type Extra = Partial<Pick<FieldDef, 'enumValues' | 'pii' | 'monetary'>>
const f = (
  path: string,
  slot: Slot,
  type: FieldType,
  req: Req,
  value: string | number | boolean,
  desc: I18n,
  extra: Extra = {}
): FieldDef => ({ path, slot, type, req, value, desc, ...extra })

// Base properties inherited by every event. `cuid`/`ip` requirement can be
// downgraded per event (e.g. app lifecycle, bet).
const base = (
  name: string,
  cuid: Req = 'required',
  ip: Req = 'required',
  ipDescription = tri('End-user IP (IPv4 or IPv6).', '终端用户 IP（IPv4 或 IPv6）。', '終端用戶 IP（IPv4 或 IPv6）。')
): FieldDef[] => [
  f('event', 'envelope', 'String', 'required', name,
    tri(`Fixed \`${name}\`. Must be a registered event name.`, `固定为 \`${name}\`，必须是已登记的事件名。`, `固定為 \`${name}\`，必須是已登記的事件名。`)),
  f('timestamp', 'envelope', 'Number', 'required', TS_SAMPLE,
    tri('UTC epoch milliseconds (13 digits).', 'UTC 纪元毫秒（13 位）。', 'UTC 紀元毫秒（13 位）。')),
  f('client_user_id', 'identity', 'String', cuid, 'user_001',
    tri('Unique user ID in your system. Identity needs at least one of client_user_id / anonymous_id.', '你系统中用户的唯一 ID。identity 至少需含 client_user_id / anonymous_id 之一。', '你系統中用戶的唯一 ID。identity 至少需含 client_user_id / anonymous_id 之一。')),
  f('click_id', 'identity', 'String', 'suggested', 'RS_clk_998877',
    tri('Ad click ID for attribution.', '用于归因的广告点击 ID。', '用於歸因的廣告點擊 ID。')),
  f('anonymous_id', 'identity', 'String', 'optional', 'anon_7f3a',
    tri('Pre-registration anonymous ID; used for app-lifecycle stitching before client_user_id exists.', '注册前的匿名 ID；在 client_user_id 出现前用于 App 生命周期身份缝合。', '註冊前的匿名 ID；在 client_user_id 出現前用於 App 生命週期身份縫合。')),
  f('ip_address', 'context', 'String', ip, '203.0.113.1', ipDescription),
]

const appLifecycleBase = (name: 'app_install' | 'app_open'): FieldDef[] => {
  const isInstall = name === 'app_install'
  return base(name, 'suggested', isInstall ? 'suggested' : 'required').map((field): FieldDef => {
    if (field.slot === 'identity' && (field.path === 'anonymous_id' || (isInstall && field.path === 'click_id'))) {
      return { ...field, req: 'required_if_no_client_user_id' }
    }
    return field
  })
}

const CAT: Record<string, I18n> = {
  user_lifecycle: tri('User Lifecycle', '用户生命周期', '用戶生命週期'),
  verification_consent: tri('Verification & Consent', '验证与授权', '驗證與授權'),
  app_lifecycle: tri('App Lifecycle', '应用生命周期', '應用生命週期'),
  financial: tri('Financial', '资金', '資金'),
  gaming: tri('Gaming', '游戏', '遊戲'),
  bonus_lifecycle: tri('Bonus Lifecycle', '奖金生命周期', '獎金生命週期'),
}

const def = (name: string, scope: Scope, category: string, extra: FieldDef[], baseFields = base(name)): EventDef => ({
  name,
  scope,
  category,
  categoryLabel: CAT[category],
  fields: [...baseFields, ...extra],
})

// Reused descriptions
const D_UA = tri('Browser / device user-agent string.', '浏览器/设备 user-agent 字符串。', '瀏覽器/裝置 user-agent 字串。')
const userAgent = f('user_agent', 'context', 'String', 'suggested', 'Mozilla/5.0', D_UA)
const D_PLATFORM = tri('Device platform.', '设备平台。', '裝置平台。')
const D_CURRENCY = tri('ISO 4217 (fiat) or crypto symbol.', 'ISO 4217（法币）或加密货币符号。', 'ISO 4217（法幣）或加密貨幣符號。')
const D_TXN = tri('Unique transaction ID (PK).', '唯一交易 ID（主键）。', '唯一交易 ID（主鍵）。')
const D_CRYPTO = tri('true for crypto.', '加密货币为 true。', '加密貨幣為 true。')

const D_DEPOSIT_ORDER = tri(
  'Stable source transaction ID shared by all stages of the same deposit order.',
  '同一笔充值订单的各阶段共用稳定的来源交易 ID。',
  '同一筆充值訂單的各階段共用穩定的來源交易 ID。',
)

const standardMoneyFields = (
  transactionId: string, amount: number, currency: string, amountDescription: I18n, transactionDescription = D_TXN,
): FieldDef[] => [
  f('user_agent', 'context', 'String', 'suggested', 'Mozilla/5.0', D_UA),
  f('transaction_id', 'context', 'String', 'required', transactionId, transactionDescription),
  f('amount', 'context', 'Number', 'required', amount, amountDescription, { monetary: true }),
  f('currency', 'context', 'String', 'required', currency, D_CURRENCY),
]

const depositPaymentMethod = f('payment_method', 'context', 'String', 'suggested', 'card_visa', tri(
  'Payment channel. Use a stable advertiser-defined code, such as card_visa or usdt_trc20.',
  '支付渠道。使用稳定的广告主自定义代码，例如 card_visa 或 usdt_trc20。',
  '支付管道。使用穩定的廣告主自訂代碼，例如 card_visa 或 usdt_trc20。',
))

// general.core: the device of the user completing this registration,
// including the newly registered user in referral_register (not the referrer).
const registrationDeviceFields = (): FieldDef[] => [
  f('device_brand', 'context', 'String', 'suggested', 'Apple',
    tri('Brand of the device used by the new user to complete registration, e.g. Apple or Samsung.', '新用户完成本次注册所用设备的品牌，例如 Apple、Samsung。', '新用戶完成本次註冊所用裝置的品牌，例如 Apple、Samsung。')),
  f('device_model', 'context', 'String', 'suggested', 'iPhone15,3',
    tri('Reported model identifier of the registration device; preserve the original value. Do not infer a model from screen resolution alone.', '注册设备上报的原始型号标识；保留原值，不得仅凭屏幕分辨率推断机型。', '註冊裝置上報的原始型號識別碼；保留原值，不得僅憑螢幕解析度推斷機型。')),
  f('platform', 'context', 'String', 'suggested', 'ios',
    tri('Environment in which the new user completed registration.', '新用户完成本次注册的环境。', '新用戶完成本次註冊的環境。'), { enumValues: ['web', 'android', 'ios'] }),
  f('os', 'context', 'String', 'suggested', 'iOS',
    tri('Operating system of the registration device, e.g. Android, iOS, Windows, Linux or Mac OS X; not a closed enum.', '注册设备的操作系统，例如 Android、iOS、Windows、Linux、Mac OS X；不是封闭枚举。', '註冊裝置的作業系統，例如 Android、iOS、Windows、Linux、Mac OS X；並非封閉列舉。')),
]

export const s2sV3Events: EventDef[] = [
  // ============================ STANDARD (general.core) ============================
  def('register', 'standard', 'user_lifecycle', [
    f('user_agent', 'context', 'String', 'suggested', 'Mozilla/5.0 (...)', D_UA),
    f('privacy.email_hash', 'context', 'String', 'suggested', HASH_SAMPLE,
      tri('SHA-256 of email (lowercased & trimmed). Never plaintext.', '邮箱的 SHA-256（先小写并去空格）。绝不传明文。', '電郵的 SHA-256（先小寫並去空格）。絕不傳明文。'), { pii: true }),
    f('privacy.phone_hash', 'context', 'String', 'suggested', HASH_SAMPLE,
      tri('SHA-256 of E.164-normalized phone. Never plaintext.', 'E.164 规范化手机号的 SHA-256。绝不传明文。', 'E.164 規範化電話號碼的 SHA-256。絕不傳明文。'), { pii: true }),
    f('privacy.marketing_consent', 'context', 'Boolean', 'suggested', true,
      tri('Whether the user consents to marketing.', '用户是否同意营销。', '用戶是否同意營銷。')),
    f('attribution.install_source', 'context', 'String', 'suggested', 'google_ads',
      tri('Install / acquisition source.', '安装/获客来源。', '安裝/獲客來源。')),
    f('phone_country_code', 'context', 'String', 'suggested', '+55',
      tri('E.164 country calling code (e.g. +55).', 'E.164 国家区号（如 +55）。', 'E.164 國家區號（如 +55）。')),
    f('consent_timestamp', 'context', 'Number', 'suggested', TS_SAMPLE,
      tri('Last consent change, UTC ms.', '最近一次授权变更，UTC 毫秒。', '最近一次授權變更，UTC 毫秒。')),
    f('attribution.utm_source', 'context', 'String', 'suggested', 'google',
      tri('UTM source.', 'UTM 来源。', 'UTM 來源。')),
    f('attribution.utm_medium', 'context', 'String', 'suggested', 'cpc',
      tri('UTM medium.', 'UTM 媒介。', 'UTM 媒介。')),
    f('attribution.utm_campaign', 'context', 'String', 'suggested', 'summer_promo',
      tri('UTM campaign.', 'UTM 活动。', 'UTM 活動。')),
    f('attribution.utm_content', 'context', 'String', 'suggested', 'banner_a',
      tri('UTM content.', 'UTM 内容。', 'UTM 內容。')),
    f('attribution.utm_term', 'context', 'String', 'suggested', 'slots',
      tri('UTM term.', 'UTM 关键词。', 'UTM 關鍵詞。')),
    ...registrationDeviceFields(),
  ]),
  def('referral_register', 'standard', 'user_lifecycle', [
    f('referral_client_user_id', 'context', 'String', 'suggested', 'user_referrer_042',
      tri("The referrer's client_user_id (the user who referred this registration).", '推荐人的 client_user_id（推荐本次注册的用户）。', '推薦人的 client_user_id（推薦本次註冊的用戶）。')),
    ...registrationDeviceFields(),
  ]),
  def('login', 'standard', 'user_lifecycle', [
    f('user_agent', 'context', 'String', 'suggested', 'Mozilla/5.0 (...)', D_UA),
  ]),
  def('email_verified', 'standard', 'verification_consent', [
    userAgent,
    f('email_hash', 'context', 'String', 'required', HASH_SAMPLE, tri(
      'SHA-256 of the trimmed, lowercased email, as 64 lowercase hex characters. Send only when permitted.',
      '先去除邮箱首尾空格并转为小写，再对其计算 SHA-256。使用 64 位小写十六进制字符，仅在获准时发送。',
      '先去除電郵首尾空白並轉為小寫，再計算 SHA-256。使用 64 位小寫十六進制字元，僅在獲准時發送。',
    ), { pii: true }),
  ]),
  def('phone_verified', 'standard', 'verification_consent', [
    userAgent,
    f('phone_hash', 'context', 'String', 'required', HASH_SAMPLE, tri(
      'SHA-256 of the E.164 phone number including its leading plus sign, as 64 lowercase hex characters. Send only when permitted.',
      '对含前导加号的 E.164 号码计算 SHA-256。使用 64 位小写十六进制字符，仅在获准时发送。',
      '對含前導加號的 E.164 號碼計算 SHA-256。使用 64 位小寫十六進制字元，僅在獲准時發送。',
    ), { pii: true }),
  ]),
  def('app_install', 'standard', 'app_lifecycle', [
    userAgent,
    f('platform', 'context', 'String', 'suggested', 'android', D_PLATFORM, { enumValues: ['ios', 'android', 'web'] }),
  ], appLifecycleBase('app_install')),
  def('app_open', 'standard', 'app_lifecycle', [
    userAgent,
    f('platform', 'context', 'String', 'required', 'android', D_PLATFORM, { enumValues: ['ios', 'android', 'web'] }),
    f('app_version', 'context', 'String', 'suggested', '3.4.1', tri('App version.', 'App 版本。', 'App 版本。')),
    f('session_id', 'context', 'String', 'suggested', 'sess_001', tri('Session identifier.', '会话标识。', '工作階段標識。')),
    f('is_first_open', 'context', 'Boolean', 'suggested', true, tri('true for first open after install.', '安装后首次打开为 true。', '安裝後首次打開為 true。')),
  ], appLifecycleBase('app_open')),

  def('deposit', 'standard', 'financial', [
    ...standardMoneyFields('dep_001', 500, 'INR',
      tri('Original deposit amount. For on-chain deposits, report the original asset amount before fees.', '原始充值金额。链上充值上报扣除手续费前的原资产金额。', '原始充值金額。鏈上充值回傳扣除手續費前的原資產金額。'), D_DEPOSIT_ORDER),
    depositPaymentMethod,
  ]),
  def('deposit_initiated', 'standard', 'financial', [
    ...standardMoneyFields('dep_001', 500, 'INR', tri('Requested deposit amount.', '申请充值金额。', '申請充值金額。'), D_DEPOSIT_ORDER),
    depositPaymentMethod,
  ]),
  def('deposit_failed', 'standard', 'financial', [
    ...standardMoneyFields('dep_002', 500, 'INR', tri('Requested deposit amount.', '申请充值金额。', '申請充值金額。'), D_DEPOSIT_ORDER),
    depositPaymentMethod,
    f('failure_reason', 'context', 'String', 'required', 'declined_by_issuer',
      tri('Why the deposit failed.', '充值失败原因。', '充值失敗原因。'), { enumValues: ['insufficient_funds', 'declined_by_issuer', 'network_error', 'fraud_blocked', 'amount_limit', 'unknown'] }),
  ]),
  def('withdraw', 'standard', 'financial', [
    ...standardMoneyFields('wd_001', 0.005, 'BTC', tri('Original withdrawal amount.', '原始提现金额。', '原始提款金額。')),
  ]),
  def('withdraw_rejected', 'standard', 'financial', [
    ...standardMoneyFields('wd_002', 200, 'INR', tri('Rejected withdrawal amount.', '被拒的提现金额。', '遭拒絕的提款金額。')),
    f('rejection_reason', 'context', 'String', 'required', 'kyc_required',
      tri('Final rejection reason. Use manual_review only after rejection.', '最终拒绝原因。仅在已拒绝后使用 manual_review。', '最終拒絕原因。僅在已拒絕後使用 manual_review。'), { enumValues: ['bonus_terms_violation', 'wagering_not_met', 'multi_account', 'suspected_fraud', 'kyc_required', 'payment_risk', 'aml_flag', 'manual_review', 'other'] }),
  ], base('withdraw_rejected', 'required', 'required', tri('End-user IP from the original withdrawal request.', '原始提现申请的终端用户 IP。', '原始提款申請的終端用戶 IP。'))),

  // ============================ IGAMING (industry, subscription) ============================
  def('session_ended', 'igaming', 'user_lifecycle', [
    userAgent,
    f('session_id', 'context', 'String', 'required', 'sess_001', tri('Unique session ID.', '唯一会话 ID。', '唯一工作階段 ID。')),
    f('duration_minutes', 'context', 'Number', 'required', 60, tri('Total session length (minutes).', '会话总时长（分钟）。', '工作階段總時長（分鐘）。')),
  ]),
  def('bet', 'igaming', 'gaming', [
    userAgent,
    f('transaction_id', 'context', 'String', 'required', 'bet_554433', tri('Unique bet / ticket ID (PK).', '唯一投注/票据 ID（主键）。', '唯一投注/票據 ID（主鍵）。')),
    f('game_type', 'context', 'String', 'required', 'slot', tri('Canonical game type.', '规范化游戏类型。', '規範化遊戲類型。'), { enumValues: ['slot', 'live_casino', 'sportsbook', 'fishing', 'table_games', 'poker', 'lottery', 'esports', 'crash'] }),
    f('game_provider', 'context', 'String', 'required', 'Pragmatic Play', tri('Game provider.', '游戏提供商。', '遊戲提供商。')),
    f('amount', 'context', 'Number', 'required', 100.0, tri('Total stake.', '总投注额。', '總投注額。'), { monetary: true }),
    f('currency', 'context', 'String', 'required', 'USD', tri('Original stake currency. Use an ISO 4217 code or crypto symbol.', '原投注币种，使用 ISO 4217 代码或加密货币符号。', '原投注幣別，使用 ISO 4217 代碼或加密貨幣符號。')),
    f('bet_result', 'context', 'String', 'required', 'win', tri('Settlement outcome.', '结算结果。', '結算結果。'), { enumValues: ['win', 'loss'] }),
    f('bet_result_amount', 'context', 'Number', 'required', 90.0, tri('Net outcome (positive = win, negative = loss).', '净结果（正=赢，负=输）。', '淨結果（正=贏，負=輸）。'), { monetary: true }),
    f('is_free', 'context', 'Boolean', 'suggested', false, tri('Free-bet token (excluded from LTV).', '免费投注券（不计入 LTV）。', '免費投注券（不計入 LTV）。')),
    f('is_crypto', 'context', 'Boolean', 'suggested', false, D_CRYPTO),
  ], base('bet', 'required', 'suggested')),
  {
    ...def('lottery_ticket_settled', 'igaming', 'gaming', [
      f('user_agent', 'context', 'String', 'suggested', 'Mozilla/5.0', D_UA),
      f('transaction_id', 'context', 'String', 'required', 'lottery_purchase_001',
        tri('Same transaction ID as the original purchase.', '使用原始购票交易的 ID。', '使用原始購票交易的 ID。')),
      f('amount', 'context', 'Number', 'required', 100,
        tri('Original purchase amount.', '原始购票金额。', '原始購票金額。'), { monetary: true }),
      f('currency', 'context', 'String', 'required', 'INR',
        tri('Original purchase currency.', '原始购票币种。', '原始購票幣別。')),
      f('result_amount', 'context', 'Number', 'required', -100,
        tri('Signed net result in the original purchase currency. Positive means gain and negative means loss.', '以原始购票币种计的玩家净结算额。正数表示获利，负数表示亏损。', '以原始購票幣別計的玩家淨結算額。正數表示獲利，負數表示虧損。'), { monetary: true }),
      f('lottery_name', 'context', 'String', 'required', '1 Minute Lottery',
        tri('Lottery product name.', '彩票产品名称。', '彩票產品名稱。')),
    ], base('lottery_ticket_settled', 'required', 'suggested')),
    description: tri(
      'Strongly suggested for LOTTE lottery products. Send after the result is final and the purchase is fully settled, including purchases with no winnings. A stable account ID is required.',
      '强烈建议 LOTTE 彩票产品接入。开奖结果确认且购票交易完成结算后发送，未中奖的交易也要发送。必须提供稳定的账号 ID。',
      '強烈建議 LOTTE 彩票產品接入。開獎結果確認且購票交易完成結算後發送，未中獎的交易也要發送。必須提供穩定的帳戶 ID。',
    ),
  },
  def('bonus_claimed', 'igaming', 'bonus_lifecycle', [
    f('currency', 'context', 'String', 'required', 'USD', tri('ISO 4217 fiat currency.', 'ISO 4217 法币。', 'ISO 4217 法幣。')),
    f('bonus_id', 'context', 'String', 'required', 'bns_9', tri('ID of the individual credited bonus.', '实际入账的单笔奖金 ID。', '實際入帳的單筆獎金 ID。')),
    f('bonus_type', 'context', 'String', 'suggested', 'deposit_match', tri('Type of bonus credited.', '实际入账的奖金类型。', '實際入帳的獎金類型。'), { enumValues: ['welcome', 'deposit_match', 'no_deposit', 'free_spins', 'cashback', 'reload', 'referral', 'vip', 'other'] }),
    f('bonus_value_granted', 'context', 'Number', 'required', 50, tri('Value actually credited.', '实际入账金额。', '實際入帳金額。'), { monetary: true }),
    f('wagering_requirement', 'context', 'Number', 'optional', 1500, tri('Eligible-wagering target calculated under the bonus terms. Required if applicable.', '按奖金条款计算的有效流水目标，适用时必填。', '按獎金條款計算的有效流水目標，適用時必填。')),
    f('wagering_multiplier', 'context', 'Number', 'optional', 30, tri('Multiplier in the bonus terms.', '奖金条款中的流水倍数。', '獎金條款中的流水倍數。')),
    f('bonus_expiry_time', 'context', 'String', 'optional', '2026-12-31T23:59:59Z', tri('Expiry in UTC ISO 8601, required if applicable.', 'UTC ISO 8601 到期时间，适用时必填。', 'UTC ISO 8601 到期時間，適用時必填。')),
    f('claim_channel', 'context', 'String', 'optional', 'auto_grant', tri('Channel through which the bonus was credited.', '奖金入账渠道。', '獎金入帳管道。'), { enumValues: ['in_app', 'email', 'push', 'sms', 'promo_code', 'affiliate', 'auto_grant'] }),
    f('deposit_transaction_id', 'context', 'String', 'optional', 'deposit_1234', tri('Successful deposit ID, required when that deposit triggers the bonus.', '触发奖金的成功充值 ID，适用时必填。', '觸發獎金的成功充值 ID，適用時必填。')),
    f('deposit_amount', 'context', 'Number', 'optional', 100, tri('Amount of the successful deposit that triggered this bonus.', '触发本次奖金的成功充值金额。', '觸發本次獎金的成功充值金額。'), { monetary: true }),
  ]),
  // Crypto event names may overlap iGaming; preserve their preset-specific fields.
  ...cryptoEvents.map(event => ({ ...event, fields: [...base(event.name), userAgent, ...event.fields] })),
]
