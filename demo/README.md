# D15 / v2.7 画板→D分→音乐2D/3D与多支点地面

```bash
npm run floor -- --headless --fast --channel msedge
npm run floor -- --headless --fast --channel msedge --reference-video "C:/你的目录/原视频.mp4"
npm run check:floor
```

不传源视频时，对照解码/定位场景明确跳过，不计为通过。仍支持--executable和--output；仅为较旧本地Chrome测试提供--legacy-headless，普通桌面Chrome/Edge不要加它。脚本真实画线/选动作、计算D、选择音乐、确认时间、2D/3D完整播放，测试新rig/支点/库版本、源视频对照和旧E隔离。全部测试本地隔离，阻止远端写入；测试音乐为合成音，录像无音轨。

新地面资产和完整还原进度见examples/d15及ROADMAP_QIN_FULL_RESTORE.md。以下为历史工具说明，继续兼容。

# D14 / v2.6 视频参考舞句、片段直接编辑与统一工程

在完整D13上覆盖本批变更后，沿用原Node/Playwright环境：

```bash
npm run project -- --headless --fast --channel msedge
npm run qin:preview -- --headless --channel msedge
npm run check:project
```

Windows桌面可去掉`--headless`，也可沿用`--executable`、`--output`、`--pause`指定浏览器/报告目录/演示节奏。脚本使用隔离本地页面并阻止远程写入。`project`检查真实参考资产拖放、直接另存回填、步型生成、含音频工程的镜头往返/异常/跨草稿、原速完整放映；`qin:preview`原速逐个播放15项参考示意。测试音为合成验证音，录屏无音轨，不使用比赛音乐冒充编舞配乐。完整播放包含22秒评分夹具和57.4秒无评分参考选段合集。

工程音频和镜头仅在当前页面缓存，刷新后重新打开.gymproject；老成套JSON仍可导入导出。视频参考拆解和未完成地面动作见项目根目录`QIN_XINYI_2025_VIDEO_BREAKDOWN.md`。以下为D13工具历史说明，入口继续兼容。

# D13 / v2.5 首尾对照、足部支撑时序与指定文件复测

在完整D12上覆盖D13差异文件。`demo`目录执行 `npm run review -- --channel msedge --pause 900`；逻辑检查用 `npm run check:review`，重建示例用 `npm run build:review`。沿用既有Node/Playwright环境，也可用 `--executable` 指定已安装的浏览器。

新增通用文件脚本，真正通过网页文件选择器导入指定成套，并下载导出文件再重新导入：

```bash
npm run file:audit -- --routine "C:/你的目录/我的成套.json" --audio "C:/你的目录/音乐.mp3" --channel msedge --full-play
```

也可在项目根目录运行 `node demo/routine-file-audit.cjs --routine "/绝对路径/成套.json" --executable "/浏览器路径" --headless --full-play --output "/报告目录"`。`--routine`省略时使用examples/d13/d13-ripple-routine.json；不接受线上网址，始终启动本地同源码的隔离页面，阻止真实远端写入。脚本不覆盖输入文件，输出报告记录输入文件名、字节数和SHA-256，另保存网页真实下载的成套/编排/可用放映快照及录屏。

`--audio`可选；没有音乐时，≤180秒的可放映成套会明确使用合成时钟测试音，较长则用无音频预览时钟，不冒充原音乐。`--full-play`为原速整套播放；不加则仅短时播放。每个动作/过渡仍逐实例定位首、中、尾。若技巧时间/变体尚未确认、评分过期或缺少过渡资产，会在报告中明确跳过完整放映并说明原因；不会自动确认技巧或重新评分来凑出“通过”。

工具覆盖文件导入/导出、当前成套保存、编排保存/刷新、逐实例定位、可用端点对照与条件满足时的完整放映；不表示任意输入文件已经自动覆盖执裁、所有拖拽或全部异常。旧全流程和故障夹具继续另跑。尚未收到用户自编成套，本批验证用明确的原创示例和一个待确认的旧示例。

示例入口见examples/d13/README.md，结果见verification/d13-validation-summary.json。D13录像为原速真实浏览器画面，无音轨；脚底支撑与关节距离仅为程序化几何提示，未专业动作审核。下方保留旧说明。

---

# D12 / v2.4 首尾参考、手动对齐与沿线走步

在**完整D11**上覆盖D12差异文件。`demo`目录执行 `npm run walking -- --channel msedge --pause 900`；或 `node route-walking-flow.cjs --executable "/浏览器的绝对路径" --headless --pause 150 --output "/结果目录"`。沿用既有Node/Playwright依赖，不绑定本次临时运行路径。

`npm run check:walking`执行新增逻辑检查；`npm run build:walking`重建三个功能示例。旧的continuity/creative/editor/release/performance/full脚本继续保留。

新增脚本用真实浏览器验证参考轮廓显隐、髋/手脚对齐、撤销、外部资产版本保存、沿线模板、悬停与原生拖放、步幅超限回滚、旧固定舞句约束、无效导入、库备份、只读、小屏、完整22秒音乐主时钟放映、快照导出/导入和刷新持久化。观察实际渲染模型，不替换运行姿态。使用隔离上下文、明确的原创夹具和合成音频，阻止真实远端写入。录像为浏览器原速、无音轨。

示例导入入口与限制见 `examples/d12/README.md`。统计以 `verification/d12-validation-summary.json` 为准。下方保留旧版说明。

---

# D11 / v2.3 编辑版本、躯干造型与动作衔接

在完整D10上覆盖D11差异文件后，demo目录执行 `npm run continuity -- --channel msedge --pause 900`，或运行 `run-continuity.cmd`；可用 `--executable` 指定浏览器。`npm run check:continuity`执行新增逻辑检查。

脚本用隔离浏览器验证编辑版本保存/差异/恢复/备份/分支、写入失败回滚、刷新、只读/多草稿、躯干角度/支点/撤销、动作库合并/移除/版本流水、两类衔接、间接动作实例/判罚迁移，以及音乐主时钟。HTTP真实远端写入被阻止。脚本有明确本地夹具、故障注入和合成音频；录像原速、无音轨，未专业动作审核。

`examples/d11/`提供5个可导入示例。版本备份是独立格式，先导入对应成套JSON再在“编辑版本”读取备份；不自动合并或覆盖。间接动作例子刻意保留“待重新确认/评分”，不能直接冒充原冻结表演。

实际结果以 `verification/d11-validation-summary.json` 和更新.md为准。下方保留旧版说明，仅供历史对照。

---

# D10 / v2.2 关节创作、扣分修饰与镜头验证

覆盖完整D9上的D10差异文件后，在demo目录执行 `npm run creative -- --channel msedge --pause 900`，或运行 `run-creative.cmd`。需要既有Node/Playwright环境，可用 `--executable` 指定浏览器，`--headless --pause 100`回归。`npm run check:creative`执行新增纯逻辑检查。

`creative-flow.cjs`使用独立浏览器上下文，验证真实关节拖动、支点约束、关键帧、独立版本、自定义动作悬停与拖放、保存/刷新、两草稿隔离、屈膝/绞腿示意、镜头增删改与撤销、旧/新快照、音乐主时钟、错误恢复与小屏。示例及注入故障均为本地演示，远端真实写入被阻止；无运动员原版复刻或专业审核声明。录屏为真实浏览器原速，无音轨。

导入入口：`examples/creative/d10-custom-wave.json`进“创作演示动作”导入；`d10-creative-routine.json`进主界面“导入成套”；`d10-creative-replay.json`进“导入放映快照”。它们是三种不同格式。镜头只随放映快照保存；自定义动作以固定版本副本嵌入成套。

D10实际结果见 `verification/d10-validation-summary.json`。下方保留历代说明，其中旧“不能启动浏览器”等历史限制不代表本批验证结论。

---

# D9 / v2.1 完整放映自动验证

覆盖D9差异补丁后，在demo目录执行 `npm run performance -- --channel msedge --pause 900`，或运行 `run-performance.cmd`。需要既有Node/Playwright环境；可用 `--executable` 指定浏览器，`--headless --fast`快速回归。

19项场景包含完整16秒原速放映、冻结E事件、重复动作实例、倒退/重播、音乐时钟、快照导入导出、历史隔离、退出清理与小屏。输出report.json及实际浏览器录屏。含预置样例、合成音乐和错误注入，所有远端真实写入被阻断。

逻辑检查：`npm run check:performance`。重新生成示例：`npm run build:performance`。示例用法见 `examples/performance/README.md`。

---

# D8 / v2.0 编辑器与工作区专项核查

在 D7.1 完整项目上覆盖 D8 补丁后，进入 demo 目录执行 `npm run audit:editor -- --channel msedge --pause 1200`，或在 Windows 双击 `run-editor-audit.cmd`。

需要既有的 Node/Playwright 运行环境；浏览器可用 `--executable /绝对路径/浏览器` 指定。脚本创建独立浏览器上下文和临时本地服务，录制浏览器视频并生成 report.json。可用 `--headless --fast` 快速回归。所有远端写请求被拦截，数据为独立夹具。

专项内容：多草稿、独立复制、历史只读、刷新恢复、撤销隔离、写入失败、音乐试听竞态、快捷键、窗口样式及小屏操作。脚本包含状态夹具和故障注入，并非所有步骤都只靠鼠标操作。完整业务回归仍用 `npm run full -- --channel msedge --fast`；D7.1 边界回归用 `npm run audit:release -- --channel msedge --fast`。

---

# D7.1 发布前可靠性修补（v1.9.1）

在D7完整项目上覆盖此增量补丁。Windows双击 `run-release-audit.cmd`；demo目录运行 `npm run check:release`、`npm run audit:release`，原27章流程用 `npm run full -- --fast`。

本轮修复手翻名称、未知变体显示、移除音乐后导出残留、音频失败状态、尾部空档末帧倒退和异常窗口清理。资产仍是132项代表映射＋64项过渡，没有新增E分可视化、关节编辑或镜头功能。

结论与验证范围见根目录 `UPDATE_D7_1_RELIABILITY.md`；新对话交接见 `HANDOFF_3D_NEXT.md`。下方各版本的数量与结果只描述当时版本。

---

# 当前版本补充：表内代表映射与64项过渡（D7 / v1.9）

在D6完整项目上按相对路径覆盖本增量包。Windows双击 `run-final-assets-demo.cmd`；demo目录可运行 `npm run final` / `npm run assets`，项目根目录可运行 `node demo/final-assets-flow.cjs`。

当前132个内部技巧ID各有一个代表性程序化映射，过渡64项（44舞蹈/地面、20走步）。本批新增45项技巧与26项独立舞句，不表示全部细分变体完成，也没有专业技术审核。旧引用和评分保持兼容。

完整检视示例 `examples/choreography/d7-complete-asset-review.json` 为220.4秒、78个实例，属于逐项资产展示，不是已核验比赛成套。另有跳步、手支撑、过渡三个分组示例。自动脚本检查悬停/键盘预览、实际拖放替换和撤销、音乐共钟、完整播放、导出刷新与旧草稿主动启用。使用合成音频，录像无声。

D6演示保留为 `npm run assets:d6`。说明见 `UPDATE_D7_REPRESENTATIVE_ASSETS.md`，逐项清单与未选变体见 `ASSET_COVERAGE.md` 及CSV。下方数量和验证范围只描述各历史版本。

---

# 当前版本补充：空翻、转体与新过渡（D6 / v1.8）

在D5完整项目上覆盖本增量包，强制刷新。Windows双击 `run-salto-turn-demo.cmd`，或在demo目录运行 `npm run salto` / `npm run assets`；项目根目录可运行 `node demo/salto-turn-flow.cjs`。

新增45项技巧代表映射、8个独立原创过渡，当前技巧87/132，过渡38项。还缺45项技巧、距离64项过渡目标还差26项。第2、4、5组现有动作表条目各有一个代表映射，不表示所有起落与转体时序变体完成，也没有专业动作审核。

`examples/choreography/salto-turn-catalog.json` 为145.3秒、56个实例的逐项资产检视样例，不是合法比赛成套。另有前空翻、后空翻、转体三个分组示例。演示脚本真实检查导入、悬停预览、朝向、拖放撤销、音乐共钟播放、保存、导出、刷新和旧草稿主动启用；使用合成音频，录像无声。

D5演示保留为 `npm run assets:d5` 或 `npm run basic`。旧版本下方的数量和验证范围仅描述当时版本。详细结果和边界见 `UPDATE_D6_SALTOS_TURNS.md`，当前逐项清单见 `ASSET_COVERAGE.md`。

---

# 当前版本补充：常用技巧与侧卧俯卧（D5 / v1.7）

先应用D4，再覆盖本包并强制刷新。Windows双击 `run-basic-skills-demo.cmd`，或在demo目录 `npm run basic` / `npm run assets`；项目根目录可运行 `node demo/basic-skills-flow.cjs`。

本批新增12项常用技巧映射和6项地面资产，当前技巧42/132、过渡资产30项，仍有90项技巧缺动画。新增“技巧动画预览”区，42项已映射技巧都可独立预览；计分动作仍从2D画板添加。新增当前片段就近投放区，方便长时间轴拖放。

新示例 `examples/choreography/floor-extension.json` 含14段地面舞句与12项逐项技巧，51.5秒。本轮167项逻辑检查、28项脚本自检，新浏览器8项与旧流程5章回归通过。说明见 `UPDATE_D5_BASIC_SKILLS.md`；当前清单见 `ASSET_COVERAGE.md`。

D4专用演示可用 `npm run assets:d4`。以下保留先前版本说明，数量与验证范围描述当时版本。

---

# 当前版本补充：第二批资产（D4 / v1.6）

先应用D3，再覆盖本包。Windows双击 `run-asset-expansion-demo.cmd`；在demo目录 `npm run assets`，或从项目根目录运行 `node demo/asset-expansion-flow.cjs`。

本批新增12个坐卧、连接及走步片段，过渡总数24；新增前挺和单腿立转映射，技巧映射30/132，仍有102项缺动画。所有资产是程序化示意，非专业审核的运动捕捉。

新示例位于 `examples/choreography/floor-chain.json` 与 `travel-variety.json`。旧草稿可在工作台点“启用新增技巧动画”，再保存。完整说明见 `UPDATE_D4_ASSETS.md`；当前技巧逐项清单见 `ASSET_COVERAGE.md`。

本轮151项逻辑检查、28项脚本自检，新浏览器7项与旧流程5章回归通过。以下保留较早版本说明；其中数量与验证范围描述当时版本。

---

# 当前版本补充：过渡舞句（D3 / v1.5）

先应用D2，再覆盖本包。Windows可双击 `run-choreography-demo.cmd`；命令行 `npm run choreography`，或从项目根目录 `node demo/choreography-flow.cjs`。

本版加入12项自制过渡舞句与走步、悬停/键盘聚焦预览、时间分段、点击/拖入、空间锚点、撤销重做与保存恢复。12项是当前已实现数量；64项目录仍在分批制作。技巧动画仍为28/132项映射。

137项业务逻辑检查和28项脚本自检通过，新浏览器演示11项、旧浏览器回归6章通过。详情与局限见根目录 `UPDATE_D3_CHOREOGRAPHY.md`；完整技巧覆盖见 `ASSET_COVERAGE.md`。下面保留早期版本说明。

---

# 当前版本补充：里约2016参考成套（D2 / v1.4）

先安装 D1，再覆盖本次更新。Windows 可双击 `run-real-routines.cmd`；命令行运行 `npm run real`，或从项目根目录运行 `node demo/real-routines.cjs`。需要 Node.js 20+；首次安装仍需网络下载 Playwright 浏览器。

脚本从“真实比赛示例”入口依次载入拜尔斯、莱斯曼、廷克勒三套，选择合成音频，以2×播放完整时间轴，导出并检查JSON。路线、86秒时间轴和部分过渡为示意；不包含比赛原曲，视频不含声音。无需真实账号。

本次真实浏览器检查：三套完整播放，59个动作实例全部到达；页面错误0，最大音画时钟偏差0.076秒。另通过118项业务逻辑检查、28项演示脚本自检，以及动作字典、画线、快速评分、编排撤销重做、JSON往返5章浏览器回归。此次未重新执行其余22章，也不代表所有设备与规则已经验收。

完整改动、出处与限制见根目录 `UPDATE_RIO2016.md`；执行报告见 `demo/verification/rio2016-report.json`。D1已有27章自动演示的说明见 `FULL_FLOW.md`。以下保留早期自动演示说明，其中“未完成浏览器联调”等结论仅描述当时版本。

---

# GymChoreo 自动演示示例脚本

本包只新增 `demo/` 目录，不修改业务代码。针对 **A/B v1.1 或 C v1.2 更新版**页面编写，不直接适配尚未更新的 GitHub 原版。

它会打开一个独立 Chromium 窗口，自动演示主要用户流程，显示中文讲解，并生成每章的执行结果。它是**产品演示脚本**；不是“所有功能已经正确”的证明。

## 快速运行（Windows）

1. 先在完整的原项目里应用上一批 A/B 更新；保留原有 `assets/`、`cards/` 等媒体目录。
2. 解压本包，把 `demo` 文件夹放在项目根目录，与 `index.html` 同级。
3. 安装 Node.js 20 或以上版本，在项目根目录打开 PowerShell：

```powershell
cd demo
npm.cmd install
npx.cmd playwright install chromium
npm.cmd run demo
```

脚本会自行启动本地静态服务、打开浏览器，演示结束后自动退出。第一次安装需要网络；网页现有 CDN 依赖也需要网络。约数分钟完成，实际时长取决于页面动画、机器和网络。

如果脚本在其他位置，可以直接指定项目：

```powershell
node run-demo.cjs --project "D:\你的完整项目目录"
```

macOS/Linux 使用 `npm` 和 `npx`。本包把演示依赖放在 `demo/package.json`，不会改动项目原有依赖。

## 展示控制

- 页面左上角显示讲解卡，提供“暂停 / 继续”“跳过本章”“结束”。在步骤边界处理，正在等待页面动画或下载时可能延迟响应。
- 默认每个讲解停留约 1.8 秒；`--pause 3500` 可延长。
- 不操作你已经登录的浏览器；使用独立临时会话，演示结束后该会话里的草稿和音乐不保留。
- 后续章节会装载预置样例成套，不是全程通过手工画线建立整套动作。真实鼠标画线在第 03 章单独展示。
- “结束”会关闭此次演示浏览器。需要长时间讲解时，可在结束前暂停。

## 自动化覆盖范围

| 章节ID | 展示内容 | 实际范围 |
| --- | --- | --- |
| `dictionary` | 动作字典、组别和难度筛选、详情 | 实际点击；视频和评论只展示入口，不保证媒体播放或发表成功 |
| `setup` | 成套名称、内置选手、场地 | 实际填写和选择 |
| `draw` | 画技巧路线、添加两项动作 | 真实鼠标画线、动作弹窗写入；未覆盖所有画笔和连接组合 |
| `oob` | 单脚落地出界、ND与清除 | 实际设置弹窗；校验扣分再清除 |
| `quick` | 快速自动评分、再次打开同一成绩 | 校验总分公式和同一次成绩稳定性 |
| `automatic` | 路线动画后自动评分 | 等待真实动画完成 |
| `d-only` | 播放后只给D | 校验无E结果标记 |
| `custom` | 自定义E=8.500 | 填写评分弹窗并校验结果 |
| `manual` | E裁拖卡、撤销、逐路线确认、艺术总评 | 使用真实拖放事件和页面判罚函数；未覆盖每张D/E卡及所有规则 |
| `cancel` | 取消执裁 | 校验路线和会话恢复 |
| `history` | 自动保存成绩、E分详情、载回 | 部分通过现有接口打开；不代表跨刷新、完整字段迁移均正确 |
| `share` | 本地分享编码生成和解析 | 内部接口演示，不提交云端、不代表全部字段无损 |
| `music` | 本地WAV导入、播放、音量、暂停 | 使用脚本合成的轻声音频；不依赖版权音乐 |
| `leaderboard` | 奖牌榜样式 | **明确标注DEMO的模拟读取**，不读取真实排行 |
| `workspace` | 新建工作区、切回原路线 | 调用现有接口，仅校验路线数量 |
| `edit` | 删除动作、原成绩失效 | 校验需要重新算分标记 |
| `export` | 下载成绩明细PNG | 调用页面已有导出，等待真实下载事件 |
| `tools` | 兑换表单、素材上传表单、缓存统计 | **只展示入口/统计**，不兑换、不上传、不删除缓存 |

尚未自动覆盖：完整音乐打点与拖拽对齐、音乐现场回放、3D模型、全部绘图工具、轨迹移动/重排/撤销、每个选手、每张判罚卡、所有规则分支、手机触屏、真实云端分享与发布、扣币、账号认证、素材/评论提交、审核后台、数据库权限、打印机和网络异常的全部组合。项目原有教程和录音入口也未启用。

因此，“所有功能跑一遍”在这里落实为**主要模块逐章展示 + 明确列出未覆盖项**，不能把它称为全量验收。需要上线验收时，应另建规则测试、业务集成测试和独立测试环境。

## 常用参数

```powershell
# 只展示评分相关章节
node run-demo.cjs --only quick,automatic,d-only,custom,manual,cancel

# 快速无界面检查（仍保留业务动画时长）
node run-demo.cjs --headless --fast --only quick,custom,edit

# 录制画面，视频不包含系统音频
node run-demo.cjs --record

# 使用已启动的页面（同样阻止真实HTTP写入）
node run-demo.cjs --url http://127.0.0.1:8000/

# 使用已安装的Edge；录制仍可能需要Playwright的ffmpeg组件
node run-demo.cjs --channel msedge

# 脚本自身、静态服务及页面接口契约自检
npm.cmd run check
```

`--url` 指向现有 HTTP(S) 页面，只要版本和选择器相同即可；默认推荐用完整本地项目。不要把 `file://` 地址作为目标。

## 执行记录与排错

结果保存在 `demo/demo-results/<时间>/`：

- `report.json`：每章 `passed / failed / skipped / stopped / not-selected`，页面错误、HTTP失败、模拟/拦截请求和明确的未覆盖项。
- `trace.zip`：浏览器交互轨迹，可运行 `npx.cmd playwright show-trace "记录目录\trace.zip"` 检查。
- `*-failed.png`：失败章节的现场截图。
- `video/*.webm`：加 `--record` 时生成；画面没有配音或系统声音。
- 网页实际下载的成绩明细图片。

章节失败会继续尝试下一章，不会伪装成通过。启动失败、任一章节失败或用户提前结束时退出码为1。未选、跳过和未覆盖的能力都不计作通过。页面报错和媒体404会另外列在报告中；即使章节通过，也需要查看这些错误。

下载超时：检查 `html2canvas` CDN 是否加载、媒体是否跨域或缺失。音乐章节失败：检查浏览器播放策略、IndexedDB、音乐管理模块以及同名元素问题。找不到 `scoring_session.js`：先应用上一批 A/B 更新。找不到 `playwright`：在 `demo` 目录运行安装命令。浏览器启动报权限错误：换到允许启动浏览器的本机终端，脚本不会修改安全设置。

## 演示数据与隔离方式

每次启动新建临时浏览器上下文，不载入真实账号或已有本地存储。脚本拦截所有非 GET/HEAD/OPTIONS 的 HTTP 请求；数据库读取由演示数据代替，其他外部XHR/Fetch（媒体除外）也不读取真实业务数据。静态CDN、图片、音视频仍可能联网。Service Worker被关闭以保证网络拦截覆盖。没有“开启真实付费/发布”的开关。

脚本不会自动接受确认框或填写用户名、密码、兑换码。载回历史前仅清空独立演示环境的样例画板，以免点击覆盖确认。共享接口仅编码/解码，不向别人的账号发送内容。

## 本次交付与验证边界

新增 `run-demo.cjs`、`demo-support.cjs`、`self-check.cjs`、`package.json` 和本说明；业务源码未修改。依赖固定为 Playwright 1.58.2，以保持脚本API稳定，未使用“最新版”浮动依赖。

已通过28项脚本语法、静态服务、HTTP写入拦截、样例音频和页面接口契约自检。**当前环境启动Chromium受系统权限限制（spawn EPERM），未完成真实浏览器全程联调**；18个章节是已编写的演示步骤，不能称为18项已通过的浏览器测试。请先在本机运行 `--only quick,custom,edit --fast`，查看结果后再面向用户展示完整流程。

Playwright官方说明：[浏览器上下文隔离](https://playwright.dev/docs/browser-contexts)、[网络模拟](https://playwright.dev/docs/network)、[视频录制](https://playwright.dev/docs/videos)。


C版兼容更新：历史卡片与E分历史弹窗同时识别新版数据属性和旧版按钮；仍须保留前一份演示包的 demo-support.cjs、package.json 等配套文件。


## D33累计整理验证

`node d33-release-flow.cjs --headless --record --reference-video /path/to/original.mp4`验证主页面及正式示例的96.25秒整套。`node d33-example-library.cjs --headless`验证示例入口、派生文件和复制工作区的音乐附件隔离。`node d33-release-viewport.cjs --headless`检查固定机位下的可见范围。依赖Playwright及其浏览器；可以用--executable指定本地Chromium。测试默认使用本地CDN夹具并拦截外部写入，不连接生产数据库做修改。

本批默认参考舞句69版本及2个当前技术视觉试作，工程与D32字节一致。不要重新运行或恢复被剔除的D23粗拼接脚本来生成正式示例。主工程变化后由scripts/build-qin-example.cjs生成关联导出。


## D34 JSON素材加载

主页面异步加载assets/reference/qin-xinyi/catalog.json与71个版本JSON，完成校验后整体提交。`node json-assets-flow.cjs --headless`检查加载延迟、未提交输入/焦点保持、404、损坏重试，以及正式示例不依赖共享库请求。`node ../tests/d34_json_assets.cjs`检查身份哈希、不可变版本与索引维护；`node ../scripts/reindex-reference-pack.cjs --write`仅在审核后登记新增JSON版本。旧构建模块已归档，不作为新素材数据源。
