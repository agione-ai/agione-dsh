import * as React from 'react';
import { TYPERT_REMOTE as accountRemote } from './remote.js';

const h = React.createElement;
const ns = 'local.agione';
const pkg = '@local/agione-dsh';
const projection = 'local.agione.session-usage';
const settingsNs = 'llm-pi-ai';
const keyRef = 'AGIONE_MODEL_KEY';
const baseURL = 'https://agione.pro/hyperone/xapi/api/v1';
const chat = { id: 'agione', api: 'openai-completions', displayName: 'AGIOne' };
const responses = { id: 'agione-responses', api: 'openai-responses', displayName: 'AGIOne (Responses)' };
const chatCompat = { supportsUsageInStreaming: true, maxTokensField: 'max_tokens' };
const alternateChat = { ...chat, id: 'agione-chat', displayName: 'AGIOne (Chat Completions)' };
const batchLimit = 16;
const officialOrigin = 'https://agione.pro';
const defaultSite = Object.freeze({ origin: officialOrigin, baseURL, modelKeyRef: keyRef,
  routes: { chat: chat.id, alternateChat: alternateChat.id, responses: responses.id } });

const en = {
  title: 'AGIOne connection', pageIntro: 'A Model API Key is enough to refresh the authorized model list and check current Key quota. System API credentials are optional.',
  advanced: 'Advanced settings (optional)', advancedSession: 'Advanced: personal Credits (System API)', siteLabel: 'AGIOne site', siteCurrent: 'Current site', siteSave: 'Save site', siteReset: 'Use agione.pro', siteChecking: 'Checking site settings…', siteRetry: 'Retry',
  siteHint: 'Use a trusted AGIOne HTTPS site. Enter its domain, or the model API address ending in /hyperone/xapi/api or /hyperone/xapi/api/v1. Saving does not connect to the site. Existing keys and model routes stay with their original site.',
  siteSaved: 'Site saved. Enter or refresh the Model API Key for this site in Models above.', siteInvalid: 'Enter a supported HTTPS AGIOne site or model API address.', siteError: 'Could not access saved site settings. Retry before continuing.', siteBusy: 'A site change is in progress. Wait and retry.', siteStale: 'The active site changed. Reload the settings and retry.',
  modelSettings: 'Models', guide: 'Refresh the model directory with your saved key, then select the models to add.',
  key: 'Model API Key', keyHint: 'Saving a new key replaces the previous one. The saved value is never read back to this page.',
  save: 'Save key and refresh models', refreshModels: 'Refresh models', working: 'Working…',
  changeKey: 'Replace key', enterKey: 'Enter key', cancelKey: 'Cancel', credentialChecking: 'Checking saved key…',
  credentialUnknown: 'Could not check the saved key; try refreshing.', configured: 'Key saved', unconfigured: 'No key configured',
  modelChecked: 'Models last checked',
  directory: 'Model directory', verified: 'Verified', idle: 'Not checked', empty: 'No model candidates returned',
  'needs-login': 'Key rejected (401). Check the Model API Key.', forbidden: 'Access denied (403)',
  unpublished: 'Endpoint or response format not supported', error: 'Request failed. Try again.', runtime: 'DSH account connection unavailable',
  identity: 'Account identity', select: 'Select models to add', all: 'Select all', clear: 'Clear selection', add: 'Add to native model settings',
  addHint: 'Uses the first protocol published for each exact model. No need to select a protocol. Up to 16 models per import.',
  consentProtocol: 'Use saved System API credentials for this protocol lookup (for non-public models)',
  checkingProtocol: 'Checking published protocols…', protocolBatch: 'Select at most 16 models per import.',
  systemUnconfigured: 'No usable System API pair was found. Set it up in Advanced settings → Personal Credits.',
  protocolFailed: 'Could not verify a supported first protocol for every selected model. Nothing was imported.',
  protocolPublicMissing: 'No exact protocol metadata in the public catalog. The model may be non-public.',
  protocolSignedMissing: 'The signed request returned no protocol for this exact model ID. Check its publication and access in AGIOne.',
  protocolAllowRetry: 'Authorize signed lookup and retry',
  protocolRetryHint: 'This attempts import again using the saved System API credentials for the selected models only. No standing permission is saved.',
  protocolAdvancedHint: 'To authorize a signed lookup for this import, open Advanced settings.',
  capacity: 'AGIOne directory limits (tokens)', capacityContext: 'Context', capacityInput: 'Max input', capacityOutput: 'Max output', capacityAbsent: 'Not provided',
  shortWindow: 'Short context: long conversations can fail before the request reaches AGIOne. Use a model with more capacity.',
  capacityNormalized: 'Converted from AGIOne’s published K units.', capacitiesCorrected: 'Previously imported capacities corrected',
  protocolUnsupported: 'The first published protocol is not supported by this plugin. A later protocol was not substituted.',
  protocolDenied: 'Access denied. The plugin did not retry with different credentials.', protocolError: 'Lookup did not complete. Try again.',
  saveFailed: 'The key could not be saved.', addFailed: 'Could not confirm a model settings update. Check Models before trying again.', conflict: 'Model settings changed. Retry to load the latest version.',
  routeConflict: 'This provider has an incompatible gateway, protocol, key reference, or compatibility settings. No changes were made:',
  added: 'Model import complete.', newCount: 'Added', existingCount: 'Already available on the correct protocol',
  legacyKept: 'The old shared entry was left unchanged. Use the provider shown above for the correct protocol.',
  migrated: 'Updated the original agione entry and removed its Chat-only flags. Its existing model selection is preserved.',
  protocolChat: 'Chat Completions', protocolResponses: 'Responses',
  usage: 'AGIOne usage', unavailable: 'Session usage is unavailable.',
  total: 'Total tokens', input: 'Input (including cache)', output: 'Output',
  statTotal: 'Total tokens', statInput: 'Input tokens', statOutput: 'Output tokens', statResponses: 'Responses',
  responses: 'Recorded responses', unknown: 'Responses without reliable usage', interrupted: 'Interrupted responses', models: 'By model',
  scope: 'Committed responses from AGIOne routes in this session only, including routes imported for custom sites. Excludes inherited history and retries without a recorded response. These are local counts, not actual Credits charged.',
  tab: 'AGIOne', viewTitle: 'AGIOne usage', viewSubtitle: 'Only AGIOne-routed calls in this session. Token counts are recorded by Harness, not a record of Credits charged.',
  viewEmptyTitle: 'No AGIOne responses yet', viewEmptyBody: 'Send a message with an AGIOne model and this view fills in automatically.',
  statNote: 'Input includes cache reads and writes.',
  statCacheRate: 'Cache hit rate', statAvg: 'Avg tokens / response', statMax: 'Largest response', statInterrupted: 'Interrupted',
  noteCachePrefix: 'cache reuse ', noteOfTotalPrefix: 'of total ', noteUnknownPrefix: 'incl. unknown ', noteCacheReadPrefix: 'cache read ', notesTitle: 'How these numbers are counted',
  cacheRateUnavailable: 'No cache counts recorded yet.',
  cacheNote: 'Cache read ÷ all input tokens. Higher means AGIOne reused more of the prompt.',
  composition: 'Token composition', compositionLabel: 'Share of total tokens', legendInput: 'Input', legendOutput: 'Output',
  inputComposition: 'Input composition', legendFresh: 'New input', legendCacheRead: 'Cache read', legendCacheWrite: 'Cache write',
  contextUsage: 'Context window in use', contextUnknown: 'The route did not report a context window.',
  contextNow: 'Latest prompt', contextWindow: 'Window', contextModel: 'Route',
  modelShare: 'Share of total tokens by model', chartEmpty: 'No known token counts to chart yet.', share: 'Share',
  avgPerResponse: 'Avg', maxResponse: 'Largest',
  sessionTokens: 'Current session tokens',
  creditsSessionSource: 'Account quota for the saved System API credentials, separate from this session’s token count.',
  creditsSessionSetup: 'Go to Plugins → AGIOne models and usage → Advanced settings to configure System API credentials, then come back to refresh.',
  credits: 'Personal Credits', creditsRefresh: 'Refresh Credits', creditsConfigure: 'Configure System API credentials',
  creditsReplace: 'Replace System API credentials', creditsSave: 'Verify and save', creditsSaved: 'Verified and saved.',
  creditsRemove: 'Remove credentials', creditsConfirm: 'Confirm removal', creditsRemoveAsk: 'Remove the System API pair from Harness? This does not revoke it on AGIOne.',
  creditsRemoved: 'System API credentials removed from Harness.', creditsAK: 'Access Key (AK)', creditsSK: 'Secret Key (SK)',
  creditsCheckingShort: 'Checking', creditsEmptyGuide: 'No System API pair yet. Configure one below to read personal Credits.',
  creditsCreditsSaved: 'Saved', creditsUpdatedShort: 'Refreshed', creditsConfiguredShort: 'Configured', creditsChipUnconfigured: 'Not configured',
  creditsChipUnknown: 'Status unknown',
  creditsSource: 'Reads the account linked to the System API pair. It is separate from the Model API Key and does not require website sign-in.',
  creditsGuide: 'Enter both System API keys. Harness stores them only after verifying the pair can read your personal quota.',
  creditsDocs: 'Where to get System API credentials', creditsChecking: 'Checking saved System API credentials…',
  creditsConfigured: 'System API credentials saved', creditsUnknown: 'Cannot check saved credentials. Try Refresh Credits.',
  creditsIdle: 'Not read on this page yet. Use Refresh Credits to request the latest amount.',
  creditsLoading: 'Reading AGIOne quota…', creditsVerifying: 'Verifying System API credentials…', creditsRemoving: 'Removing System API credentials…',
  creditsRemaining: 'Remaining', creditsUsed: 'Used this cycle', creditsUnlimited: 'Unlimited', creditsUpdated: 'Credits refreshed.',
  creditsLimit: 'Quota limit', creditsPeriod: 'Current cycle', creditsChecked: 'Last read', creditsLinks: 'Official quota and call logs',
  quotaBar: 'Quota used',
  creditsNotSaved: 'The new pair was not saved.', creditsOldPair: 'The previously saved pair was not replaced.',
  creditsSavedButUnverified: 'The new pair is saved. Refresh Credits, or check the AGIOne side, if this persists.',
  creditsSaveUnknown: 'Could not confirm that the new pair was saved. Reopen the settings to check.',
  'credits-unconfigured': 'Configure a System API AK/SK pair to read Credits.',
  'credits-invalid-key': 'Check the AK and SK formats. Do not use a Model API Key here.',
  'credits-invalid-auth': 'AGIOne rejected the signature. Check that the AK and SK match, are still valid, and the Host clock is correct.',
  'credits-denied': 'This pair does not have permission to read personal Credits (403).',
  'credits-unsupported': 'AGIOne did not return a supported quota response. No amount was estimated.',
  'credits-empty': 'AGIOne returned no personal quota record for this account.',
  'credits-rate-limited': 'AGIOne rate-limited the request. Try again later.',
  'credits-timeout': 'AGIOne did not respond in time. Try again.',
  'credits-forbidden': 'Only the profile owner can manage or read personal Credits.', 'credits-busy': 'Another Credits operation is in progress. Retry shortly.',
  'credits-read-only': 'This Harness credential store is read-only.', 'credits-storage-error': 'Could not access the Harness credential store.',
  'credits-save-error': 'The quota was verified, but saving the new pair failed.', 'credits-error': 'Could not read Credits. Check your connection and retry.',
  'credits-runtime': 'The Credits connection is unavailable in this Harness instance.',
  quota: 'Open AGIOne My Quota', logs: 'Open AGIOne call logs', newTab: '(opens in a new tab)',
};
const zh = {
  title: 'AGIOne 连接', pageIntro: '一把模型 API 密钥即可刷新授权模型目录、查询当前 Key 可用额度。System API 凭据选填。',
  advanced: '高级设置（可选）', advancedSession: '高级：个人 Credits（System API）', siteLabel: 'AGIOne 站点', siteCurrent: '当前站点', siteSave: '保存站点', siteReset: '使用 agione.pro', siteChecking: '正在读取站点设置…', siteRetry: '重试',
  siteHint: '只填你信任的 AGIOne HTTPS 站点。可输入域名，或以 /hyperone/xapi/api 或 /hyperone/xapi/api/v1 结尾的模型接口地址。保存不会连接站点，已存密钥和已导入模型仍属于原站点。',
  siteSaved: '站点已保存。请在上方「模型」中输入或刷新该站点的模型 API 密钥。', siteInvalid: '请输入支持的 HTTPS 站点或 AGIOne 模型接口地址。', siteError: '暂时无法读取或保存站点设置，请重试。', siteBusy: '正在切换站点，请稍后重试。', siteStale: '当前站点已变更，请重新打开设置后重试。',
  modelSettings: '模型', guide: '用已保存的密钥刷新模型目录，再勾选要加入 DSH 的模型。',
  key: '模型 API 密钥', keyHint: '保存新密钥会替换上一次的密钥；这里不会回显原值。',
  save: '保存密钥并刷新模型', refreshModels: '刷新模型', working: '处理中…',
  changeKey: '更换密钥', enterKey: '输入密钥', cancelKey: '取消', credentialChecking: '正在确认已存密钥…',
  credentialUnknown: '暂时无法确认密钥状态，请刷新重试。', configured: '密钥已保存', unconfigured: '未配置密钥',
  modelChecked: '模型最近刷新',
  directory: '模型目录', verified: '已验证', idle: '未检查', empty: '没有返回可选模型',
  'needs-login': '密钥验证失败（401），请检查 Model API Key', forbidden: '无权访问（403）',
  unpublished: '接口或响应格式不受支持', error: '请求失败，请重试', runtime: 'DSH 账户连接不可用',
  identity: '账号身份', select: '选择要添加的模型', all: '全选', clear: '清空', add: '添加到原生模型设置',
  addHint: '按每个模型在平台发布的第一个协议导入，无需手选协议。每次最多导入 16 个。',
  consentProtocol: '本次允许使用已保存的 System API 凭据查询协议（非公开模型）',
  checkingProtocol: '正在核对平台发布的协议…', protocolBatch: '每次最多选择 16 个模型。',
  systemUnconfigured: '未找到有效的 System API 凭据，请先到「高级设置 → 个人 Credits」配置。',
  protocolFailed: '未能确认所有所选模型的首个协议，未导入任何模型。',
  protocolPublicMissing: '公开目录未找到此精确型号的协议，可能是非公开模型。',
  protocolSignedMissing: '签名查询未返回此精确型号的协议，请在 AGIOne 核对发布和访问权限。',
  protocolAllowRetry: '授权签名查询并重试',
  protocolRetryHint: '仅对当前所选模型使用已保存的 System API 凭据重试导入，不保存持续授权。',
  protocolAdvancedHint: '如需授权本次签名查询，请展开下方「高级设置」。',
  capacity: 'AGIOne 目录上限（token）', capacityContext: '上下文', capacityInput: '最大输入', capacityOutput: '最大输出', capacityAbsent: '未提供',
  shortWindow: '上下文窗口很短，长对话可能在发送到 AGIOne 前就被拦截；建议使用容量更大的模型。',
  capacityNormalized: '已将 AGIOne 发布值从 K 换算为 token。', capacitiesCorrected: '已修正旧导入容量',
  protocolUnsupported: '插件不支持平台发布的首个协议，没有改用后续协议。',
  protocolDenied: '平台拒绝访问，没有换凭据重试。', protocolError: '查询未完成，请重试。',
  saveFailed: '密钥未能保存。', addFailed: '未能确认模型设置已保存，请先在「模型」核查，再重试。', conflict: '模型设置已被其他操作修改，请重试以读取最新设置。',
  routeConflict: '下列服务商的网关、协议、密钥引用或兼容参数不匹配，未更改设置：',
  added: '模型导入完成。', newCount: '新增', existingCount: '正确协议下已存在',
  legacyKept: '原混用条目未更改，请使用上面所列的正确服务商。',
  migrated: '已修复原 agione 路由并移除 Chat 专用项，保留原有模型选择。',
  protocolChat: 'Chat Completions', protocolResponses: 'Responses',
  usage: 'AGIOne 用量', unavailable: '当前无法读取会话用量。',
  total: '合计词元', input: '输入（含缓存）', output: '输出',
  statTotal: '合计词元', statInput: '输入词元', statOutput: '输出词元', statResponses: '响应条数',
  responses: '已记录响应', unknown: '用量未知的响应', interrupted: '中断的响应', models: '按模型查看',
  scope: '仅统计本会话中 AGIOne 路由已写入的响应，包括通过本插件导入的自定义站点路由。不含继承历史与未形成响应的重试。这是本地统计，不是平台实扣 Credits。',
  tab: 'AGIOne', viewTitle: 'AGIOne 用量', viewSubtitle: '只统计本会话走 AGIOne 路由的调用。下方词元来自 Harness 本地记录，不等同于平台实扣 Credits。',
  viewEmptyTitle: '本会话还没有 AGIOne 响应', viewEmptyBody: '用 AGIOne 模型发一条消息后，这里会自动显示。',
  statNote: '输入含缓存读取与写入。',
  statCacheRate: '缓存命中率', statAvg: '平均词元 / 响应', statMax: '最大单次', statInterrupted: '中断',
  noteCachePrefix: '其中 ', noteOfTotalPrefix: '占合计 ', noteUnknownPrefix: '含未知 ', noteCacheReadPrefix: '缓存读取 ', notesTitle: '统计口径说明',
  cacheRateUnavailable: '还没有可用的缓存计数。',
  cacheNote: '缓存读取 ÷ 全部输入词元，越高说明 AGIOne 复用了越多上下文。',
  composition: '词元构成', compositionLabel: '占总词元比例', legendInput: '输入', legendOutput: '输出',
  inputComposition: '输入构成', legendFresh: '新增输入', legendCacheRead: '缓存读取', legendCacheWrite: '缓存写入',
  contextUsage: '上下文窗口占用', contextUnknown: '该路由未上报上下文窗口。',
  contextNow: '最近一次提示', contextWindow: '窗口', contextModel: '路由',
  modelShare: '各模型占总词元比例', chartEmpty: '暂无可用词元数据可绘图。', share: '占比',
  avgPerResponse: '平均', maxResponse: '最大单次',
  sessionTokens: '当前会话词元',
  creditsSessionSource: '这是已保存 System API 凭据所属账号的额度，与本会话词元分开统计。',
  creditsSessionSetup: '请先到「插件 → AGIOne 模型与用量 → 高级设置」配置 System API 凭据，再回到这里刷新。',
  credits: '个人 Credits（额度点数）', creditsRefresh: '刷新 Credits', creditsConfigure: '配置 System API 凭据',
  creditsReplace: '更换 System API 凭据', creditsSave: '验证并保存', creditsSaved: '已验证并保存。',
  creditsRemove: '移除凭据', creditsConfirm: '确认移除', creditsRemoveAsk: '从 Harness 移除这组 System API 凭据？此操作不会在 AGIOne 撤销它。',
  creditsRemoved: '已从 Harness 移除 System API 凭据。', creditsAK: '访问密钥（AK）', creditsSK: '秘密密钥（SK）',
  creditsCheckingShort: '确认中', creditsEmptyGuide: '还没有 System API 凭据。在下方配置一组后即可读取本人 Credits。',
  creditsCreditsSaved: '已保存', creditsUpdatedShort: '已刷新', creditsConfiguredShort: '已配置', creditsChipUnconfigured: '未配置',
  creditsChipUnknown: '状态未知',
  creditsSource: '读取 System API 凭据所属账号的额度。这组凭据与模型 API 密钥独立，查额度不需要网页登录。',
  creditsGuide: '填写完整的 System API AK 和 SK。验证可以查询本人额度后，Harness 才会保存。',
  creditsDocs: '在哪里获取 System API 凭据', creditsChecking: '正在确认已存 System API 凭据…',
  creditsConfigured: 'System API 凭据已保存', creditsUnknown: '暂时无法确认凭据状态，可尝试刷新 Credits。',
  creditsIdle: '本次尚未读取。可点「刷新 Credits」获取最新数据。', creditsLoading: '正在读取 AGIOne 额度…',
  creditsVerifying: '正在验证 System API 凭据…', creditsRemoving: '正在移除 System API 凭据…',
  creditsRemaining: '剩余可用', creditsUsed: '本周期已用', creditsUnlimited: '不限额', creditsUpdated: '已刷新 Credits。',
  creditsLimit: '额度上限', creditsPeriod: '当前周期', creditsChecked: '读取时间', creditsLinks: '官网额度与调用日志',
  quotaBar: '额度已用',
  creditsNotSaved: '未保存新凭据。', creditsOldPair: '已保存的旧凭据未被替换。',
  creditsSavedButUnverified: '新凭据已保存。若持续失败，请点「刷新 Credits」或到 AGIOne 侧核对。',
  creditsSaveUnknown: '暂未确认是否保存，请重开设置查看。',
  'credits-unconfigured': '请先配置 System API AK/SK，再读取 Credits。',
  'credits-invalid-key': '请检查 AK 和 SK 的格式；这里不能用模型 API 密钥。',
  'credits-invalid-auth': 'AGIOne 未通过签名验证，请确认 AK/SK 匹配、仍有效，且运行 Harness 的设备时间正确。',
  'credits-denied': '这组凭据没有查询本人额度的权限（403）。',
  'credits-unsupported': 'AGIOne 未返回可识别的额度数据，未估算余额。', 'credits-empty': '这个账号暂未返回个人额度记录。',
  'credits-rate-limited': 'AGIOne 限制了查询频率，请稍后重试。', 'credits-timeout': 'AGIOne 响应超时，请重试。',
  'credits-forbidden': '只有此 DSH 档案的所有者可以管理或读取个人 Credits。', 'credits-busy': '另一次额度操作尚未结束，请稍后重试。',
  'credits-read-only': '此 Harness 的凭据存储只读。', 'credits-storage-error': '暂时无法访问 Harness 凭据存储。',
  'credits-save-error': '额度查询已通过，但新凭据保存失败。', 'credits-error': '读取 Credits 失败，请检查网络后重试。',
  'credits-runtime': '此 DSH 实例的 Credits 连接不可用。',
  quota: '打开 AGIOne 我的额度', logs: '打开 AGIOne 调用日志', newTab: '（在新标签页打开）',
};
Object.assign(en, {
  keyUsageTitle: 'Current model Key quota', keyUsageRefresh: 'Refresh Key quota', keyUsageHint: 'Reads the selected model’s Key on demand. Does not require System API credentials or send a model message.', keyUsageSetup: 'To check the active model Key, open the AGIOne tab in a session or use the new-session quota entry.',
  keyUsageLoading: 'Reading current Key quota…', keyUsageIdle: 'Not read yet.', keyUsageVerified: 'Key quota refreshed.', keyUsageRemaining: 'Effective remaining', keyUsageLimiting: 'Limiting layers', keyUsageModel: 'Active model', keyUsageReset: 'Next reset', keyUsageNoLimit: 'None reported', keyUsageType_PERSONAL: 'Personal Key', keyUsageType_PROJECT: 'Project Key',
  keyLayer_KEY: 'Key limit', keyLayer_MEMBER: 'Member quota', keyLayer_PROJECT: 'Project budget', keyState_UNAVAILABLE: 'Unavailable', keyState_EXHAUSTED: 'Exhausted', keyState_OVERDRAFT_IN_USE: 'Using overdraft', keyState_WARNING: 'Warning', keyState_NORMAL: 'Normal', keyState_UNLIMITED: 'Unlimited',
  keyAlert_NORMAL: 'Normal', keyAlert_LOW: 'Low', keyAlert_CRITICAL: 'Critical', keyAlert_EMPTY: 'Empty',
  keyUsageBalance: 'Tenant balance (separate)', keyUsageBalanceFailed: 'Tenant balance unavailable; Key quota is not affected.',
  'keyUsage-no-current-model': 'Choose an AGIOne model in an active session first.', 'keyUsage-unsupported-route': 'This model route is not supported for Key quota.', 'keyUsage-unconfigured': 'This route has no usable Model API Key configured.', 'keyUsage-invalid-key': 'This route does not have a supported Model API Key reference or format.', 'keyUsage-denied': 'AGIOne rejected this Key or its quota access (401/403).', 'keyUsage-unsupported': 'The gateway does not provide this quota endpoint.', 'keyUsage-conflict': 'The platform reported a quota conflict. Try again.', 'keyUsage-rate-limited': 'Too many requests. Try later.', 'keyUsage-timeout': 'Quota lookup timed out. Try again.', 'keyUsage-stale': 'The active model or settings changed; refresh to read the new selection.', 'keyUsage-invalid-response': 'The platform response could not be verified.', 'keyUsage-forbidden': 'Only the Harness profile owner can read this quota.', 'keyUsage-busy': 'Another Key quota lookup is running.', 'keyUsage-error': 'Could not read Key quota. Try again.',
  creditsTitle: 'Personal Credits · System API', stale: 'The site changed. Reopen settings and retry.', 'credits-stale': 'The site changed; reopen Advanced settings and retry.',
});
Object.assign(zh, {
  keyUsageTitle: '当前模型 Key 可用额度', keyUsageRefresh: '刷新 Key 额度', keyUsageHint: '手动读取当前模型密钥在 AGIOne 上的额度。无需 System API 凭据，也不会发模型消息。', keyUsageSetup: '要查当前模型的 Key 额度，请打开会话的「AGIOne」标签，或用新会话里的额度入口。',
  keyUsageLoading: '正在读取当前 Key 额度…', keyUsageIdle: '本次尚未读取。', keyUsageVerified: '已刷新 Key 额度。', keyUsageRemaining: '有效剩余额度', keyUsageLimiting: '限制来源', keyUsageModel: '当前模型', keyUsageReset: '下次重置', keyUsageNoLimit: '平台未返回', keyUsageType_PERSONAL: '个人 Key', keyUsageType_PROJECT: '项目 Key',
  keyLayer_KEY: 'Key 限额', keyLayer_MEMBER: '成员额度', keyLayer_PROJECT: '项目预算', keyState_UNAVAILABLE: '不可用', keyState_EXHAUSTED: '已耗尽', keyState_OVERDRAFT_IN_USE: '正在透支', keyState_WARNING: '预警', keyState_NORMAL: '正常', keyState_UNLIMITED: '不限额',
  keyAlert_NORMAL: '正常', keyAlert_LOW: '偏低', keyAlert_CRITICAL: '严重不足', keyAlert_EMPTY: '已耗尽',
  keyUsageBalance: '租户余额（独立口径）', keyUsageBalanceFailed: '暂无法读取租户余额，不影响上面的 Key 额度。',
  'keyUsage-no-current-model': '请先在活跃会话中选用 AGIOne 模型。', 'keyUsage-unsupported-route': '当前模型路由不支持查询 Key 额度。', 'keyUsage-unconfigured': '当前路由没有可用的模型 API 密钥。', 'keyUsage-invalid-key': '当前路由的密钥引用或模型 API 密钥格式不受支持。', 'keyUsage-denied': 'AGIOne 拒绝了当前 Key 或其额度查询权限（401/403）。', 'keyUsage-unsupported': '网关未提供 Key 额度接口。', 'keyUsage-conflict': '平台报告额度查询冲突，请重试。', 'keyUsage-rate-limited': '查询太频繁，请稍后重试。', 'keyUsage-timeout': '额度查询超时，请重试。', 'keyUsage-stale': '模型或配置已变更，请手动刷新当前选择。', 'keyUsage-invalid-response': '平台返回的数据无法验证。', 'keyUsage-forbidden': '只有 Harness 档案所有者可以查询。', 'keyUsage-busy': '另一次 Key 额度查询尚未结束。', 'keyUsage-error': '暂时无法读取 Key 额度，请重试。',
  creditsTitle: '个人 Credits · System API', stale: '站点已切换，请重新打开设置后再试。', 'credits-stale': '站点已切换，请重新打开高级设置后再试。',
});
const css = `
.agione-dsh{color:var(--dsw-alias-label-primary);min-width:0;line-height:1.5;overflow-wrap:anywhere}
.agione-dsh p{margin:0}
.agione-dsh small{color:var(--dsw-alias-label-secondary)}
.agione-dsh a{color:var(--dsw-alias-brand-primary);text-decoration:underline}
.agione-dsh :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.agione-dsh button,.agione-dsh input[type=password]{box-sizing:border-box;font:inherit;color:inherit;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:5px 9px}
.agione-dsh button{cursor:pointer}
.agione-dsh button:disabled{cursor:not-allowed;opacity:.6}
.agione-dsh input[type=password]{width:100%;margin:2px 0 4px;background:var(--dsw-alias-bg-base)}
.agione-dsh .actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0}
.agione-dsh :where(button, input[type=checkbox]){accent-color:var(--dsw-alias-brand-primary)}
.agione-page{box-sizing:border-box;display:flex;flex-direction:column;gap:14px;min-width:0;max-width:1120px;padding:2px 0 26px}
.agione-page-head{display:flex;flex-direction:column;gap:4px;min-width:0}
.agione-page-title{margin:0;font-size:17px;line-height:1.3;font-weight:650;letter-spacing:-.01em}
.agione-page-sub{color:var(--dsw-alias-label-secondary);margin:0;font-size:12px;line-height:1.5;max-width:72ch}
.agione-card{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:10px;padding:0;min-width:0}
.agione-card-head{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:6px 12px;padding:10px 14px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.agione-card-title{margin:0;font-size:13px;line-height:1.5;font-weight:620;min-width:0}
.agione-card-body{display:flex;flex-direction:column;gap:10px;padding:12px 14px;min-width:0}
.agione-card-body>p{margin:0}
.agione-key-hero{max-width:min(100%,420px);font-size:12px}
.agione-key-hero>summary{cursor:pointer;padding:4px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px}
.agione-key-hero[open]{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);border-radius:8px}
.agione-key-hero[open]>summary{border:0;border-bottom:1px solid var(--dsw-alias-border-l1);border-radius:0}
.agione-key-figures{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:4px 12px;margin:0;font-size:12px}
.agione-key-figures dt,.agione-key-status,.agione-key-badges{color:var(--dsw-alias-label-secondary);font-size:12px}
.agione-key-figures dd{margin:0;text-align:end;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.agione-key-layers{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px}
.agione-key-layer,.agione-key-balance{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px;background:var(--dsw-alias-bg-layer-2);font-size:12px}
.agione-key-layer .agione-key-figures{margin-top:6px}
.agione-chip{display:inline-flex;align-items:center;gap:5px;max-inline-size:100%;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-radius:999px;padding:1px 8px;font-size:11px;line-height:1.6;font-weight:500;white-space:normal;overflow-wrap:anywhere}
.agione-chip::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.75;flex:none}
.agione-chip-ok{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 38%,var(--dsw-alias-border-l2))}
.agione-chip-warn{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 38%,var(--dsw-alias-border-l2))}
.agione-chip-error{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 38%,var(--dsw-alias-border-l2))}
.agione-chip-idle{color:var(--dsw-alias-state-idle-primary)}
.agione-inline{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;min-width:0}
.agione-credential{border-block:1px solid var(--dsw-alias-border-l1);padding:10px 0}
.agione-models{margin:0;padding:0;border:0;min-inline-size:0}
.agione-models>legend{max-inline-size:100%;padding:0;margin:0 0 4px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.agione-dsh .agione-model-tools{margin:0 0 8px}
.agione-model-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,268px),1fr));gap:8px;min-inline-size:0}
.agione-dsh .agione-model-submit{margin:10px 0 0}
.agione-advanced>.agione-notes-body{padding:4px 12px 12px;gap:12px}
.agione-site-current,.agione-site-form{min-width:0;overflow-wrap:anywhere}
.agione-site-form input{box-sizing:border-box;width:100%;min-width:0}
.agione-protocol-option{display:flex;align-items:flex-start;gap:8px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.agione-protocol-option input{flex:none;margin-top:2px}
.agione-model-row{display:flex;align-items:flex-start;gap:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:8px;padding:8px 10px;min-width:0;cursor:pointer}
.agione-model-row:hover{border-color:var(--dsw-alias-border-l2)}
.agione-model-row:has(input:checked){border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,var(--dsw-alias-bg-layer-2))}
.agione-model-row input[type=checkbox]{margin-top:2px;flex:none}
.agione-model-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
.agione-model-id{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;line-height:1.4;overflow-wrap:anywhere}
.agione-model-meta{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1.45;overflow-wrap:anywhere}
.agione-model-capacity{display:block;font-size:11px;color:var(--dsw-alias-label-secondary)}
.agione-form{display:flex;flex-direction:column;gap:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:10px 12px;background:var(--dsw-alias-bg-layer-2);margin:0}
.agione-form label,.agione-credits-form label{display:block;font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.agione-key-mask{margin-inline-start:8px;color:var(--dsw-alias-label-secondary);letter-spacing:.12em}
.agione-result{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px 10px;background:var(--dsw-alias-bg-layer-2)}
.agione-result ul{margin:6px 0 0;padding-inline-start:18px}
.agione-result li{font-size:11.5px;line-height:1.6}
.agione-feedback{margin:0;font-size:12px;line-height:1.5}
.agione-visually-empty{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;clip-path:inset(50%);overflow:hidden;white-space:nowrap}
.agione-credits dl{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px;margin:2px 0 0}
.agione-credits dt{color:var(--dsw-alias-label-secondary);min-width:0}
.agione-credits dd{margin:0;text-align:end;font-variant-numeric:tabular-nums}
.agione-credits button{min-height:32px}
.agione-view{box-sizing:border-box;display:flex;flex-direction:column;gap:18px;min-width:0;inline-size:100%;margin:0 auto;padding:18px clamp(12px,2%,32px) 28px;container:agione-usage/inline-size}
.agione-view-head{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px 16px;min-width:0}
.agione-view-title{margin:0;font-size:20px;line-height:1.25;font-weight:650;letter-spacing:-.01em}
.agione-view-sub{color:var(--dsw-alias-label-secondary);margin:4px 0 0;font-size:12px;line-height:1.5;max-width:64ch}
.agione-stats{display:grid;grid-template-columns:1.42fr repeat(3,minmax(0,1fr));gap:10px;margin:0;padding:0;min-width:0}
.agione-stat{display:flex;flex-direction:column;gap:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:var(--dsw-radius-md,12px);padding:14px 16px;min-width:0;box-shadow:0 1px 2px rgba(15,17,21,.06);transition:border-color .16s ease,background-color .16s ease}
body[data-ds-dark-theme] .agione-stat{box-shadow:none}
.agione-stat dt{color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:1.4;margin:0;font-weight:600;letter-spacing:.01em}
.agione-stat dd{margin:0;font-size:20px;line-height:1.15;font-weight:640;font-variant-numeric:tabular-nums;letter-spacing:-.02em;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.agione-stat-hero dd{font-size:30px;line-height:1.1;font-weight:680}
.agione-stat-value{overflow-wrap:anywhere}
.agione-stat dd.agione-stat-value-sm{font-size:17px}
.agione-stat dd.agione-stat-value-md{font-size:15px}
.agione-stat dd.agione-stat-value-xs{font-size:13px}
.agione-stat-hero dd.agione-stat-value-sm{font-size:26px}
.agione-stat-hero dd.agione-stat-value-md{font-size:22px}
.agione-stat-hero dd.agione-stat-value-xs{font-size:19px}
.agione-stat-note{font-size:11px;line-height:1.4;color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums}
.agione-substats{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;min-width:0}
.agione-substats div{display:inline-flex;align-items:baseline;gap:6px;padding:5px 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-2);font-size:11.5px;line-height:18px;color:var(--dsw-alias-label-tertiary);min-width:0}
.agione-substats dt{margin:0}
.agione-substats dd{margin:0;font-weight:620;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.agione-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0;min-width:0}
.agione-charts>:last-child:nth-child(odd){grid-column:1/-1}
.agione-chart{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:var(--dsw-radius-md,12px);padding:14px 16px;min-width:0;min-height:148px;margin:0;box-shadow:0 1px 2px rgba(15,17,21,.06);transition:border-color .16s ease,background-color .16s ease}
body[data-ds-dark-theme] .agione-chart{box-shadow:none}
.agione-chart figcaption{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:1.4;margin:0 0 10px;font-weight:600}
.agione-donut-row{display:flex;align-items:center;gap:16px;min-width:0;flex:1}
.agione-donut{width:108px;height:108px;flex:none}
.agione-donut circle{fill:none;stroke-width:10}
.agione-donut .agione-donut-center-num{fill:var(--dsw-alias-label-primary);font-size:6.1px;font-weight:650}
.agione-donut .agione-donut-center-cap{fill:var(--dsw-alias-label-secondary);font-size:4.2px}
.agione-donut .agione-donut-track{stroke:var(--dsw-alias-border-l3)}
.agione-donut .agione-donut-input{stroke:var(--dsw-alias-brand-primary)}
.agione-donut .agione-donut-output{stroke:var(--dsw-alias-state-warn-primary)}
.agione-donut .agione-donut-fresh{stroke:var(--dsw-alias-brand-primary)}
.agione-donut .agione-donut-cache-read{stroke:var(--dsw-alias-state-success-primary)}
.agione-donut .agione-donut-cache-write{stroke:var(--dsw-alias-state-idle-primary)}
.agione-legend{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px;min-width:0}
.agione-legend li{display:flex;align-items:baseline;gap:6px;font-size:11.5px;line-height:1.45;min-width:0}
.agione-legend-swatch{width:8px;height:8px;border-radius:2px;flex:none;transform:translateY(-1px)}
.agione-legend-swatch-input{background:var(--dsw-alias-brand-primary)}
.agione-legend-swatch-output{background:var(--dsw-alias-state-warn-primary)}
.agione-legend-swatch-fresh{background:var(--dsw-alias-brand-primary)}
.agione-legend-swatch-cache-read{background:var(--dsw-alias-state-success-primary)}
.agione-legend-swatch-cache-write{background:var(--dsw-alias-state-idle-primary)}
.agione-legend-value{margin-inline-start:auto;font-variant-numeric:tabular-nums;white-space:nowrap}
.agione-bars{display:flex;flex-direction:column;gap:9px;margin:0;min-width:0;flex:1}
.agione-bar{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;gap:3px 8px;min-width:0}
.agione-bar-label{font-size:11.5px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--dsw-alias-label-secondary)}
.agione-bar-value{font-size:11.5px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);white-space:nowrap}
.agione-bar-track{grid-column:1/-1;display:flex;gap:2px;height:7px;border-radius:999px;background:var(--dsw-alias-border-l3);overflow:hidden}
.agione-bar-fill{display:block;height:100%;min-width:2px}
.agione-bar-fill-input{background:var(--dsw-alias-brand-primary);border-radius:999px 0 0 999px}
.agione-bar-fill-output{background:var(--dsw-alias-state-warn-primary);border-radius:0 999px 999px 0}
.agione-share{display:flex;align-items:center;gap:6px;justify-content:flex-end;min-width:0}
.agione-share-bar{display:block;width:56px;height:5px;border-radius:999px;background:var(--dsw-alias-border-l3);overflow:hidden;flex:none}
.agione-share-bar i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary);min-width:2px}
.agione-quota{display:flex;flex-direction:column;gap:6px;margin:2px 0 0;min-width:0;flex:1;justify-content:center}
.agione-quota-track{display:block;height:8px;border-radius:999px;background:var(--dsw-alias-border-l3);overflow:hidden}
.agione-quota-fill{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary)}
.agione-quota-fill-warn{background:var(--dsw-alias-state-warn-primary)}
.agione-quota-fill-error{background:var(--dsw-alias-state-error-primary)}
.agione-quota-meta{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:12px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;min-width:0}
.agione-quota-meta strong{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:650}
.agione-route{margin:0;font-size:11.5px;color:var(--dsw-alias-label-caption);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}
.agione-empty{border:1px dashed var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,12px);padding:14px 16px;background:var(--dsw-alias-bg-layer-1)}
.agione-empty strong{display:block;font-size:13px;margin-bottom:2px}
.agione-empty p{color:var(--dsw-alias-label-secondary);margin:0;font-size:12px;line-height:1.5}
.agione-table-wrap{overflow:auto;min-width:0;max-height:min(56vh,520px);border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-bg-layer-1)}
.agione-model-table{width:100%;border-collapse:collapse;font-size:12px}
.agione-model-table th,.agione-model-table td{text-align:end;padding:10px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap;font-variant-numeric:tabular-nums}
.agione-model-table th:first-child,.agione-model-table td:first-child{text-align:start;white-space:normal;overflow-wrap:anywhere;min-width:12ch}
.agione-model-table thead th{position:sticky;top:0;z-index:1;background:var(--dsw-alias-bg-layer-1);box-shadow:inset 0 -1px 0 var(--dsw-alias-border-l2);color:var(--dsw-alias-label-tertiary);font-weight:600;font-size:11px;padding-block:8px}
.agione-model-table tbody tr:last-child td{border-bottom:0}
.agione-model-table tbody tr:hover td{background:var(--dsw-alias-interactive-bg-hover)}
.agione-model-table td{font-variant-numeric:tabular-nums}
.agione-model-table td.agione-model-name{color:var(--dsw-alias-label-primary)}
.agione-model-table td.agione-pair{color:var(--dsw-alias-label-secondary)}
.agione-model-table td.agione-pair b{color:var(--dsw-alias-label-primary);font-weight:620}
.agione-model-table code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:var(--dsw-alias-label-primary)}
.agione-notes{margin:0;border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm,8px)}
.agione-notes>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:6px;padding:8px 14px;font-size:11.5px;color:var(--dsw-alias-label-tertiary);border-radius:var(--dsw-radius-sm,8px);transition:background-color .16s ease,color .16s ease}
.agione-notes>summary::-webkit-details-marker{display:none}
.agione-notes>summary::before{content:"▸";font-size:10px;transition:transform .16s ease}
.agione-notes[open]>summary::before{transform:rotate(90deg)}
.agione-notes>summary:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.agione-notes-body{display:flex;flex-direction:column;gap:6px;padding:0 14px 12px}
.agione-notes-body p{margin:0;font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-tertiary)}
.agione-foot{display:flex;align-items:center;justify-content:center;gap:8px;padding:4px 0 0;font-size:11px;color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums}
@container agione-usage (width < 740px){.agione-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.agione-charts{grid-template-columns:minmax(0,1fr)}}
@container agione-usage (width < 630px){.agione-model-table th,.agione-model-table td{padding-inline:10px}.agione-share-bar{width:40px}.agione-stat-hero dd{font-size:26px}.agione-donut{width:88px;height:88px}}
@container agione-usage (width < 330px){.agione-stats{grid-template-columns:minmax(0,1fr)}.agione-donut-row{flex-wrap:wrap}}
@media (prefers-reduced-motion:reduce){.agione-dsh *{transition:none!important}}
`;

const emptySnapshot = status => ({ identity: { status }, directory: { status, models: [] } });
const asInt = value => Number.isSafeInteger(value) && value > 0;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const txtLink = (url, label, t) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, t(label), ' ', h('small', null, t('newTab')));
const row = (key, label, value) => h(React.Fragment, { key }, h('dt', null, label), h('dd', null, value));
const number = value => new Intl.NumberFormat().format(value);
function ModelCapacity({ model, t }) {
  const limits = [['capacityContext', model.contextWindow], ['capacityInput', model.maxInputTokens], ['capacityOutput', model.maxTokens]];
  return h('small', { className: 'agione-model-capacity', style: { display: 'block' } },
    `${t('capacity')}：${limits.map(([label, value]) => `${t(label)} ${asInt(value) ? number(value) : t('capacityAbsent')}`).join(' · ')}`,
    model.capacityUnit === 'published-k' && h('span', { className: 'agione-capacity-normalized', style: { display: 'block' } }, t('capacityNormalized')),
    asInt(model.contextWindow) && model.contextWindow < 4096 && h('span', { className: 'agione-short-window', style: { display: 'block' } }, t('shortWindow')));
}

async function describeCredential(remote, ref) {
  try {
    const result = await remote?.describe([ref]);
    const info = result?.ok ? result.value?.[ref] : undefined;
    return info?.configured === true ? 'configured' : info?.configured === false ? 'unconfigured' : 'credentialUnknown';
  } catch { return 'credentialUnknown'; }
}
async function accountSnapshot(remote, origin) {
  if (!remote) return emptySnapshot('runtime');
  try {
    const result = await remote.accountSnapshot(...(origin ? [origin] : []));
    if (!result.ok) return emptySnapshot(result.error?.code?.startsWith('gateway/') ? 'runtime' : 'error');
    const snapshot = result.value;
    return typeof snapshot?.identity?.status === 'string' && Array.isArray(snapshot?.directory?.models) ? snapshot : emptySnapshot('error');
  } catch { return emptySnapshot('runtime'); }
}
async function readModelSettings(settings) {
  const described = await settings?.describe();
  if (!described?.ok || !described.value.writable) return undefined;
  const namespace = described.value.namespaces.find(item => item.ns === settingsNs);
  if (!Number.isSafeInteger(namespace?.revision)) return undefined;
  const current = namespace.value ?? {};
  if (!isRecord(current) || (current.providers !== undefined && !isRecord(current.providers))) return undefined;
  return { revision: namespace.revision, providers: current.providers ?? {}, base: namespace.base, user: namespace.user };
}
const onGateway = (route, site = defaultSite) => isRecord(route) && typeof route.baseURL === 'string' && route.baseURL.replace(/\/+$/u, '') === site.baseURL && route.apiKeyEnv === site.modelKeyRef;
// Configurable Responses switches in the supported Harness release (RC.5).
const responsesCompat = new Set(['supportsDeveloperRole', 'supportsMaxOutputTokens', 'supportsStrictMode', 'supportsLongCacheRetention']);
// RC.5 attaches empty Chat-template dictionaries to effective settings even
// where the saved compat block is absent. The adapter ignores those defaults.
const compatEntries = config => Object.entries(config ?? {}).filter(([key, value]) =>
  !(['chatTemplateKwargs', 'chatTemplateArgs'].includes(key) && isRecord(value) && Object.keys(value).length === 0));
const validResponsesCompat = config => config === undefined || (isRecord(config) && compatEntries(config).every(([key]) => responsesCompat.has(key)));
function usableRoute(route, protocol, site) {
  return onGateway(route, site) && route.api === protocol.api &&
    (route.models === undefined || Array.isArray(route.models)) &&
    (protocol.api !== responses.api || (validResponsesCompat(route.compat) && !route.models?.some(model => !validResponsesCompat(model?.compat))));
}
const importedModel = model => ({ id: model.id, ...(model.name && model.name !== model.id ? { name: model.name } : {}),
  ...(asInt(model.contextWindow) ? { contextWindow: model.contextWindow } : {}), ...(asInt(model.maxTokens) ? { maxTokens: model.maxTokens } : {}) });
async function writeModelSettings(settings, operations, revision, success) {
  if (!operations.length) return success;
  const result = await settings.mutate(settingsNs, operations, revision);
  return result.ok ? success : { status: result.error?.code === 'settings/conflict' ? 'conflict' : 'addFailed' };
}
const noCompat = config => config === undefined || (isRecord(config) && compatEntries(config).length === 0);
function originalCompat(config) {
  return isRecord(config) && compatEntries(config).length === Object.keys(chatCompat).length &&
    Object.entries(chatCompat).every(([key, value]) => config[key] === value);
}
function canMigrateLegacy(state, chosen) {
  const current = state.providers[chat.id];
  const base = state.base?.providers?.[chat.id];
  const user = state.user?.providers?.[chat.id];
  // A user-layer unset must not reveal a lower-layer setting the adapter rejects.
  return isRecord(state.base) && isRecord(state.user) && onGateway(current) && onGateway(user) &&
    current.displayName === chat.displayName && [chat.api, responses.api].includes(current.api) &&
    Array.isArray(current.models) && current.models.length <= 1 && Array.isArray(user.models) &&
    user.models.length === current.models.length &&
    [current, user].every(route => route.models.every(model => model?.id === chosen.id && noCompat(model.compat))) &&
    originalCompat(current.compat) && originalCompat(user.compat) && noCompat(base?.compat);
}

async function resolveSelectedProtocols(remote, selected, useSystem, origin) {
  const ids = [...new Set(selected.map(model => model.id))];
  if (!ids.length || ids.length > batchLimit) return { status: 'protocolBatch' };
  try {
    const result = await remote?.modelProtocols(ids, useSystem, ...(origin ? [origin] : []));
    if (!result?.ok) return { status: 'runtime' };
    if (result.value.status !== 'verified') return { status: result.value.status };
    const status = new Map(result.value.models.map(row => [row.id, row]));
    const failures = ids.flatMap(id => {
      const reason = status.get(id)?.status ?? 'protocolError';
      return reason === 'verified' ? [] : [{ id, status: reason === 'protocolUnknown'
        ? (useSystem ? 'protocolSignedMissing' : 'protocolPublicMissing') : reason }];
    });
    return failures.length ? { status: 'protocolFailed', failures } : { status: 'verified', models: ids.map(id => {
      // Use only the freshly authorized directory row, never the earlier UI snapshot.
      const { status: _status, ...model } = status.get(id);
      return model;
    }) };
  } catch { return { status: 'runtime' }; }
}

// Only an explicit re-import can update legacy K values. Read the raw user
// list rather than persisting effective schema defaults or inherited rows.
function ownedModelList(state, routeId, displayName, site = defaultSite) {
  const effective = state.providers[routeId];
  const user = state.user?.providers?.[routeId];
  const baseModels = state.base?.providers?.[routeId]?.models;
  if (!isRecord(state.base) || !onGateway(user, site) || user.displayName !== displayName || effective?.displayName !== displayName ||
    (baseModels !== undefined && !(Array.isArray(baseModels) && !baseModels.length)) ||
    !Array.isArray(user.models) || !Array.isArray(effective.models) || user.models.length !== effective.models.length ||
    user.models.some((model, index) => model?.id !== effective.models[index]?.id)) return undefined;
  return user.models;
}
function repairCapacity(models, chosen, result) {
  let changed = false;
  for (const incoming of chosen) {
    if (incoming.capacityUnit !== 'published-k' || !asInt(incoming.contextWindow) || !asInt(incoming.maxTokens)) continue;
    const i = models.findIndex(model => model?.id === incoming.id);
    if (i < 0) continue;
    const model = models[i];
    const contextMatches = model.contextWindow === incoming.contextWindow / 1000;
    const outputMatches = model.maxTokens === incoming.maxTokens / 1000;
    if ((!contextMatches && model.contextWindow !== incoming.contextWindow) || (!contextMatches && !outputMatches)) continue;
    models[i] = { ...model, ...(contextMatches ? { contextWindow: incoming.contextWindow } : {}),
      ...(outputMatches ? { maxTokens: incoming.maxTokens } : {}) };
    result.capacitiesCorrected = (result.capacitiesCorrected ?? 0) + 1;
    changed = true;
  }
  return changed;
}

async function addModelsToSettings(settings, selected, site = defaultSite) {
  try {
    const state = await readModelSettings(settings);
    const chosen = [...new Map(selected.filter(model => typeof model?.id === 'string' && model.id).map(model => [model.id, model])).values()];
    if (!state || !chosen.length) return { status: 'addFailed' };
    if (chosen.some(model => model.protocol !== 'chat' && model.protocol !== 'responses')) return { status: 'protocolFailed' };
    const isOfficial = site.origin === officialOrigin;
    const displaySuffix = isOfficial ? '' : ` · ${new URL(site.origin).host}`;
    const targetChat = { ...chat, id: site.routes.chat, displayName: chat.displayName + displaySuffix };
    const targetResponses = { ...responses, id: site.routes.responses, displayName: responses.displayName + displaySuffix };
    const legacy = isOfficial ? state.providers[chat.id] : undefined;
    const result = { status: 'added', added: 0, existing: 0, legacyKept: false, models: [] };
    const operations = [];
    const wantedResponses = chosen.filter(model => model.protocol === 'responses');
    const wantedChat = chosen.filter(model => model.protocol === 'chat');
    const migrating = isOfficial && wantedResponses.length === 1 && !wantedChat.length && canMigrateLegacy(state, wantedResponses[0]);
    if (migrating) {
      const item = wantedResponses[0];
      const path = ['providers', chat.id];
      operations.push({ op: 'set', path: [...path, 'api'], value: responses.api }, { op: 'unset', path: [...path, 'compat'] });
      if (!legacy.models.length) operations.push({ op: 'set', path: [...path, 'models'], value: [importedModel(item)] });
      else {
        const raw = [...(ownedModelList(state, chat.id, chat.displayName) ?? [])];
        if (repairCapacity(raw, [item], result)) operations.push({ op: 'set', path: [...path, 'models'], value: raw });
      }
      result.added = legacy.models.length ? 0 : 1;
      result.migrated = true;
      result.models.push({ id: item.id, protocol: 'responses', provider: chat.displayName });
      return await writeModelSettings(settings, operations, state.revision, result);
    }
    const oldResponses = usableRoute(legacy, responses);
    let chatTarget = targetChat;
    if (onGateway(legacy) && legacy.api === responses.api) chatTarget = alternateChat;
    if (oldResponses) {
      const raw = [...(ownedModelList(state, chat.id, chat.displayName) ?? [])];
      if (repairCapacity(raw, wantedResponses, result)) operations.push({ op: 'set', path: ['providers', chat.id, 'models'], value: raw });
    }
    for (const [protocol, candidates] of [[chatTarget, wantedChat], [targetResponses, wantedResponses]]) {
      if (!candidates.length) continue;
      const existing = state.providers[protocol.id];
      const pending = candidates.filter(model => {
        if (protocol.api === responses.api && oldResponses && legacy.models?.some(row => row.id === model.id)) {
          result.existing++;
          result.models.push({ id: model.id, protocol: model.protocol, provider: chat.displayName });
          return false;
        }
        return true;
      });
      if (!pending.length) continue;
      if (existing !== undefined && !usableRoute(existing, protocol, site)) return { status: 'routeConflict', route: protocol.id };
      const raw = ownedModelList(state, protocol.id, protocol.displayName, site);
      const models = [...(raw ?? existing?.models ?? [])];
      const corrected = raw !== undefined && repairCapacity(models, pending, result);
      const ids = new Set(models.map(model => model?.id));
      const before = models.length;
      for (const model of pending) {
        if (protocol.api === responses.api && legacy?.models?.some?.(row => row?.id === model.id)) result.legacyKept = true;
        result.models.push({ id: model.id, protocol: model.protocol, provider: protocol.displayName });
        if (ids.has(model.id)) result.existing++;
        else { models.push(importedModel(model)); result.added++; }
      }
      if (models.length === before && !corrected) continue;
      operations.push(existing ? { op: 'set', path: ['providers', protocol.id, 'models'], value: models } :
        { op: 'set', path: ['providers', protocol.id], value: { displayName: protocol.displayName, api: protocol.api, baseURL: site.baseURL, apiKeyEnv: site.modelKeyRef, models,
          ...(protocol.api === chat.api ? { compat: chatCompat } : {}) } });
    }
    return await writeModelSettings(settings, operations, state.revision, result);
  } catch { return { status: 'addFailed' }; }
}

function CreditsLinks({ t, origin }) {
  return h('details', null, h('summary', null, t('creditsLinks')),
    h('div', { className: 'actions' }, txtLink(origin + '/user/user-space/my-quota', 'quota', t),
      txtLink(origin + '/modelone/model-observation/eu/calls', 'logs', t)));
}

async function callCredits(account, method, ...args) {
  try {
    const result = await account()?.[method]?.(...args);
    return result?.ok ? result.value ?? { status: 'runtime' } : { status: 'runtime' };
  } catch { return { status: 'runtime' }; }
}

function formatCredits(value, t, unit = 'credits') {
  if (value === null) return t('creditsUnlimited');
  const [whole, decimals] = value.split('.');
  const fmt = new Intl.NumberFormat();
  const decimal = fmt.formatToParts(0.1).find(part => part.type === 'decimal')?.value ?? '.';
  const integer = whole === '-0' ? fmt.format(-0) : fmt.format(BigInt(whole));
  return `${integer}${decimals === undefined ? '' : decimal + decimals} ${unit}`;
}

/** Used share of a finite quota, for the progress bar only; never used as an amount. */
function quotaPercent(used, limit) {
  if (limit === null || used === null) return null;
  const u = Number(used), l = Number(limit);
  if (!Number.isFinite(u) || !Number.isFinite(l) || l <= 0) return null;
  return Math.min(100, Math.max(0, (u / l) * 100));
}
function QuotaBar({ t, used, limit }) {
  const share = quotaPercent(used, limit);
  if (share === null) return null;
  const tone = share >= 90 ? ' agione-quota-fill-error' : share >= 70 ? ' agione-quota-fill-warn' : '';
  return h('div', { className: 'agione-quota' },
    h('span', { className: 'agione-quota-track', role: 'progressbar', 'aria-label': t('quotaBar'),
      'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(share),
      'aria-valuetext': `${formatCredits(used, t)} / ${formatCredits(limit, t)}` },
      h('span', { className: `agione-quota-fill${tone}`, style: { width: `${share.toFixed(1)}%` } })),
    h('span', { className: 'agione-quota-meta' }, h('span', null, `${t('creditsUsed')} ${formatCredits(used, t)}`),
      h('span', null, `${Math.round(share * 10) / 10}%`)));
}

const creditActions = { refresh: 'personalCredits', save: 'saveCreditsCredential', remove: 'removeCreditsCredential' };
const creditProgress = { refresh: 'creditsLoading', save: 'creditsVerifying', remove: 'creditsRemoving' };
function Credits({ t, account, site, sessionView = false }) {
  const id = React.useId();
  const busy = React.useRef(false);
  const epoch = React.useRef(0);
  const refreshButton = React.useRef(null);
  const configureButton = React.useRef(null);
  const focusAfter = React.useRef(false);
  const [credential, setCredential] = React.useState({ status: 'checking' });
  const [result, setResult] = React.useState({ status: 'idle' });
  const [operation, setOperation] = React.useState('');
  const [editing, setEditing] = React.useState(false);
  const [confirming, setConfirming] = React.useState(false);
  const [ak, setAk] = React.useState('');
  const [sk, setSk] = React.useState('');
  React.useEffect(() => {
    const version = ++epoch.current;
    callCredits(account, 'creditsCredential', site.origin).then(data => { if (epoch.current === version) setCredential(data); });
    return () => { epoch.current++; busy.current = false; };
  }, [account, site.origin]);
  React.useEffect(() => {
    if (editing || confirming || !focusAfter.current) return;
    focusAfter.current = false;
    (result.status === 'removed' ? configureButton.current : result.status === 'verified' ? refreshButton.current : configureButton.current)?.focus();
  }, [editing, confirming, result.status]);
  function cancel() {
    focusAfter.current = true;
    setAk(''); setSk(''); setEditing(false); setConfirming(false);
    if (result.action === 'save' && result.status !== 'verified') setResult({ status: 'idle' });
  }
  async function run(action, ...args) {
    if (busy.current) return;
    busy.current = true;
    const version = ++epoch.current;
    setOperation(action);
    setResult({ status: 'idle' });
    try {
      const data = await callCredits(account, creditActions[action], ...args, site.origin);
      if (version !== epoch.current) return;
      if (data.status === 'forbidden') setCredential({ status: 'forbidden' });
      if (action === 'save' && data.status === 'verified') {
        focusAfter.current = true;
        setCredential({ status: 'configured', writable: true });
        setAk(''); setSk(''); setEditing(false);
      } else if (data.status === 'unconfigured') {
        setCredential(current => ({ status: 'unconfigured', writable: current.writable }));
        if (action === 'remove') { focusAfter.current = true; setConfirming(false); }
      } else if (action === 'refresh' && data.status === 'verified') {
        setCredential(current => ({ status: 'configured', writable: current.writable }));
      }
      setResult({ ...data, action, status: action === 'remove' && data.status === 'unconfigured' ? 'removed' : data.status });
    } finally {
      if (version === epoch.current) { busy.current = false; setOperation(''); }
    }
  }
  const configured = credential.status === 'configured';
  const canUse = credential.status !== 'forbidden';
  const needsSetup = credential.status === 'unconfigured';
  const showRefresh = canUse && !needsSetup && (!sessionView || credential.status !== 'checking');
  const canEdit = !sessionView && canUse && credential.writable !== false && credential.status !== 'checking';
  const verified = result.status === 'verified';
  const error = !operation && !['idle', 'verified', 'removed'].includes(result.status);
  const invalid = error && result.action === 'save' && ['invalid-key', 'invalid-auth'].includes(result.status);
  const meta = credential.status === 'checking' ? 'creditsChecking' : configured ? 'creditsConfigured'
    : ['forbidden', 'unconfigured'].includes(credential.status) ? `credits-${credential.status}` : 'creditsUnknown';
  const feedback = operation ? creditProgress[operation]
    : verified ? (result.action === 'save' ? 'creditsSaved' : 'creditsUpdated')
    : result.status === 'removed' ? 'creditsRemoved'
    : error ? `credits-${result.status}`
    : credential.status === 'checking' ? 'creditsChecking'
    : credential.status === 'forbidden' ? 'credits-forbidden'
    : needsSetup ? (sessionView ? 'creditsSessionSetup' : 'creditsEmptyGuide')
    : 'creditsIdle';
  const tone = verified || result.status === 'removed' ? 'agione-chip-ok'
    : error || credential.status === 'forbidden' ? 'agione-chip-error'
    : needsSetup || credential.writable === false ? 'agione-chip-warn' : 'agione-chip-idle';
  const chip = operation ? creditProgress[operation]
    : verified ? (result.action === 'save' ? 'creditsCreditsSaved' : 'creditsUpdatedShort')
    : credential.status === 'checking' ? 'creditsCheckingShort'
    : configured ? 'creditsConfiguredShort' : needsSetup ? 'creditsChipUnconfigured' : 'creditsChipUnknown';
  return h('section', { className: 'agione-credits agione-card', 'aria-labelledby': `${id}-title` },
    h('div', { className: 'agione-card-head' },
      h(sessionView ? 'h4' : 'h3', { id: `${id}-title`, className: 'agione-card-title' }, t(sessionView ? 'creditsTitle' : 'credits')),
      h('div', { className: 'agione-inline' },
        h('span', { className: `agione-chip ${tone}` }, t(chip)),
        showRefresh && h('button', { type: 'button', className: 'agione-refresh-credits', ref: refreshButton,
          disabled: Boolean(operation) || editing || confirming || ['checking', 'unconfigured'].includes(credential.status), onClick: () => run('refresh') }, t('creditsRefresh')))),
    h('div', { className: 'agione-card-body' },
      h('p', null, h('small', null, t(sessionView ? 'creditsSessionSource' : 'creditsSource'))),
      !sessionView && h('div', { className: 'agione-credential agione-toolbar' },
        h('div', { className: 'agione-inline' }, h('strong', null, t(meta)), configured && h('span', { className: 'agione-key-mask', 'aria-hidden': true }, '••••••••')),
        canEdit && !editing && !confirming && h('div', { className: 'actions' },
          h('button', { type: 'button', className: 'agione-configure-credits', ref: configureButton, disabled: Boolean(operation), onClick: () => setEditing(true) }, t(configured ? 'creditsReplace' : 'creditsConfigure')),
          configured && h('button', { type: 'button', className: 'agione-remove-credits', disabled: Boolean(operation), onClick: () => setConfirming(true) }, t('creditsRemove')))),
      !sessionView && canUse && credential.writable === false && h('p', null, h('small', null, t('credits-read-only'))),
      canEdit && editing && h('form', { className: 'agione-credits-form', onSubmit: event => {
        event.preventDefault(); if (ak.trim() && sk.trim()) void run('save', ak.trim(), sk.trim());
      } }, h('small', { id: `${id}-guide` }, t('creditsGuide')),
        ...[['ak', 'creditsAK', ak, setAk], ['sk', 'creditsSK', sk, setSk]].map(([name, label, value, set]) => h('label', { key: name },
          t(label), h('input', { type: 'password', name, autoComplete: 'new-password', spellCheck: false, maxLength: 128,
            autoFocus: name === 'ak', 'aria-describedby': `${id}-guide ${id}-feedback`, 'aria-invalid': invalid || undefined,
            value, disabled: Boolean(operation), onChange: event => set(event.target.value) }))),
        h('div', { className: 'actions' }, h('button', { type: 'submit', disabled: Boolean(operation) || !ak.trim() || !sk.trim() }, t('creditsSave')),
          h('button', { type: 'button', disabled: Boolean(operation), onClick: cancel }, t('cancelKey')))),
      canEdit && confirming && h('div', null, h('p', null, t('creditsRemoveAsk')), h('div', { className: 'actions' },
        h('button', { type: 'button', className: 'agione-confirm-remove-credits', disabled: Boolean(operation), onClick: () => run('remove') }, t('creditsConfirm')),
        h('button', { type: 'button', disabled: Boolean(operation), onClick: cancel }, t('cancelKey')))),
      h('p', { id: `${id}-feedback`, className: 'agione-feedback', role: error ? 'alert' : 'status', 'aria-atomic': true }, t(feedback),
        error && result.action === 'save' && ' ',
        error && result.action === 'save' && t(result.status === 'runtime' ? 'creditsSaveUnknown' : configured ? 'creditsOldPair' : 'creditsNotSaved')),
      error && result.action === 'save' && configured && h('p', null, h('small', null, t('creditsSavedButUnverified'))),
      h('div', { 'aria-busy': Boolean(operation) }, verified && h('dl', null,
        row('remaining', t('creditsRemaining'), h('strong', null, formatCredits(result.remaining, t))),
        row('used', t('creditsUsed'), formatCredits(result.used, t)), row('limit', t('creditsLimit'), formatCredits(result.limit, t)),
        result.period && row('period', t('creditsPeriod'), result.period),
        row('checked', t('creditsChecked'), h('time', { dateTime: result.checkedAt }, new Date(result.checkedAt).toLocaleString()))),
        verified && h(QuotaBar, { t, used: result.used, limit: result.limit })),
      !sessionView && h('div', { className: 'agione-inline' }, txtLink(site.origin + '/docs/zh-CN/api/system-api/', 'creditsDocs', t)),
      !sessionView && h(CreditsLinks, { t, origin: site.origin })));
}
function StatCard({ label, value, hero, note }) {
  const text = String(value);
  // Long totals must never clip: step the type size down instead of truncating the number.
  const size = text.length > 15 ? 'xs' : text.length > 12 ? 'md' : text.length > 10 ? 'sm' : '';
  return h('div', { className: `agione-stat${hero ? ' agione-stat-hero' : ''}` },
    h('dt', null, label),
    h('dd', { className: `agione-stat-value${size ? ` agione-stat-value-${size}` : ''}`, title: text }, text),
    note ? h('span', { className: 'agione-stat-note' }, note) : null);
}

/** Percentage of a whole, rounded for display only; callers keep exact integer totals. */
function percent(part, whole) {
  if (!(whole > 0) || !(part > 0)) return 0;
  return Math.min(100, Math.round((part / whole) * 1000) / 10);
}
/** Percent value for a ratio that may legitimately be unknown (no input tokens yet). */
const shareOrDash = (part, whole) => (whole > 0 ? `${percent(part, whole)}%` : '—');

/**
 * Multi-segment donut. Segments are drawn in order from 12 o'clock; zero-value
 * segments are dropped so a single-segment composition is not overdrawn.
 *
 * Geometry matters: r 19 + stroke 10 / 2 = 24 must stay inside the 52-unit viewBox
 * (half width 26). The previous 48-unit box clipped the ring into a rounded square.
 */
function SegmentDonut({ t, label, segments, ariaLabel, className, centerValue, centerCaption }) {
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const sum = segments.reduce((acc, segment) => acc + Math.max(0, segment.value), 0);
  let offset = 0;
  const arcs = [];
  for (const segment of segments) {
    if (!(segment.value > 0)) continue;
    const fraction = sum > 0 ? segment.value / sum : 0;
    arcs.push(h('circle', { key: segment.kind, className: `agione-donut-${segment.kind}`, cx: 26, cy: 26, r: radius,
      strokeDasharray: `${fraction * circumference} ${circumference}`,
      strokeDashoffset: -offset * circumference, transform: 'rotate(-90 26 26)' }));
    offset += fraction;
  }
  return h('figure', { className: `agione-chart ${className}` },
    h('figcaption', null, label),
    h('div', { className: 'agione-donut-row' },
      h('svg', { className: 'agione-donut', viewBox: '0 0 52 52', role: 'img', 'aria-label': ariaLabel },
        h('circle', { className: 'agione-donut-track', cx: 26, cy: 26, r: radius }),
        ...arcs,
        centerValue ? h('text', { className: 'agione-donut-center-num', x: 26, y: 26, textAnchor: 'middle', dominantBaseline: 'central' }, centerValue) : null,
        centerCaption ? h('text', { className: 'agione-donut-center-cap', x: 26, y: 33, textAnchor: 'middle', dominantBaseline: 'central' }, centerCaption) : null),
      h('ul', { className: 'agione-legend' },
        ...segments.map(segment => h('li', { key: segment.kind },
          h('span', { className: `agione-legend-swatch agione-legend-swatch-${segment.kind}` }),
          h('span', null, t(segment.labelKey)),
          h('span', { className: 'agione-legend-value' },
            `${number(segment.value)} · ${shareOrDash(segment.value, sum)}`))))));
}

function TokenDonut({ t, input, output, total }) {
  const inputShare = percent(input, total);
  return h(SegmentDonut, { t, label: t('composition'), className: 'agione-composition',
    ariaLabel: `${t('compositionLabel')}: ${t('legendInput')} ${inputShare}%, ${t('legendOutput')} ${percent(output, total)}%`,
    centerValue: `${inputShare}%`, centerCaption: t('legendInput'),
    segments: [{ kind: 'input', labelKey: 'legendInput', value: input },
      { kind: 'output', labelKey: 'legendOutput', value: output }] });
}

/** Cache reads and writes are part of input; splitting them shows what AGIOne actually re-billed. */
function InputDonut({ t, input, cacheRead, cacheWrite }) {
  if (!(input > 0) || !(cacheRead + cacheWrite > 0)) return null;
  const fresh = Math.max(0, input - cacheRead - cacheWrite);
  const cacheShare = percent(cacheRead, input);
  return h(SegmentDonut, { t, label: t('inputComposition'), className: 'agione-input-composition',
    ariaLabel: `${t('inputComposition')}: ${t('legendCacheRead')} ${cacheShare}%`,
    centerValue: `${cacheShare}%`, centerCaption: t('legendCacheRead'),
    segments: [{ kind: 'fresh', labelKey: 'legendFresh', value: fresh },
      { kind: 'cache-read', labelKey: 'legendCacheRead', value: cacheRead },
      { kind: 'cache-write', labelKey: 'legendCacheWrite', value: cacheWrite }] });
}

/** Occupancy of the reported context window; the window comes from the route, not an estimate. */
function ContextMeter({ t, latestInput, contextWindow, contextModel }) {
  if (!(contextWindow > 0) || !(latestInput > 0)) {
    return h('figure', { className: 'agione-chart agione-context' },
      h('figcaption', null, t('contextUsage')), h('p', null, h('small', null, t('contextUnknown'))));
  }
  const share = percent(latestInput, contextWindow);
  const tone = share >= 90 ? ' agione-quota-fill-error' : share >= 70 ? ' agione-quota-fill-warn' : '';
  return h('figure', { className: 'agione-chart agione-context' },
    h('figcaption', null, t('contextUsage')),
    h('div', { className: 'agione-quota' },
      h('span', { className: 'agione-quota-track', role: 'progressbar', 'aria-label': t('contextUsage'),
        'aria-valuenow': share, 'aria-valuemin': 0, 'aria-valuemax': 100,
        'aria-valuetext': `${number(latestInput)} / ${number(contextWindow)} tokens, ${share}%` },
        h('span', { className: `agione-quota-fill${tone}`, style: { width: `${share.toFixed(1)}%` } })),
      h('span', { className: 'agione-quota-meta' },
        h('span', null, `${t('contextNow')} ${number(latestInput)} / ${number(contextWindow)}`),
        h('strong', null, `${share}%`))),
    contextModel ? h('p', { className: 'agione-route' }, `${t('contextModel')}: ${contextModel}`) : null);
}

function ModelBars({ t, models, total }) {
  const known = models.filter(model => model.known > 0 && model.total > 0).sort((a, b) => b.total - a.total);
  return h('figure', { className: 'agione-chart agione-model-share' },
    h('figcaption', null, t('modelShare')),
    !known.length ? h('p', null, h('small', null, t('chartEmpty'))) : h('div', { className: 'agione-bars' },
      ...known.slice(0, 6).map(model => {
        const share = percent(model.total, total);
        const inputPart = percent(model.input, total);
        const outputPart = Math.max(0, Math.round((share - inputPart) * 10) / 10);
        return h('div', { className: 'agione-bar', key: model.model },
          h('span', { className: 'agione-bar-label', title: model.model }, model.model),
          h('span', { className: 'agione-bar-value' }, `${share}%`),
          h('span', { className: 'agione-bar-track', role: 'img',
            'aria-label': `${model.model}: ${t('legendInput')} ${inputPart}%, ${t('legendOutput')} ${outputPart}%` },
            h('span', { className: 'agione-bar-fill agione-bar-fill-input', style: { width: `${inputPart}%` } }),
            h('span', { className: 'agione-bar-fill agione-bar-fill-output', style: { width: `${outputPart}%` } })));
      })));
}

const emptyModelChoice = Object.freeze({ current: null, pending: null });
const choiceSnapshot = () => emptyModelChoice;
const noSubscription = () => () => {};
const choiceKey = choice => choice ? JSON.stringify([choice.provider, choice.model]) : null;
const currentChoice = state => state?.pending ? null : choiceKey(state?.current);
const quotaTime = value => value ? h('time', { dateTime: value }, new Date(value).toLocaleString()) : '—';

function KeyQuotaResult({ t, result }) {
  const { selection, usage } = result;
  const { quota, tenantBalance } = usage;
  const row = (name, value) => h(React.Fragment, null, h('dt', null, t(name)), h('dd', null, value));
  return h(React.Fragment, null,
    h('dl', { className: 'agione-key-figures' },
      row('keyUsageModel', h('code', null, `${selection.provider} · ${selection.model}`)),
      row('keyUsageRemaining', h('strong', { className: 'agione-key-remaining' }, formatCredits(quota.effectiveRemaining, t))),
      row('keyUsageLimiting', quota.limitingLayers.length ? quota.limitingLayers.map(layer => t(`keyLayer_${layer}`)).join(' · ') : t('keyUsageNoLimit')),
      row('creditsChecked', quotaTime(usage.asOf))),
    h('p', { className: 'agione-key-badges' }, t(`keyUsageType_${usage.keyType}`), ' · ', t(`keyState_${quota.status}`)),
    h('div', { className: 'agione-key-layers' }, ...quota.layers.map(layer => h('section', {
      key: layer.type, className: 'agione-key-layer', 'data-layer': layer.type,
    }, h('strong', null, t(`keyLayer_${layer.type}`), ' · ', t(`keyState_${layer.status}`)),
    h('dl', { className: 'agione-key-figures' }, row('creditsUsed', formatCredits(layer.used, t)),
      row('creditsLimit', formatCredits(layer.configuredLimit, t)), row('keyUsageReset', quotaTime(layer.nextResetAt)))))),
    tenantBalance?.fetchStatus === 'OK' && h('dl', { className: 'agione-key-figures agione-key-balance' },
      row('keyUsageBalance', h('strong', null, `${formatCredits(tenantBalance.balance, t, tenantBalance.currency)} · ${t(`keyAlert_${tenantBalance.alertLevel}`)}`))),
    tenantBalance?.fetchStatus === 'FAILED' && h('p', { className: 'agione-key-balance' }, t('keyUsageBalanceFailed')));
}

function CurrentKeyUsage({ t, sessionId, dependencies, compact = false }) {
  const id = React.useId();
  const store = dependencies.directory(sessionId);
  const status = React.useSyncExternalStore(store?.subscribe ?? noSubscription, store?.getSnapshot ?? choiceSnapshot);
  const binding = currentChoice(status);
  const generation = React.useRef(0);
  const flight = React.useRef(null);
  const [snapshot, setSnapshot] = React.useState(null);
  React.useEffect(() => {
    function invalidate() {
      generation.current++;
      flight.current?.abort();
      flight.current = null;
      setSnapshot(null);
    }
    let previous = currentChoice(store?.getSnapshot());
    const unwatchModel = store?.subscribe(() => {
      const next = currentChoice(store.getSnapshot());
      if (next !== previous) { previous = next; invalidate(); }
    });
    const unwatch = dependencies.watch(invalidate);
    return () => {
      unwatch?.(); unwatchModel?.();
      generation.current++;
      flight.current?.abort();
      flight.current = null;
    };
  }, [sessionId, store, dependencies]);
  async function refresh() {
    const from = currentChoice(store?.getSnapshot());
    if (!from || flight.current) return;
    const abort = new AbortController();
    flight.current = abort;
    const version = ++generation.current;
    setSnapshot({ binding: from, status: 'loading' });
    try {
      const result = await callCredits(dependencies.account, 'currentKeyUsage', sessionId, abort.signal);
      if (version !== generation.current || abort.signal.aborted || currentChoice(store?.getSnapshot()) !== from) return;
      const checked = result.usage?.status === 'verified' && choiceKey(result.selection) !== from
        ? { status: 'stale' } : result.usage ?? { status: 'error' };
      setSnapshot({ binding: from, status: checked.status, result });
    } finally { if (flight.current === abort) flight.current = null; }
  }
  const active = snapshot?.binding === binding ? snapshot : null;
  const feedback = !binding ? 'keyUsage-no-current-model' : !active ? 'keyUsageIdle'
    : active.status === 'loading' ? 'keyUsageLoading' : active.status === 'verified' ? 'keyUsageVerified' : `keyUsage-${active.status}`;
  const content = h('div', { className: 'agione-card-body' },
    h('p', null, h('small', null, t('keyUsageHint'))),
    h('div', { className: 'agione-inline' }, h('button', { type: 'button', className: 'agione-key-refresh', disabled: !binding || active?.status === 'loading', onClick: refresh }, t('keyUsageRefresh')),
      h('span', { role: 'status', className: 'agione-key-status' }, t(feedback))),
    active?.status === 'verified' && h(KeyQuotaResult, { t, result: active.result }));
  return compact ? h('details', { className: 'agione-dsh agione-key-hero agione-key-usage' }, h('style', null, css), h('summary', null, t('keyUsageTitle')), content)
    : h('section', { className: 'agione-card agione-key-usage', 'aria-labelledby': `${id}-title` },
      h('div', { className: 'agione-card-head' }, h('h3', { id: `${id}-title`, className: 'agione-card-title' }, t('keyUsageTitle'))), content);
}

function UsageView({ t, useProjection, sessionId, dependencies }) {
  const usage = useProjection(projection);
  const average = usage && usage.known > 0 ? Math.round(usage.total / usage.known) : 0;
  const cacheRate = usage && usage.input > 0 ? `${percent(usage.cacheRead, usage.input)}%` : '—';
  // Cache hit rate leads: it shows reuse of the recorded prompt.
  // Three headline volumes follow; everything derived stays on the pill row so no card orphans.
  const cards = usage?.responses > 0 ? [
    { key: 'cache', label: 'statCacheRate', hero: true, value: cacheRate,
      note: usage.cacheRead > 0 ? `${t('noteCacheReadPrefix')}${number(usage.cacheRead)}` : t('cacheRateUnavailable') },
    { key: 'total', label: 'statTotal', value: number(usage.total) },
    { key: 'input', label: 'statInput', value: number(usage.input), note: `${t('noteOfTotalPrefix')}${percent(usage.input, usage.total)}%` },
    { key: 'output', label: 'statOutput', value: number(usage.output), note: `${t('noteOfTotalPrefix')}${percent(usage.output, usage.total)}%` },
  ] : [];
  const maxTotal = usage?.maxTotal > 0 ? number(usage.maxTotal) : '—';
  // Built lazily: with an unreadable projection there is no usage object to deriive from,
  // and the Credits panel still has to render on its own.
  const buildBody = () => {
    const notes = h('details', { className: 'agione-notes' },
      h('summary', null, t('notesTitle')),
      h('div', { className: 'agione-notes-body' },
        h('p', null, t('statNote')),
        h('p', null, usage.cacheRead > 0 ? t('cacheNote') : t('cacheRateUnavailable')),
        usage.unknown ? h('p', null, `${t('unknown')}: ${number(usage.unknown)}`) : null,
        h('p', null, t('scope'))));
    const table = h('div', { className: 'agione-table-wrap' }, h('table', { className: 'agione-model-table' },
      h('caption', { className: 'agione-visually-empty' }, t('models')),
      h('thead', null, h('tr', null,
        h('th', { scope: 'col' }, t('models')), h('th', { scope: 'col' }, t('total')),
        h('th', { scope: 'col' }, `${t('input')} · ${t('output')}`),
        h('th', { scope: 'col' }, `${t('avgPerResponse')} · ${t('maxResponse')}`),
        h('th', { scope: 'col' }, t('share')))),
      h('tbody', null, usage.models.map(model => h('tr', { key: model.model },
        h('td', { className: 'agione-model-name' }, h('code', null, model.model)),
        h('td', null, model.known > 0 ? number(model.total) : '—'),
        h('td', { className: 'agione-pair' }, model.known > 0
          ? h(React.Fragment, null, h('b', null, number(model.input)), ` / ${number(model.output)}`) : '—'),
        h('td', { className: 'agione-pair' }, model.known > 0
          ? h(React.Fragment, null, h('b', null, number(Math.round(model.total / model.known))), ` / ${number(model.maxTotal)}`) : '—'),
        h('td', null, model.known > 0 && model.total > 0
          ? h('span', { className: 'agione-share' }, `${percent(model.total, usage.total)}%`,
            h('span', { className: 'agione-share-bar', 'aria-hidden': true },
              h('i', { style: { width: `${percent(model.total, usage.total)}%` } })))
          : '—'))))));
    return h(React.Fragment, null,
      h('dl', { className: 'agione-stats', 'aria-label': t('sessionTokens') },
        ...cards.map(card => h(StatCard, { key: card.key, label: t(card.label), value: card.value, hero: card.hero, note: card.note }))),
      h('dl', { className: 'agione-substats' },
        h('div', null, h('dt', null, t('statResponses')), h('dd', { className: 'agione-responses' }, number(usage.responses))),
        h('div', null, h('dt', null, t('statAvg')), h('dd', { className: 'agione-average' }, usage.known > 0 ? number(average) : '—')),
        h('div', null, h('dt', null, t('statMax')), h('dd', { className: 'agione-max' }, maxTotal)),
        usage.interrupted ? h('div', null, h('dt', null, t('statInterrupted')), h('dd', { className: 'agione-interrupted' }, number(usage.interrupted))) : null,
        usage.unknown ? h('div', null, h('dt', null, t('unknown')), h('dd', { className: 'agione-unknown' }, number(usage.unknown))) : null),
      h('div', { className: 'agione-charts' },
        h(TokenDonut, { t, input: usage.input, output: usage.output, total: usage.total }),
        h(InputDonut, { t, input: usage.input, cacheRead: usage.cacheRead, cacheWrite: usage.cacheWrite }),
        h(ContextMeter, { t, latestInput: usage.latestInput, contextWindow: usage.contextWindow, contextModel: usage.contextModel }),
        h(ModelBars, { t, models: usage.models, total: usage.total })),
      table,
      notes);
  };
  const state = !usage
    ? h('div', { className: 'agione-empty', role: 'status' }, h('strong', null, t('unavailable')))
    : !usage.responses
      ? h('div', { className: 'agione-empty' }, h('strong', null, t('viewEmptyTitle')), h('p', null, t('viewEmptyBody')))
      : buildBody();
  return h('section', { className: 'agione-dsh agione-view', 'aria-labelledby': 'agione-view-title' },
    h('style', null, css),
    h('header', { className: 'agione-view-head' },
      h('div', null,
        h('h2', { id: 'agione-view-title', className: 'agione-view-title' }, t('viewTitle')),
        h('p', { className: 'agione-view-sub' }, t('viewSubtitle')))),
    state,
    h(CurrentKeyUsage, { key: sessionId, t, sessionId, dependencies }),
    h(SessionAdvanced, { t, dependencies }));
}

function useSite(dependencies, enabled = true) {
  const [data, setData] = React.useState(null);
  React.useEffect(() => {
    let epoch = 0;
    function reload() {
      const version = ++epoch;
      void callCredits(dependencies.account, 'siteConfig').then(result => {
        if (version === epoch) setData(result);
      });
    }
    if (!enabled) return;
    const stop = dependencies.watchSite(reload);
    reload();
    return () => { epoch++; stop(); };
  }, [dependencies, enabled]);
  return data;
}
function Disclosure({ t, label, className = '', open, onOpen, children }) {
  return h('details', { className: 'agione-notes agione-advanced ' + className, onToggle: event => onOpen(event.currentTarget.open) },
    h('summary', null, t(label)), open && h('div', { className: 'agione-notes-body' }, children));
}
function SessionAdvanced({ t, dependencies }) {
  const [open, setOpen] = React.useState(false);
  const data = useSite(dependencies, open);
  return h(Disclosure, { t, label: 'advancedSession', className: 'agione-session-advanced', open, onOpen: setOpen },
    data?.status === 'ready' ? h(Credits, { key: data.site.origin, t, account: dependencies.account, site: data.site, sessionView: true }) :
      h('p', { role: 'status' }, t(data ? 'siteError' : 'siteChecking'), data && ' ', data &&
        h('button', { type: 'button', onClick: dependencies.notifySite }, t('siteRetry'))));
}
function Setup({ t, dependencies }) {
  const data = useSite(dependencies);
  const [siteMessage, setSiteMessage] = React.useState('');
  const site = data?.status === 'ready' ? data.site : null;
  return h('section', { className: 'agione-dsh agione-dsh-guide agione-page' }, h('style', null, css),
    h('header', { className: 'agione-page-head' },
      h('h2', { className: 'agione-page-title' }, t('title')),
      h('p', { className: 'agione-page-sub' }, t('pageIntro')), h('p', { className: 'agione-page-sub' }, t('keyUsageSetup'))),
    site ? h(ModelSetup, { key: site.origin, t, dependencies, site, siteMessage, setSiteMessage }) :
      h('p', { role: 'status' }, t(data ? 'siteError' : 'siteChecking'), data && ' ', data &&
        h('button', { type: 'button', onClick: dependencies.notifySite }, t('siteRetry'))));
}
function SiteEditor({ t, dependencies, site, busy, siteMessage, setSiteMessage, onSaveBusy }) {
  const id = React.useId();
  const lock = React.useRef(false);
  const [draft, setDraft] = React.useState(site.origin);
  async function save(event) {
    event.preventDefault();
    if (lock.current || busy || !draft.trim() || draft.trim() === site.origin) return;
    lock.current = true;
    onSaveBusy(true); setSiteMessage('');
    try {
      const result = await callCredits(dependencies.account, 'saveSiteConfig', draft.trim());
      if (result.status === 'ready') {
        setDraft(result.site.origin); setSiteMessage('siteSaved'); dependencies.notifySite();
      } else setSiteMessage(({ 'invalid-site': 'siteInvalid', busy: 'siteBusy', stale: 'siteStale' })[result.status] || 'siteError');
    } finally { lock.current = false; onSaveBusy(false); }
  }
  return h('form', { className: 'agione-form agione-site-form', onSubmit: save },
    h('label', { htmlFor: id }, t('siteLabel')),
    h('input', { id, name: 'agione-site', placeholder: officialOrigin, autoComplete: 'off', spellCheck: false,
      'aria-describedby': id + '-hint', disabled: busy, value: draft, maxLength: 512, onChange: event => setDraft(event.target.value) }),
    h('small', { id: id + '-hint' }, t('siteHint')),
    h('div', { className: 'actions' },
      h('button', { type: 'submit', disabled: busy || !draft.trim() || draft.trim() === site.origin }, t('siteSave')),
      draft !== officialOrigin && h('button', { type: 'button', disabled: busy, onClick: () => setDraft(officialOrigin) }, t('siteReset'))),
    siteMessage && siteMessage !== 'siteSaved' && h('p', { role: 'alert' }, t(siteMessage)));
}
function ModelSetup({ t, dependencies, site, siteMessage, setSiteMessage }) {
  const id = React.useId();
  const [key, setKey] = React.useState('');
  const [editing, setEditing] = React.useState(false);
  const [credential, setCredential] = React.useState('credentialChecking');
  const [snapshot, setSnapshot] = React.useState(() => emptySnapshot('idle'));
  const [checkedAt, setCheckedAt] = React.useState('');
  const [selected, setSelected] = React.useState([]);
  const [operation, setOperation] = React.useState('');
  const [message, setMessage] = React.useState(null);
  const [useSystem, setUseSystem] = React.useState(false);
  const [advancedOpen, setAdvancedOpen] = React.useState(false);
  const [savingSite, setSavingSite] = React.useState(false);
  const lock = React.useRef(false);
  const epoch = React.useRef(0);
  React.useEffect(() => {
    const version = ++epoch.current;
    describeCredential(dependencies.credentials(), site.modelKeyRef).then(value => { if (epoch.current === version) setCredential(value); });
    return () => { epoch.current++; lock.current = false; };
  }, [dependencies, site.modelKeyRef]);
  function begin(kind) {
    if (lock.current || savingSite) return;
    lock.current = true;
    setOperation(kind); setMessage(null);
    return ++epoch.current;
  }
  function finish(version) {
    if (version !== epoch.current) return;
    lock.current = false; setOperation('');
  }
  async function runProbe(typed) {
    const version = begin(typed ? 'save' : 'refresh');
    if (version === undefined) return;
    try {
      if (typed) {
        let saved;
        try { saved = await dependencies.credentials()?.set(site.modelKeyRef, typed); } catch { /* handled as a failed save */ }
        if (version !== epoch.current) return;
        if (!saved?.ok) { setMessage({ status: 'saveFailed' }); return; }
        setCredential('configured'); setKey(''); setEditing(false);
      }
      if (typed) { setSelected([]); setUseSystem(false); setCheckedAt(''); setSnapshot(emptySnapshot('idle')); }
      // Refresh is read-only even if a replacement key is being edited. Try the
      // account endpoint independently of describe so a metadata error cannot lock it out.
      const [info, data] = await Promise.all([
        typed ? 'configured' : describeCredential(dependencies.credentials(), site.modelKeyRef),
        accountSnapshot(dependencies.account(), site.origin),
      ]);
      if (version !== epoch.current) return;
      const directory = data.directory.status;
      setCredential(directory === 'unconfigured' ? 'unconfigured' : directory === 'verified' || directory === 'empty' ? 'configured' : info);
      setSnapshot(data);
      // Drop selections whose model is no longer authorized instead of silently importing a subset.
      setSelected(previous => previous.filter(id => data.directory.models.some(model => model.id === id)));
      if (directory === 'verified' || directory === 'empty') setCheckedAt(new Date().toISOString());
    } catch {
      if (version === epoch.current) setSnapshot(emptySnapshot('runtime'));
    } finally { finish(version); }
  }
  function changeSelection(next) {
    setSelected(next);
    setUseSystem(false);
    setMessage(null);
  }
  async function addSelected(signed) {
    const models = snapshot.directory.models.filter(model => selected.includes(model.id));
    if (!models.length) return;
    const version = begin('add');
    if (version === undefined) return;
    try {
      setUseSystem(false);
      const verified = await resolveSelectedProtocols(dependencies.account(), models, signed, site.origin);
      if (version !== epoch.current) return;
      if (verified.status !== 'verified') { setMessage(verified); return; }
      // Reflect the same current metadata used for the import, including fields no longer provided.
      const refreshed = new Map(verified.models.map(model => [model.id, model]));
      setSnapshot(previous => ({ ...previous, directory: { ...previous.directory,
        models: previous.directory.models.map(model => refreshed.get(model.id) ?? model) } }));
      const result = await addModelsToSettings(dependencies.settings(), verified.models, site);
      if (version === epoch.current) setMessage(result);
    } finally { finish(version); }
  }
  const busy = operation !== '' || savingSite;
  const canRetrySigned = message?.failures?.some(item => item.status === 'protocolPublicMissing');
  const probing = operation === 'save' || operation === 'refresh';
  const models = snapshot.directory.models;
  const showForm = editing || credential === 'unconfigured';
  const directoryTone = probing ? 'agione-chip-idle' : snapshot.directory.status === 'verified' ? 'agione-chip-ok'
    : ['unpublished', 'empty', 'idle'].includes(snapshot.directory.status) ? 'agione-chip-idle' : 'agione-chip-error';
  const keyTone = credential === 'configured' ? 'agione-chip-ok' : credential === 'credentialChecking' ? 'agione-chip-idle'
    : credential === 'unconfigured' ? 'agione-chip-warn' : 'agione-chip-error';
  return h(React.Fragment, null,
    h('section', { className: 'agione-model-settings agione-card', 'aria-labelledby': `${id}-model-title` },
      h('div', { className: 'agione-card-head' }, h('h3', { id: `${id}-model-title`, className: 'agione-card-title' }, t('modelSettings')),
        h('span', { className: `agione-chip ${keyTone}`, 'aria-live': 'polite' }, t(credential))),
      h('div', { className: 'agione-card-body' },
        h('p', null, h('small', null, t('guide'))),
        h('p', { className: 'agione-site-current' }, h('small', null, t('siteCurrent'), ': ', h('code', null, site.origin))),
        siteMessage === 'siteSaved' && h('p', { role: 'status' }, t(siteMessage)),
        h('div', { className: 'agione-credential agione-toolbar' },
          h('div', { className: 'agione-inline' }, h('strong', null, t('key')),
            credential === 'configured' && h('span', { className: 'agione-key-mask', 'aria-hidden': true }, '••••••••')),
          h('div', { className: 'actions' },
            !showForm && h('button', { type: 'button', className: 'agione-refresh-models', disabled: busy, onClick: () => runProbe() }, t('refreshModels')),
            !showForm && credential !== 'credentialChecking' && h('button', { type: 'button', className: 'agione-change-key', disabled: busy,
              onClick: () => setEditing(true) }, t(credential === 'configured' ? 'changeKey' : 'enterKey')))),
        showForm && h('form', { className: 'agione-form', onSubmit: event => { event.preventDefault(); if (key.trim()) void runProbe(key.trim()); } },
          h('label', { htmlFor: `${id}-key` }, t('key')),
          h('input', { id: `${id}-key`, type: 'password', autoComplete: 'new-password', spellCheck: false,
            'aria-describedby': `${id}-hint`, value: key, disabled: busy, onChange: event => setKey(event.target.value) }),
          h('small', { id: `${id}-hint` }, t('keyHint')),
          h('div', { className: 'actions' }, h('button', { type: 'submit', disabled: busy || !key.trim() }, t('save')),
            editing && h('button', { type: 'button', disabled: busy, onClick: () => { setKey(''); setEditing(false); } }, t('cancelKey')))),
        h('div', { className: 'agione-inline' },
          h('span', { className: `agione-chip ${directoryTone}` }, t('directory') + ' · ' + t(probing ? 'working' : snapshot.directory.status)),
          h('span', { className: 'agione-chip agione-chip-idle' }, t('identity') + ' · ' + (snapshot.identity.displayName || t(snapshot.identity.status))),
          checkedAt && h('small', null, `${t('modelChecked')}：`, h('time', { dateTime: checkedAt }, new Date(checkedAt).toLocaleString()))),
        h('p', { role: 'status', 'aria-atomic': true, className: 'agione-feedback' },
          operation === 'add' ? t('checkingProtocol') : message ? t(message.status) : ''),
        models.length > 0 && h('fieldset', { className: 'agione-models', disabled: busy }, h('legend', { className: 'agione-inline' }, t('select')),
          h('div', { className: 'actions agione-model-tools' }, models.length <= batchLimit && h('button', { type: 'button', onClick: () => changeSelection(models.map(model => model.id)) }, t('all')),
            h('button', { type: 'button', onClick: () => changeSelection([]) }, t('clear'))),
          h('div', { className: 'agione-model-grid' }, models.map(model => h('label', { className: 'agione-model agione-model-row', key: model.id },
            h('input', { type: 'checkbox', checked: selected.includes(model.id), onChange: event => {
              const checked = event.target.checked;
              changeSelection(checked ? [...new Set([...selected, model.id])] : selected.filter(id => id !== model.id));
            } }), h('span', { className: 'agione-model-copy' }, h('span', { className: 'agione-model-id' }, model.id),
              model.name && model.name !== model.id ? h('span', { className: 'agione-model-meta' }, model.name) : null,
              h(ModelCapacity, { model, t }))))),
          h('div', { className: 'actions agione-model-submit' }, h('button', { type: 'button', disabled: !selected.length || selected.length > batchLimit, onClick: () => addSelected(useSystem) }, `${t('add')} (${selected.length})`),
            h('small', null, t(selected.length > batchLimit ? 'protocolBatch' : 'addHint')))),
        message && message.status !== 'added' && h('div', { role: 'alert', className: 'agione-result' },
          message.route && h('p', null, t(message.status), h('code', null, ' ', message.route)),
          message.route === undefined && h('p', null, t(message.status)),
          (message.failures || message.models)?.length > 0 && h('ul', null,
            ...(message.failures || message.models).map(model => h('li', { key: model.id }, h('code', null, model.id), ' · ',
              model.status ? t(model.status) : `${t(model.protocol === 'responses' ? 'protocolResponses' : 'protocolChat')} · ${model.provider}`))),
          canRetrySigned && h('p', null, t('protocolAdvancedHint')),
          message.migrated && h('p', null, t('migrated')),
          message.capacitiesCorrected > 0 && h('p', null, `${t('capacitiesCorrected')}: ${message.capacitiesCorrected}`),
          message.legacyKept && h('p', null, t('legacyKept')))),
        message?.status === 'added' && h('div', { role: 'status', className: 'agione-result' },
          h('p', null, t('added'), ` ${t('newCount')}: ${message.added} · ${t('existingCount')}: ${message.existing}`,
            message.capacitiesCorrected > 0 ? ` · ${t('capacitiesCorrected')}: ${message.capacitiesCorrected}` : ''),
          (message.models || []).length > 0 && h('ul', null,
            ...message.models.map(model => h('li', { key: model.id }, h('code', null, model.id), ' · ',
              `${t(model.protocol === 'responses' ? 'protocolResponses' : 'protocolChat')} · ${model.provider}`))),
          message.migrated && h('p', null, t('migrated')),
          message.legacyKept && h('p', null, t('legacyKept')))),
    h(Disclosure, { t, label: 'advanced', className: 'agione-setup-advanced', open: advancedOpen,
      onOpen: open => { setAdvancedOpen(open); if (!open) setUseSystem(false); } },
      h(SiteEditor, { t, dependencies, site, busy, siteMessage, setSiteMessage, onSaveBusy: setSavingSite }),
      h(Credits, { t, account: dependencies.account, site }),
      canRetrySigned && h('div', null,
        h('p', { id: `${id}-protocol-retry` }, t('protocolRetryHint')),
        h('button', { type: 'button', className: 'agione-protocol-retry', 'aria-describedby': `${id}-protocol-retry`,
          disabled: busy, onClick: () => addSelected(true) }, t('protocolAllowRetry'))),
      models.length > 0 && h('label', { className: 'agione-protocol-option' },
        h('input', { type: 'checkbox', className: 'agione-protocol-consent', checked: useSystem, disabled: busy,
          onChange: event => setUseSystem(event.target.checked) }), t('consentProtocol'))));
}

export const inject = ['slots', 'locale'];
export function apply(ctx) {
  // Like the official permission plugin, own the optional Remote in a child fiber.
  const siteListeners = new Set();
  const notifySite = () => { for (const listener of siteListeners) listener(); };
  ctx.inject(['remote'], owner => {
    owner.plugin(async transport => {
      try { await transport.remote.$mount(accountRemote); notifySite(); }
      catch { transport.logger.warn('AGIOne account Remote could not be mounted'); }
    });
  });
  const dependencies = {
    credentials: () => ctx.get('remote.credentials'),
    settings: () => ctx.get('remote.settings'),
    account: () => ctx.get('remote.agione'),
    notifySite,
    watchSite: listener => {
      siteListeners.add(listener);
      const stop = ctx.on('connection/reset', listener);
      globalThis.addEventListener?.('focus', listener);
      return () => { siteListeners.delete(listener); globalThis.removeEventListener?.('focus', listener); if (typeof stop === 'function') stop(); };
    },
    directory: sessionId => {
      if (!sessionId) return undefined;
      try { return ctx.get('modelDirectories')?.directoryFor(sessionId).store; }
      catch { return undefined; }
    },
    watch: invalidate => {
      const stops = [ctx.on('connection/reset', invalidate)];
      const remote = ctx.get('remote');
      for (const event of ['llm/adapters-updated', 'llm/models-updated', 'settings/document-updated',
        'credentials/record-updated', 'credentials/reference-updated']) {
        try { stops.push(remote?.$on(event, invalidate)); } catch { /* a passive connection has no event stream */ }
      }
      siteListeners.add(invalidate);
      return () => { siteListeners.delete(invalidate); for (const stop of stops) if (typeof stop === 'function') stop(); };
    },
  };
  ctx.effect(() => ctx.locale.register(ns, { en, zh }));
  const translate = ctx.locale.bind(ns);
  const tabLabel = () => translate('tab');
  const settings = 'plugins.bundle.config';
  const view = 'conversation.view';
  ctx.slots.inject(settings, () => ctx.slots.register({ name: settings, key: pkg, locale: ns }, props => h(Setup, { ...props, dependencies })));
  ctx.slots.inject(view, () => ctx.slots.register({ name: view, id: 'agione', order: 40, locale: ns, label: tabLabel }, props => h(UsageView, { ...props, dependencies })));
  const hero = 'conversation.hero.options';
  ctx.slots.inject(hero, () => ctx.slots.register({ name: hero, id: 'agione-key-quota', locale: ns }, props =>
    h(CurrentKeyUsage, { key: props.sessionId, ...props, dependencies, compact: true })));
}
export const __test = globalThis.__AGIONE_DSH_TEST__ ? { accountSnapshot, addModelsToSettings, canMigrateLegacy, resolveSelectedProtocols, Credits, defaultSite } : undefined;
