# 学之思学生端：原生小程序 → unibest 迁移说明

> 目标工程：`source/wx/ETP_N`（unibest 4.4.1，Vue3 + TS + Vite5 + UnoCSS + uv-ui + z-paging + alova + pinia）
> 源工程：`source/wx/xzs-student`（原生微信小程序，iView 风格）
> 后端：`source/xzs`（Spring Boot，接口前缀 `/api/wx/student/**`，POST `application/x-www-form-urlencoded`，统一响应包 `{code, message, response}`）

---

## 1. 迁移范围

| 项 | 原生 | unibest |
| --- | --- | --- |
| 页面 | 13 个（含 `pages/exam/edit` 空壳页） | 12 个（空壳页不迁移） |
| Tab | 4 个（首页 / 试卷 / 记录 / 我的） | 同左，改用**原生 tabbar**，三端一致 |
| 全局组件 | iView 风格面板 / 单元格 / tabs / 加载 / 空态 | `fg-*` 六个全局组件（easycom 自动注册） |
| 请求 | `utils/api.js` 封装 `wx.request` | `src/http/xzs.ts`（自建，不复用模板 `src/http/http.ts`） |
| 接口 | 17 个 | 17 个 + 1 个新增（H5/App 密码登录） |
| 鉴权 | 微信 `code` 换绑 + token 存 storage | pinia `useAuthStore` + `pinia-plugin-persistedstate` |

**接口契约保持不变**：POST、`application/x-www-form-urlencoded`、请求头小写 `token`（36 位 UUID）、响应 `{code, message, response}`（`code===1` 为成功，`response` 即业务数据）。

---

## 2. 文件映射

| 原生 | unibest |
| --- | --- |
| `utils/api.js`（统一请求、错误码处理） | `src/http/xzs.ts` |
| `utils/dict.js`（wxs 字典） | `src/utils/xzs.ts`（`SEX_OPTIONS` / `LEVEL_OPTIONS` / `PAPER_TYPE_TEXT` / `doRightText` 等） |
| `pages/index/index` | `src/pages/index/index.vue`（`type: 'home'`） |
| `pages/exam/index/index` | `src/pages/exam/index/index.vue` |
| `pages/exam/do/index` | `src/pages/exam/do/index.vue` |
| `pages/exam/read/index` | `src/pages/exam/read/index.vue` |
| `pages/exam/edit/index`（空壳页） | **未迁移** |
| `pages/record/index` | `src/pages/record/index.vue` |
| `pages/my/index/index` | `src/pages/my/index/index.vue` |
| `pages/my/info/index` | `src/pages/my/info/index.vue` |
| `pages/my/log/index` | `src/pages/my/log/index.vue` |
| `pages/my/message/list/index` | `src/pages/my/message/list/index.vue` |
| `pages/my/message/info/index` | `src/pages/my/message/info/index.vue` |
| `pages/user/bind/index` | `src/pages/user/bind/index.vue` |
| `pages/user/register/index` | `src/pages/user/register/index.vue` |
| `components/iv-*`、`components/xzs-*` | `src/components/fg-{panel,cell,cell-group,tabs,load-more,spin}/` |
| `app.js`（登录态、全局跳转） | `src/store/auth.ts` + `src/App.vue` 的 `onLaunch → bootstrap()` |
| `app.json` 的 tabBar | `src/tabbar/config.ts`（`NATIVE_TABBAR`） |
| `assets/tabBar/*.png`、`assets/images/*` | `src/static/tabbar/*`、`src/static/images/*` |
| 页面通用样式（主题色 `#ff9966`） | `src/style/xzs.scss`（`src/main.ts` 中引入） |

接口层按业务拆分：`src/api/xzs/{auth,dashboard,exampaper,answer,user,message}.ts`，公共类型集中在 `src/api/xzs/types.ts`。

---

## 3. 请求层设计（`src/http/xzs.ts`）

模板自带的 `src/http/http.ts` 面向 `{code, data, msg}` + `Authorization: Bearer` + 401 刷新，与学之思后端不兼容，因此**另起一层**，调用链保持单向：`页面 → src/api/xzs/* → src/http/xzs.ts → uni.request`，页面内不出现 `uni.request`。

处理规则：

| 情形 | 处理 |
| --- | --- |
| `statusCode !== 200` 或响应体非对象 | reject |
| `code === 1` | resolve(`response`) |
| `code === 400`（Token 失效，`response` 为新 token） | 写回 store 后**原请求重放一次**（`retried` 标记防死循环） |
| `code === 401`（未登录/无权限） | `clearAuth()` 后 `uni.reLaunch('/pages/user/bind/index')` |
| 其他业务码（2/3/4/500/501/502） | `uni.showToast(message)` 后 reject（可用 `hideErrorToast` 关闭） |

---

## 4. 鉴权与三端登录差异

`src/store/auth.ts`（store id `xzsAuth`，`persist: true`）：

- `bootstrap()`：有 token → 静默 `fetchUserInfo()`；无 token 时按平台分流（见下表）。
- 401/400 的处理收敛在请求层，页面不做跳转拦截；`src/router/config.ts` 的 `LOGIN_PAGE` / `REGISTER_PAGE` 已指向学之思的登录/注册页，`EXCLUDE_LOGIN_PATH_LIST` 仅保留框架必需项。

| 平台 | 登录方式 | 接口 |
| --- | --- | --- |
| 微信小程序 | `uni.login()` 取 `code` → 校验是否已绑定 → 未绑定则绑定账号密码 | `/api/wx/student/auth/checkBind`、`/auth/bind` |
| H5 / App | 无 `code`，直接账号密码登录 | 新增 `/api/wx/student/auth/passwordLogin` |

分支用条件编译实现（`src/api/xzs/auth.ts` 中 `// #ifndef MP-WEIXIN`），不在运行时判断平台。

### 后端配合改动（必读）

后端工程：`D:\ALL\code\git\xzs_hd`，已完成两处改动：

1. `src/main/java/com/mindskip/xzs/controller/wx/student/AuthController.java` 新增 `POST /api/wx/student/auth/passwordLogin`，参数 `userName`、`password`（`application/x-www-form-urlencoded`）。逻辑与 `bind` 的账号校验部分一致：`userService.getUserByUserName` → `authenticationService.authUser` → `UserStatusEnum` 判断禁用 → `userTokenService.insertUserToken(user)` 签发同格式 36 位 UUID 令牌；**不会改动 `wxOpenId`**。返回：`code=1` + 令牌字符串、`code=2` 用户名或密码错误、`code=3` 账号被禁用。参数类为 `viewmodel/wx/student/user/PasswordLoginInfo.java`（`userName`/`password` 均 `@NotBlank`）。
2. `src/main/resources/application.yml` 的 `system.wx.security-ignore-urls` 增加 `/api/wx/student/auth/passwordLogin`。**这一步不可省**：`WebMvcConfiguration` 会给 `/api/wx/**` 挂 `TokenHandlerInterceptor`，不在忽略列表里会在进控制器前直接 401（登录时本来就没有令牌）。

> 标注：源码里 `insertUserToken` 会同时 `userService.updateByIdFilter(user)`，因此每次密码登录都会刷新该用户记录的过滤字段，与小程序端登录行为一致。

部署后 H5 / App 才能登录；不改后端则该后端没有非微信的 token 入口。

### 令牌策略（单端登录）

在 `xzs_hd` 上另做了两处收紧，接口契约不变：

1. **单端登录**：`UserTokenServiceImpl.insertUserToken` 在插入新令牌前先 `userTokenMapper.deleteByUserId(user.getId())`（新增 `UserTokenMapper.deleteByUserId` + XML 的 `delete from t_user_token where user_id = ?`，并给该方法加 `@Transactional`）。效果是每个账号在 `t_user_token` 表里只保留最新一行——旧设备/旧浏览器在 12 小时有效期内不再“免疫于登出”。
2. **令牌指向的账号失效时返回 401**：`TokenHandlerInterceptor` 里查出 `User == null` 直接 `SystemCode.UNAUTHORIZED` 返回，不再走到过期分支的 `insertUserToken(user)` 触发 NPE 变 500。

需要注意的行为变化：单端登录意味着**同一账号后登录会把先登录的挤下线**——小程序每次冷启动 `checkBind` 都会签发新令牌，因此在另一台设备（或另一个浏览器）还开着的时候会看到 401 并被送回登录页。这是有意的取舍；如果要改成允许多端并存，回退 `deleteByUserId` 那一行即可。

---

## 5. 与原实现的差异（主动修复项）

| 位置 | 原生问题 | 迁移后 |
| --- | --- | --- |
| 答题倒计时 | 依赖 `setInterval` 累加次数，切后台丢秒 | 以结束时间戳为准，每秒重算剩余秒数；`onHide/onShow` 校正 |
| 交卷 | 无防重，连点可重复提交 | `submitting` 互斥 + 按倒计时到点自动弹窗强制交卷 |
| 交卷失败 | 计时器已停，无法继续作答 | 失败时恢复计时并允许重试 |
| 我的页 | 「设置 / 反馈 / 关于」指向不存在的页面 | 三项移除，仅保留资料 / 动态 / 消息 |
| `pages/exam/edit` | 空壳页（无内容） | 不迁移 |
| 安全区 | 底部按固定高度留白 | `padding-bottom: calc(env(safe-area-inset-bottom))` |
| 答题页 `input` | 复杂表达式 `v-model` 在部分基础库不稳 | 改为 `:value` + `@input`，取值统一走 `getFillValue/setFillValue` |

答题提交字段完全复刻后端契约（不可改）：`题序_题id_题型` 作为参数名，多选答案用英文逗号拼接，填空题追加 `_空序号`，逻辑收敛在 `src/api/xzs/answer.ts` 的 `buildAnswerSubmitData()`。

---

## 6. 需要按环境调整的配置

| 文件 | 键 | 当前值 | 说明 |
| --- | --- | --- | --- |
| `env/.env` | `VITE_SERVER_BASEURL` | `http://localhost:8000` | 沿用原小程序地址；真机/部署需换成可访问的后端地址 |
| `env/.env` | `VITE_APP_PROXY_ENABLE` / `VITE_APP_PROXY_PREFIX` | `true` / `/fg-api` | H5 **开发**由 Vite devServer 代理，避免跨域；H5 **生产包**同样会请求 `/fg-api/...`（见下方 nginx 说明） |
| `env/.env` | `VITE_WX_APPID` | `wxa0d64cf3de0cc0ce` | **与 `xzs_hd` 后端的 `system.wx.appid`（`wx54163a3a6b4bfbc6`）不一致**：小程序端 `checkBind`/`bind` 会换不到 openid（返回 `code=3 获取微信OpenId失败`）。上线前必须让两端用同一个小程序 appid，二选一改 |
| `D:\ALL\code\git\xzs_hd\src\main\resources\application.yml` | `system.wx.secret` | 已配置 | 本仓库已填 AppSecret，小程序端可正常换取 openid；**注意该 secret 与 appid 必须属于同一小程序**，appid 改动时 secret 要一并改 |
| `manifest.config.ts` | `appid`（App 端） | `__UNI__D1E5001` | 打包 App 前按 DCloud 后台申请值调整，并同步 `VITE_UNI_APPID` |

### H5 生产部署的 `/fg-api` 前缀

请求层复用框架 `src/http/interceptor.ts`，H5 端（`VITE_APP_PROXY_ENABLE=true`）会给所有相对地址加 `/fg-api` 前缀，打包后依然如此。因此线上需要二选一：

1. nginx 增加转发（推荐）：
   ```nginx
   location /fg-api/ {
       proxy_pass http://后端地址:8000/;   # 注意结尾的 / 用于去掉 /fg-api 前缀
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
   }
   ```
2. 或在 `.env.production` 里把 `VITE_APP_PROXY_ENABLE` 设为 `false`，直接使用 `VITE_SERVER_BASEURL`，并让后端放开 CORS。

`nginx.conf` 目前是脚手架自带的静态站点配置，未含 `/fg-api` 转发，部署前需要按上面第 1 条补上。


---

## 7. 运行与构建

```bash
pnpm install            # 首次
pnpm dev:mp-weixin      # 微信小程序（产物 dist/dev/mp-weixin）
pnpm dev:h5             # H5
pnpm dev:app            # App（需 HBuilderX 运行基座）

pnpm build:mp-weixin    # 小程序生产包
pnpm build:h5           # H5 生产包
pnpm build:app
```

微信开发者工具导入 `dist/dev/mp-weixin` 或 `dist/build/mp-weixin` 即可预览。

TypeScript / 代码规范：

```bash
pnpm type-check
pnpm lint
pnpm test:run
```

> 注意：`src/pages.json`、`src/manifest.json`、`src/types/*.d.ts` 为构建生成物，不要手改；路由与导航栏标题统一写在页面内的 `definePage()`。

---

## 8. 验证记录

验证时间：2026-11-05（本机 Windows / Node 20 / pnpm 10）。

| 命令 | 结果 | 说明 |
| --- | --- | --- |
| `pnpm type-check` | ✅ exit 0 | `vue-tsc --noEmit` 无报错 |
| `pnpm test:run` | ✅ 47 passed / 6 files | 含改写后的 `src/router/interceptor.test.ts`、`src/tabbar/store.test.ts` |
| `pnpm build:mp` | ✅ exit 0 | 产物 `dist/build/mp-weixin`：12 个页面、4 项 tabBar、**无分包**、`project.config.json` 的 appid 为 `wxa0d64cf3de0cc0ce` |
| `pnpm build:h5` | ✅ exit 0 | 产物 `dist/build/h5`（index.html + assets + static） |
| `pnpm build:app` | ✅ exit 0 | 产物 `dist/build/app`，用 HBuilderX 导入运行 |
| 本次新增代码的 `eslint` | ✅ exit 0 | 覆盖 `pages.config.ts`、`src/api/xzs`、`fg-*` 组件、12 个页面、`store/auth.ts`、`http/xzs.ts`、`hooks`、`utils/xzs.ts`、`router`、`tabbar` |
| `pnpm lint`（全仓） | ✅ exit 0 | `eslint.config.mjs` 已忽略脚手架自带目录，并修正 `package.json` 依赖键排序 |

`pnpm lint` 由红转绿带来的两处改动：

1. `eslint.config.mjs` 的 `ignores` 新增 `.agents/**`（AI 技能库，含 uni-ui 官方示例）、`scripts/**`（脚手架脚本）、`src/pages-demo/**` 与 `src/components/qiun-*/**`（学之思未使用的 ucharts 示例与 vendor 组件）。
2. `package.json` 用 `eslint --fix` 按 `jsonc/sort-keys` 重排了 `dependencies` 的键顺序，只是排序，版本号未变。

这条门禁的前提是「团队合入前三条全过」：`pnpm type-check && pnpm lint && pnpm test:run`，当前三条均为 exit 0。

### 已知环境问题

- `pnpm build:mp` 末尾的「打开微信小程序开发者工具失败」：本机 `C:\Program Files (x86)\Tencent\微信web开发者工具\cli.bat` 不存在。可在 `env/.env` 配置 `WECHAT_DEVTOOLS_CLI_PATH`，或手动导入 `dist/build/mp-weixin`。
- 构建日志的 `[unocss] failed to load icon "collapse"` 来自脚手架示例页的图标引用，不影响产物。
- 构建日志的 `已忽略静态资源目录：static/app/` 属预期（该目录只放 App 图标）。

### 接口契约核对

前端 `src/api/xzs/*` 共调用 14 个接口路径，全部能在后端 `controller/wx/student` 下找到同名映射：

`auth/bind`、`auth/passwordLogin`、`auth/checkBind`、`auth/unBind`、`dashboard/index`、`dashboard/task`、`exampaper/pageList`、`exampaper/select/{id}`、`exampaper/answer/pageList`、`exampaper/answer/answerSubmit`、`exampaper/answer/read/{id}`、`user/current`、`user/update`、`user/log`、`user/register`、`user/message/page`、`user/message/detail/{id}`、`user/message/read/{id}`。

后端 `user/message/unreadCount` 原小程序与迁移后均未调用。

