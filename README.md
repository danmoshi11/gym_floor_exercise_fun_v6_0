# 自由操编排项目

当前版本：**D36 · 补回v6仓库缺失文件，恢复浅色默认显示**。目录整理沿用D35，以D34为功能基线，页面入口仍是根目录的`index.html`。

## 先看这里

- [每个文件移到哪里、负责什么](docs/FILE_MAP.md)
- [当前实现、兼容边界与待办](docs/current/HANDOFF_3D_NEXT.md)
- [逐项动作覆盖情况](docs/current/ASSET_COVERAGE.md)
- [D36补齐与修复说明](docs/updates/UPDATE_D36_V6_RECOVERY.md)
- [D35更新与安装说明](docs/updates/UPDATE_D35_CODE_LAYOUT.md)
- [文档导航](docs/README.md)

## 按功能找文件

| 位置 | 放什么 | 常见修改入口 |
|---|---|---|
| `src/app/` | 主页面控制与既有兼容入口 | app.js |
| `src/editor/` | 画板、成套文档、工作区桥接、版本、工程文件 | canvas.js、routine_controller.js、routine_document.js |
| `controllers/` | 仍在加载的侧栏、裁判与辅助控制器 | workspace_controller.js、jury_controller.js |
| `src/scoring/` | D/E计算、扣分规则和模拟选手数据 | d_score.js、e_score.js、rules_engine.js |
| `src/music/` | 音乐存储、选择、旧面板和编排入口 | music_manager.js、music_flow_controller.js |
| `src/motion/` | 动作计划、资产读取、骨架、衔接、相机、编排与放映 | motion_plan.js、motion_workbench.js、performance_stage.js |
| `src/ui/`、`styles/` | 首页、列表窗口与样式 | studio_ui.js、reference_routines.js、对应CSS |
| `src/services/` | 云端、上传与分享适配 | supabase.js、media_upload.js、share_engine.js |
| `src/data/` | 运行时参考成套数据 | reference_routines_data.js |
| `assets/` | 静态资源与版本化参考动作JSON | reference/qin-xinyi/catalog.json |
| `examples/` | 可导入的正式工程、派生图表与功能示例 | qin-xinyi-2025-aa/project.gymproject |
| `tools/`、`scripts/` | 独立审核工具与构建维护脚本 | source-review/、build-qin-example.cjs |
| `tests/`、`demo/` | 逻辑回归与浏览器演示脚本 | demo/package.json |
| `docs/`、`archive/` | 当前说明、历史记录与停用实现 | docs/README.md、archive/legacy-code/README.md |

`config.js`和技巧表`data.js`仍留根目录，兼容管理页和维护服务。`cards/`、`music/`、`musictemp/`、`videos/`、`images/`保留原路径。

## 本地运行与核查

Windows推荐双击根目录的`START_LOCAL.cmd`，会启动本地HTTP服务并打开网页。保留命令窗口，关闭服务后本地网页无法继续读取资源；这不会删除项目。首次从file://切换到HTTP时，草稿存储来源不同，需要从原方式导出工程后导入，原记录不会被清空。

需用HTTP服务，不要直接双击HTML：

```bash
python -m http.server 8000
```

打开 http://localhost:8000/ 。管理页`admin.html`和Flask上传服务`server.py`保持原入口；本次没有操作线上服务。

逻辑测试仍运行`node tests/具体测试文件.cjs`。浏览器演示依赖见`demo/package.json`，可在demo目录执行`npm install`，再执行对应脚本；发布或分享项目时不要携带node_modules。

示例工程保有独立ID、动作实例和内嵌版本；2D、3D和分数从同一成套数据派生。修改脚本目录不迁移或清空用户浏览器存档。

## 更新注意

D35增量包需要同时更新新路径和入口，并删除清单中的旧路径；推荐使用包内`apply_layout_update.py`，先预检再应用。根目录旧的`apply_update.py`及D33/D34清单属于历史更新器，不用于D35。

不要把停用控制器重新加进index.html，也不要随意改变现有script顺序：目前仍有兼容桥接和有意保留的包装链。本次没有把这些复杂逻辑改造成新架构。

## D37：评分流程第一批修复

新增E分评分与直接输入总分入口，统一评分期间的操作限制和取消恢复；完整规则与新面板仍待下一批。详见[更新说明](docs/updates/UPDATE_D37_SCORING_FOUNDATION.md)及[E分业务约定](docs/current/E_SCORING_POLICY.md)。
