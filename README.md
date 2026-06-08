# 情侣蜜语 💕

面向情侣用户的微信小程序，用于记录恋爱点滴、管理纪念日、共享日记与愿望清单。

## 项目结构

```
恋爱小程序/
├── app.js / app.json / app.wxss   # 小程序入口与全局配置
├── pages/                          # 页面
│   ├── index/                      # 首页（在一起天数、今日任务）
│   ├── anniversary/                # 纪念日
│   ├── diary/                      # 情侣日记
│   ├── wish/                       # 愿望清单
│   ├── mood/                       # 情绪便签（从首页进入）
│   └── profile/                    # 我的（绑定/解绑）
├── components/diary-card/            # 日记卡片组件
├── utils/                          # 工具函数
├── cloudfunctions/                 # 云函数
│   ├── login/                      # 登录与用户初始化
│   ├── bindPartner/                # 创建/加入绑定
│   └── unbindPartner/              # 解绑与数据清理
└── images/                         # 图片资源
```

## 一、在微信开发者工具中创建项目

### 1. 注册小程序（如已有 AppID 可跳过）

1. 打开 [微信公众平台](https://mp.weixin.qq.com/) 注册小程序
2. 在「开发 → 开发管理 → 开发设置」中获取 **AppID**

### 2. 创建项目

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开开发者工具 → **+** 新建项目
3. 填写：
   - **项目名称**：情侣蜜语
   - **目录**：选择本项目的文件夹（`恋爱小程序`）
   - **AppID**：填入你的小程序 AppID（测试可选用测试号）
   - **后端服务**：选择 **微信云开发**
4. 点击「创建」

### 3. 开通云开发

1. 在开发者工具顶部点击 **云开发** 按钮
2. 首次使用需开通，按提示创建环境（建议选「按量付费」免费额度即可）
3. 创建完成后，记下 **环境 ID**（如 `cloud1-xxx`）
4. 打开 `app.js`，将 `globalData.envId` 改为你的环境 ID：

```javascript
globalData: {
  envId: 'cloud1-你的环境ID',  // ← 修改这里
  // ...
}
```

### 4. 创建云数据库集合

在云开发控制台 → **数据库** 中，手动创建以下集合（权限先设为「所有用户可读，仅创建者可读写」，部署云函数后可改为更严格规则）：

| 集合名 | 说明 |
|--------|------|
| `users` | 用户信息（openid、昵称、头像、roomId） |
| `couples` | 情侣关系（roomId、双方 openid、邀请码） |
| `anniversaries` | 纪念日 |
| `diaries` | 情侣日记 |
| `wishes` | 愿望清单 |
| `moods` | 情绪便签 |

### 5. 创建数据库索引（重要）

在云开发控制台 → 数据库 → 各集合 → **索引管理**，添加：

| 集合 | 索引字段 |
|------|----------|
| `anniversaries` | `roomId` 升序 + `date` 升序 |
| `diaries` | `roomId` 升序 + `createTime` 降序 |
| `wishes` | `roomId` 升序 + `completed` 升序 + `createTime` 降序 |
| `moods` | `roomId` 升序 + `createTime` 降序 |
| `users` | `openid` 升序 |
| `couples` | `inviteCode` 升序 |

> 未建索引时，带 `orderBy` 的查询可能报错。

### 6. 部署云函数

1. 在开发者工具左侧展开 `cloudfunctions` 目录
2. 右键 `login` → **上传并部署：云端安装依赖**
3. 同样部署 `bindPartner`、`unbindPartner`
4. 等待三个云函数均显示部署成功

### 7. 配置 project.config.json

将 `appid` 字段改为你的真实 AppID：

```json
"appid": "wx你的AppID"
```

### 8. 编译运行

点击开发者工具「编译」按钮，在模拟器或真机预览中测试。

## 二、使用流程

1. **设置个人信息**：进入「我的」页，点击头像授权获取昵称和头像
2. **绑定情侣**：
   - 一方点击「生成邀请码」，将 6 位码发给对方
   - 另一方点击「输入邀请码绑定」，填入邀请码
3. **开始使用**：绑定后可使用纪念日、日记、愿望、情绪便签等全部功能
4. **解绑**：在「我的」页点击「解除绑定」（会清除共享数据，保留自己写的日记）

## 三、常见问题与修复

### 报错：cloud init error / 环境不存在

- 检查 `app.js` 中 `envId` 是否填写正确
- 确认云开发环境已开通且未过期

### 报错：login 云函数失败

- 确认 `login` 云函数已部署
- 在云开发控制台 → 云函数 → 日志中查看具体错误

### 报错：database collection not exists

- 在云开发控制台手动创建对应集合（见上文表格）

### 报错：errMsg index need to be created

- 按上文「创建数据库索引」添加复合索引

### getUserProfile 无法弹出授权

- `wx.getUserProfile` 必须由用户点击按钮/头像触发，不能自动调用
- 在「我的」页或首页点头像操作

### 图片上传失败

- 确认云存储已开通（云开发默认包含）
- 检查云开发控制台 → 存储 → 权限设置

### tabBar 图标显示异常

- 图标位于 `images/tab/`，可自行替换为 81×81 px 的 PNG 图片

## 四、数据模型说明

所有业务数据通过 `roomId` 隔离，仅同一情侣关系的两人可访问：

- **users**：每个微信用户一条记录，绑定后写入 `roomId`
- **couples**：`_id` 即 `roomId`，包含 `userA`、`userB`、邀请码、在一起日期、双方资料
- **anniversaries / diaries / wishes / moods**：均含 `roomId` 字段

## 五、后续可扩展

- 农历纪念日支持
- 解绑需对方确认
- 自定义 tabBar 图标与主题色
- 云数据库安全规则（基于 openid 的读写权限）
- 消息订阅提醒（纪念日到期通知）

---

如有运行报错，请将开发者工具「控制台」和「云函数日志」中的完整错误信息发来，便于排查。
