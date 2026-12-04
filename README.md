# AGIOne 模型与用量 / AGIOne models and usage

版本 `0.14.0`，适用于 DeepSeek Harness `0.2.2-rc.5`。模型接入、当前模型 Key 的平台额度、个人 Credits 与本地会话词元分开显示。**本地词元不是实扣 Credits 或平台账单。**

## 从一个 Model API Key 开始

1. 在 Harness 的「插件 → 添加插件」选择 `local-agione-dsh-0.14.0.tgz` 并启用。已有版本可同名升级，不需要先卸载；不要重复通过市场加载。
2. 在「插件 → AGIOne 模型与用量」保存 Model API Key 或直接点「刷新模型」。密钥由 Harness 保存，页面不会回显。勾选模型并「添加到原生模型设置」。插件按精确模型发布的首个协议导入（支持 Chat Completions 和 Responses），不猜协议；最多 16 个一批。只在明确导入时写原生设置，并检查设置版本。原先自定义或继承路由不会被批量改写。
3. 在会话选用 AGIOne 模型，打开会话顶部 **AGIOne** 标签页。统计面板随会话可用宽度伸缩。点「刷新 Key 额度」可查询当前模型 Key 在平台的有效余额和限制来源；空白会话选定工作区、模型后也可查，不用发送消息，不用配 System API。切换模型或设置会清除旧读数。

## 高级设置（默认折叠）

- **站点：** 默认 `https://agione.pro`。可填写你信任的 AGIOne HTTPS 站点地址，或完整模型 API 地址（`/hyperone/xapi/api`、`/hyperone/xapi/api/v1` 均接受）。插件统一使用 `/hyperone/xapi/api/v1`；保存只记住站点，不发网络请求、不搬运密钥、不改已有路由。不同站点使用独立的 Model API Key、System API 凭据与导入路由；切回原站仍能使用原配置。配置新站点时只填该站点自己的密钥，不要把密钥发到聊天里。需要受信任的 TLS 证书；不支持明文 HTTP 或任意 API 前缀。
- **个人 Credits：** 有独立成员额度查询需求时，展开高级设置，提交本站点的 System API AK/SK。先验证后保存，失败不替换旧凭据。之后可在配置页或会话高级区手动刷新。普通模型目录和 Key 额度不依赖这组凭据；无需网页登录。可从 Harness 移除该组凭据，移除不等于在平台撤销。
- **非公开模型：** 如果公开目录没有该模型的精确协议，展开高级设置，勾选本次签名查询或点「授权签名查询并重试」。只授权本次操作。仍以当前站点的 Model Key 确定模型授权；首协议不支持时不换第二个协议。

## 查询与统计边界

- 模型目录使用 `/hyperone/xapi/api/v1/models`；身份接口只展示脱敏名称，不返回 ID、权限表或原始响应。容量只在官方站点对两个已核实的精确模型及完整字段组合（`e3cad`、`b7fc1`）换算发布值 K × 1,000；不推断其他模型或站点的单位。
- Key 额度从当前会话的生效路由取明确配置的 Model API Key，`GET /hyperone/xapi/api/v1/key/usage`。官方旧 `/api` 路由仍可查询；自定义站点要求当前配置匹配且使用本站点独立的模型 Key 引用。插件不转发路由自定义头、Cookie，不跟随重定向，不自动刷新。目标部署须提供该端点；租户余额只有平台返回时才另列。
- 个人 Credits 使用本站点本人额度接口和 [AGIOne 签名规范](https://agione.pro/docs/zh-CN/api/system-api/authentication.html)。官方站点原有凭据引用继续有效；其他站点按来源分开保存，不放进普通设置、日志或响应。新站点须实际支持对应接口。
- 会话用量统计官方 AGIOne 路由及插件为自定义站点导入的独立路由，排除继承历史与未提交的响应。从记录读取词元、缓存、上下文窗口和模型分布；缺失或不一致的用量标为未知。卸载不会自动删除模型、凭据或会话。

## 构建与参考

`npm ci --ignore-scripts` 后执行 `npm run build:client`。归档包含预构建客户端，安装时无需运行构建脚本。插件使用 Harness 原生凭据服务、宿主存储、版本化设置、会话投影与官方插槽。Harness 本地默认凭据存储受操作系统账户权限保护，不是加密保险库。

[插件打包与发布](https://deepseek-harness.github.io/deepseek-harness/develop/basic/publish.md) · [客户端模块机制](https://deepseek-harness.github.io/deepseek-harness/reference/subsystems/client-modules.md)
