// Crypto-specific fields from the RS-1615 catalog. The shared envelope and user-agent field are added by s2s-v3-events.ts.
import type { EventDef } from './s2s-v3-events'

export const cryptoEvents: EventDef[] = [
  {
    "name": "kyc_completed",
    "scope": "crypto",
    "category": "verification_consent",
    "categoryLabel": {
      "en": "Verification & Consent",
      "cn": "验证与授权",
      "hk": "驗證與授權"
    },
    "fields": [
      {
        "path": "kyc_level",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "basic",
        "desc": {
          "en": "`basic` · `enhanced` · `full`",
          "cn": "`basic` · `enhanced` · `full`",
          "hk": "`basic` · `enhanced` · `full`"
        },
        "enumValues": [
          "basic",
          "enhanced",
          "full"
        ]
      },
      {
        "path": "jurisdiction",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "BR",
        "desc": {
          "en": "ISO 3166-1 country code",
          "cn": "ISO 3166-1 国家代码",
          "hk": "ISO 3166-1 國家代碼"
        }
      },
      {
        "path": "verification_method",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "id_document",
        "desc": {
          "en": "`id_document` · `video` · `sms_otp` · `address_proof` · `bank_verification`",
          "cn": "`id_document` · `video` · `sms_otp` · `address_proof` · `bank_verification`",
          "hk": "`id_document` · `video` · `sms_otp` · `address_proof` · `bank_verification`"
        },
        "enumValues": [
          "id_document",
          "video",
          "sms_otp",
          "address_proof",
          "bank_verification"
        ]
      }
    ]
  },
  {
    "name": "kyc_rejected",
    "scope": "crypto",
    "category": "verification_consent",
    "categoryLabel": {
      "en": "Verification & Consent",
      "cn": "验证与授权",
      "hk": "驗證與授權"
    },
    "fields": [
      {
        "path": "kyc_level",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "basic",
        "desc": {
          "en": "`basic` · `enhanced` · `full`",
          "cn": "`basic` · `enhanced` · `full`",
          "hk": "`basic` · `enhanced` · `full`"
        },
        "enumValues": [
          "basic",
          "enhanced",
          "full"
        ]
      },
      {
        "path": "jurisdiction",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "BR",
        "desc": {
          "en": "ISO 3166-1 country code",
          "cn": "ISO 3166-1 国家代码",
          "hk": "ISO 3166-1 國家代碼"
        }
      },
      {
        "path": "rejection_reason",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "document_invalid",
        "desc": {
          "en": "`document_invalid` · `face_mismatch` · `sanctions_hit` · `duplicate` · `document_unreadable` · `document_expired` · `name_mismatch` · `age_restriction` · `suspected_fraud` · `other`",
          "cn": "`document_invalid` · `face_mismatch` · `sanctions_hit` · `duplicate` · `document_unreadable` · `document_expired` · `name_mismatch` · `age_restriction` · `suspected_fraud` · `other`",
          "hk": "`document_invalid` · `face_mismatch` · `sanctions_hit` · `duplicate` · `document_unreadable` · `document_expired` · `name_mismatch` · `age_restriction` · `suspected_fraud` · `other`"
        },
        "enumValues": [
          "document_invalid",
          "face_mismatch",
          "sanctions_hit",
          "duplicate",
          "document_unreadable",
          "document_expired",
          "name_mismatch",
          "age_restriction",
          "suspected_fraud",
          "other"
        ]
      }
    ]
  },
  {
    "name": "trade",
    "scope": "crypto",
    "category": "trading",
    "categoryLabel": {
      "en": "Trading",
      "cn": "交易",
      "hk": "交易"
    },
    "fields": [
      {
        "path": "transaction_id",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "ord_88213377",
        "desc": {
          "en": "Unique order ID (PK)",
          "cn": "唯一订单 ID（主键）",
          "hk": "唯一訂單 ID（主鍵）"
        }
      },
      {
        "path": "product_type",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "futures",
        "desc": {
          "en": "`futures` (perpetual and delivery contracts) · `spot` · `convert` · `other`",
          "cn": "`futures`（永续和交割合约）· `spot` · `convert` · `other`",
          "hk": "`futures`（永續和交割合約）· `spot` · `convert` · `other`"
        },
        "enumValues": [
          "futures",
          "spot",
          "convert",
          "other"
        ]
      },
      {
        "path": "amount",
        "slot": "context",
        "type": "Number",
        "req": "required",
        "value": 6500,
        "desc": {
          "en": "Filled notional value (monetary). Futures: quantity filled in this trade × fill price, not margin",
          "cn": "已成交名义价值（货币字段）。期货：本次交易的成交数量 × 成交价格，而非保证金",
          "hk": "已成交名義價值（貨幣欄位）。期貨：本次交易的成交數量 × 成交價格，而非保證金"
        },
        "monetary": true
      },
      {
        "path": "currency",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "USDT",
        "desc": {
          "en": "Currency of `amount`. USDT- or USDC-margined: the quote asset. Coin-margined (Coin-M): the coin itself",
          "cn": "`amount` 的币种。USDT 或 USDC 本位：报价资产；币本位（Coin-M）：该币种本身",
          "hk": "`amount` 的幣種。USDT 或 USDC 本位：報價資產；幣本位（Coin-M）：該幣種本身"
        }
      },
      {
        "path": "fee_amount",
        "slot": "context",
        "type": "Number",
        "req": "required",
        "value": 3.25,
        "desc": {
          "en": "Trading fee charged to the user, before coupons and fee credits (monetary). Send `0` for zero-fee trades; a negative value for maker rebates",
          "cn": "向用户收取的交易手续费，按抵扣券和手续费抵扣前计算（货币字段）。零手续费交易传 `0`；挂单返佣传负值",
          "hk": "向用戶收取的交易手續費，按抵扣券和手續費抵扣前計算（貨幣欄位）。零手續費交易傳 `0`；掛單返傭傳負值"
        },
        "monetary": true
      },
      {
        "path": "fee_currency",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "USDT",
        "desc": {
          "en": "Currency of `fee_amount`",
          "cn": "`fee_amount` 的币种",
          "hk": "`fee_amount` 的幣種"
        }
      }
    ]
  },
  {
    "name": "trade_daily_summary",
    "scope": "crypto",
    "category": "trading",
    "categoryLabel": {
      "en": "Trading",
      "cn": "交易",
      "hk": "交易"
    },
    "fields": [
      {
        "path": "date",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "2024-06-12",
        "desc": {
          "en": "Trading day, `YYYY-MM-DD`, in UTC",
          "cn": "交易日期，UTC 时区，格式为 `YYYY-MM-DD`",
          "hk": "交易日期，UTC 時區，格式為 `YYYY-MM-DD`"
        }
      },
      {
        "path": "product_type",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "futures",
        "desc": {
          "en": "`futures` · `spot` · `convert` · `other`",
          "cn": "`futures` · `spot` · `convert` · `other`",
          "hk": "`futures` · `spot` · `convert` · `other`"
        },
        "enumValues": [
          "futures",
          "spot",
          "convert",
          "other"
        ]
      },
      {
        "path": "amount",
        "slot": "context",
        "type": "Number",
        "req": "required",
        "value": 48250,
        "desc": {
          "en": "Daily filled notional in USD.",
          "cn": "当日成交名义金额，以 USD 计。",
          "hk": "當日成交名義金額，以 USD 計。"
        },
        "monetary": true
      },
      {
        "path": "currency",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "USD",
        "desc": {
          "en": "US dollars.",
          "cn": "美元。",
          "hk": "美元。"
        },
        "enumValues": [
          "USD"
        ]
      },
      {
        "path": "fee_amount",
        "slot": "context",
        "type": "Number",
        "req": "required",
        "value": 24.13,
        "desc": {
          "en": "Daily trading fees in USD before coupons and fee credits. Negative values report net maker rebates.",
          "cn": "抵扣前的当日交易手续费，以 USD 计。净挂单返佣以负数上报。",
          "hk": "抵扣前的當日交易手續費，以 USD 計。淨掛單返佣以負數回傳。"
        },
        "monetary": true
      },
      {
        "path": "fee_currency",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "USD",
        "desc": {
          "en": "US dollars.",
          "cn": "美元。",
          "hk": "美元。"
        },
        "enumValues": [
          "USD"
        ]
      },
      {
        "path": "trade_count",
        "slot": "context",
        "type": "Number",
        "req": "suggested",
        "value": 12,
        "desc": {
          "en": "Number of filled orders that day",
          "cn": "当天已成交订单数量",
          "hk": "當天已成交訂單數量"
        }
      }
    ]
  },
  {
    "name": "reward_claimed",
    "scope": "crypto",
    "category": "rewards",
    "categoryLabel": {
      "en": "Rewards",
      "cn": "奖励",
      "hk": "獎勵"
    },
    "fields": [
      {
        "path": "reward_id",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "reward_001",
        "desc": {
          "en": "Unique reward instance ID (PK)",
          "cn": "唯一奖励实例 ID（主键）",
          "hk": "唯一獎勵實例 ID（主鍵）"
        }
      },
      {
        "path": "reward_type",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "signup_bonus",
        "desc": {
          "en": "`signup_bonus` · `deposit_bonus` · `trading_fee_voucher` · `futures_bonus` · `position_airdrop` · `airdrop` · `referral_reward` · `cashback` · `task_reward` · `other`",
          "cn": "`signup_bonus` · `deposit_bonus` · `trading_fee_voucher` · `futures_bonus` · `position_airdrop` · `airdrop` · `referral_reward` · `cashback` · `task_reward` · `other`",
          "hk": "`signup_bonus` · `deposit_bonus` · `trading_fee_voucher` · `futures_bonus` · `position_airdrop` · `airdrop` · `referral_reward` · `cashback` · `task_reward` · `other`"
        },
        "enumValues": [
          "signup_bonus",
          "deposit_bonus",
          "trading_fee_voucher",
          "futures_bonus",
          "position_airdrop",
          "airdrop",
          "referral_reward",
          "cashback",
          "task_reward",
          "other"
        ]
      },
      {
        "path": "reward_trigger",
        "slot": "context",
        "type": "String",
        "req": "suggested",
        "value": "register",
        "desc": {
          "en": "Action that earned the reward: `register` · `kyc` · `first_deposit` · `first_trade` · `first_futures_trade` · `first_copy_trade` · `trading_volume` · `other`",
          "cn": "获得奖励的行为： `register` · `kyc` · `first_deposit` · `first_trade` · `first_futures_trade` · `first_copy_trade` · `trading_volume` · `other`",
          "hk": "獲得獎勵的行為： `register` · `kyc` · `first_deposit` · `first_trade` · `first_futures_trade` · `first_copy_trade` · `trading_volume` · `other`"
        },
        "enumValues": [
          "register",
          "kyc",
          "first_deposit",
          "first_trade",
          "first_futures_trade",
          "first_copy_trade",
          "trading_volume",
          "other"
        ]
      },
      {
        "path": "amount",
        "slot": "context",
        "type": "Number",
        "req": "required",
        "value": 10,
        "desc": {
          "en": "Reward amount.",
          "cn": "奖励金额。",
          "hk": "獎勵金額。"
        },
        "monetary": true
      },
      {
        "path": "currency",
        "slot": "context",
        "type": "String",
        "req": "required",
        "value": "USDT",
        "desc": {
          "en": "Currency",
          "cn": "币种",
          "hk": "幣種"
        }
      }
    ]
  }
]
