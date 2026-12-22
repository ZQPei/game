# 桌游小馆 · Board & Brew

[打开桌游小馆](https://zqlab.top/game/)

[泊车练习场 · Parking Lab](https://zqlab.top/game/parking-lab/) 支持 12 款车型、三视角教学、自由练习与 12 个计时关卡，按车型在浏览器中独立保存成绩。工作流从 [ZQPei/parking-lab](https://github.com/ZQPei/parking-lab) 的 `main` 分支获取静态资源。

本仓库维护目录页和 GitHub Pages 部署流程。24 层魔塔的源码在 [ZQPei/mota](https://github.com/ZQPei/mota)，发布到 [游戏页面](https://zqpei.github.io/game/mota/)。

[Saltline](https://zqpei.github.io/game/saltline/) 是 Felix Rieseberg 用 Claude Fable 5.2 制作的游戏。发布流程使用 [第三方源码镜像](https://github.com/realcodebear/saltline-fable-5.2) 的固定提交。原作的开源授权尚未确认。 [原作页面](https://claude.ai/artifact/BGY1SztrAYcJQHSsnHHGmp)

[璀璨宝石 · 宝可梦](https://zqpei.github.io/game/splendor-pokemon/)提供单人对战、2–4 人同屏对战和卡牌列表。发布流程从 [ZQPei/splendor-pokemon](https://github.com/ZQPei/splendor-pokemon) 的 `main` 取静态文件。更新游戏后可运行同一个 Pages 工作流重新发布。

[璀璨宝石 · 原版](https://zqlab.top/game/splendor/)完整收录 2014 原版 90 张发展卡、10 位贵族与东方/城市/贸易站三大官方扩展，支持三档 AI、2–4 人扫码联机、中英双语与桌游小馆会员积分。发布流程从 [ZQPei/splendor](https://github.com/ZQPei/splendor) 的 `main` 取静态文件；配置 Actions 变量 `SPLENDOR_ROOM_SERVER` 后自动接入公网联机服务。

[余烬防线](https://zqpei.github.io/game/ember-front/)支持触屏拖动和方向键横移。发布流程从 [ZQPei/ember-front](https://github.com/ZQPei/ember-front) 的 `main` 取静态文件。

[墨韵江湖](https://zqpei.github.io/game/ink-jianghu/)是致敬《英雄坛说》的现代极简武侠开放世界 RPG，支持本地多槽存档与跨设备导入导出。发布流程从 [ZQPei/ink-jianghu](https://github.com/ZQPei/ink-jianghu) 的 `main` 取静态文件。

[阿瓦隆](https://zqlab.top/game/avalon/)支持 5–10 人完整线上局、扫码面杀发牌助手与离线单机传阅发牌。发布流程从 [ZQPei/avalon](https://github.com/ZQPei/avalon) 的 `main` 取静态文件；配置 Actions 变量 `AVALON_ROOM_SERVER` 后自动接入公网联机服务。

[狼人杀](https://zqlab.top/game/werewolf/)支持 6–12 人无上帝自动法官局、语音播报、面杀发牌助手与离线单机传阅发牌。发布流程从 [ZQPei/werewolf](https://github.com/ZQPei/werewolf) 的 `main` 取静态文件；配置 Actions 变量 `WEREWOLF_ROOM_SERVER` 后自动接入公网联机服务。

[谁是卧底](https://zqlab.top/game/undercover/)支持 3–12 人聚会联机、120+ 组精选中文词库、自定义内部梗词对、白板反猜与离线单机传阅发词。发布流程从 [ZQPei/undercover](https://github.com/ZQPei/undercover) 的 `main` 取静态文件；配置 Actions 变量 `UNDERCOVER_ROOM_SERVER` 后自动接入公网联机服务。

[五子棋](https://zqlab.top/game/gomoku/)支持 15×15 好友在线联机与实时观战、三档 AI 人机、双人同屏、战绩统计与历史棋谱逐步回放。发布流程从 [ZQPei/gomoku](https://github.com/ZQPei/gomoku) 的 `main` 取静态文件；配置 Actions 变量 `GOMOKU_ROOM_SERVER` 后自动接入公网联机服务。

[骗子酒馆](https://zqlab.top/game/liars-bar/)支持 2–6 人骗子扑克与 6 发左轮轮盘心理战、恶魔牌扩展、单人酒馆 AI、每日统计看板与历史战报复盘。发布流程从 [ZQPei/liars-bar](https://github.com/ZQPei/liars-bar) 的 `main` 取静态文件；配置 Actions 变量 `LIARS_BAR_ROOM_SERVER` 后自动接入公网联机服务。

[星渊牌局](https://zqlab.top/game/astral-deck/)是 Balatro 风格的单机卡牌构筑肉鸽游戏，包含 32 张星灵小丑牌、9 大星象牌型升级、12 种秘术改牌、9 种 Boss 机制、每日挑战种子与无尽星渊模式。发布流程从 [ZQPei/astral-deck](https://github.com/ZQPei/astral-deck) 的 `main` 取静态文件。

[玩具大乱斗 · Toy Battle](https://zqlab.top/game/toy-battle/)完整还原 Repos Production 官方双人轻策区域控制规则，包含 8 种玩具部队（开局随机暗移 4 枚）、8 大官方地形（含 100% 对称原版拓扑的经典战场与城堡战场）、三档 AI、同机热座、1v1 在线联机及本地素材/点位校准。静态文件维护在本仓库 `toy-battle/` 目录；配置 Actions 变量 `TOY_BATTLE_ROOM_SERVER` 并部署 `toy-battle/worker/` 后自动接入公网联机服务。

[铸剑纳贡 · ForgeTax 2D](https://zqlab.top/game/forgetax/)是纯网页按钮版打铁肉鸽单机游戏，包含原版 5 项权重概率池与实时概率条、入神无损暴击、19 种遗物售货机、长剑进化图鉴、7 轮巨龙契约、无尽模式及开场/双结局剧情动画。静态文件维护在本仓库 `forgetax/` 目录。

[胡闹运动会（Magical Athlete）](https://zqlab.top/game/magical-athlete/)完整还原 CMYK 2025/2026 正版规则，包含 36 位奇葩超能力选手、蛇形选秀、双面 30 格温和/狂野赛道、2–6 人扫码联机（含 2 人双选手官方变体）与 AI 教练对战。发布流程从 [ZQPei/magical-athlete](https://github.com/ZQPei/magical-athlete) 的 `main` 取静态文件；配置 Actions 变量 `MAGICAL_ATHLETE_ROOM_SERVER` 后自动接入公网联机服务。

[派对大乱斗](https://zqlab.top/game/chaos-sports/)支持 2–8 人实时 WebSocket 动作派对竞技与单人 AI 混战，包含香蕉跨栏冲刺、摇晃浮台相扑、烫手炸弹乱斗、疯狂多球抢夺、滚木大扫荡五大项目及手机扫码虚拟摇杆同玩。发布流程从 [ZQPei/chaos-sports](https://github.com/ZQPei/chaos-sports) 的 `main` 取静态文件；配置 Actions 变量 `CHAOS_SPORTS_ROOM_SERVER` 后自动接入公网联机服务。

更新 24 层魔塔后，在本仓库的 GitHub Actions 中运行 **Deploy game catalog**，工作流会取魔塔仓库的最新 `main` 并重新发布。更新 Saltline 时，在发布工作流中修改镜像的提交哈希。推送本仓库的 `main` 也会触发发布。

新增游戏时，在独立仓库准备带有 `index.html` 的静态文件，在 [发布工作流](.github/workflows/pages.yml) 中将这些文件放到 `public/<游戏名>/`，再给目录页添加指向该目录的相对链接。
