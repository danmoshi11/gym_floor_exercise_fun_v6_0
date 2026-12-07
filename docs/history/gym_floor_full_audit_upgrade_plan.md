# 自由操编排、评分与游玩流程审查及升级方案

日期：2026-10-25（北京时间）  
状态：**已形成v1.1-AB及v1.2-C工程更新；未直接覆盖用户原项目、未修改GitHub或线上数据库。原基线审查保留，当前进展以第9、10节为准。**

## 1. 审查基线与边界

- 仓库：https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0
- 分支：main；固定审查提交：`9502c179687f6fcb9bbd4d4fce2129509796cfa0`。本轮开始时确认与上一轮一致。
- 覆盖全仓62个文本文件：32个JavaScript、7个HTML、11个Python、5个SQL、1个JSON、3个Markdown、2个TXT及1份JavaScript备份。图片、音视频与模型只核对路径，不分析媒体字节内容。
- 对业务入口、评分、恢复、分享、音乐、金币、上传进行调用链审查；调试页检查脚本、内联代码与调用契约；维护脚本检查语法、数据格式和文件写入方式，未执行其真实写入流程。
- JavaScript与备份共33个解析单元，加上8个HTML内联脚本，共41个语法解析单元未发现语法错误；11个Python文件通过AST语法解析。SQL为静态审查，没有连接数据库执行。
- 使用原代码进行了31组JavaScript函数级隔离实验和3组Python后端实验。隔离实验用模拟DOM/云端返回值，只验证指定逻辑；不等同于整站浏览器、触屏、真实音频或线上数据库联调。
- 未上传/删除线上数据，未修改GitHub仓库或用户原项目；检查脚本与源码副本仅用于本次审查。本地尚未提交的代码不在基线内。

### 结论

问题集中在四个根因：**同一全局对象有多个实现；成套状态散落在多处；算分与展示、回放互相调用；保存/分享没有统一的数据契约。** 单独修按钮或继续添加条件拦截，会反复出现“这条入口正常，换个入口又坏”。建议分批稳定核心流程，再逐步抽出服务和状态层。

用户已采纳的四个方向纳入本计划：①稳定评分；②统一成套状态；③统一视频上传方案；④完善体验与后续扩展。审查阶段形成问题清单；用户已授权开始实施，首批有变动的代码文件按第9节交付。

## 2. 整条业务流程与检查结果

| 阶段 | 用户行为 | 当前主要风险 | 升级后的出口条件 |
|---|---|---|---|
| 进入与初始化 | 加载首页、新建草稿、配置选手/场地 | 缺脚本、多个初始化入口、实例与全局模式不同步 | 依赖就绪；明确草稿ID、模式与规则版本 |
| 编排 | 画技巧线/舞蹈线/点、选动作、连接、出界 | 有效性残留、删动作后判罚错位、修改未使成绩过期 | 所有修改经过命令；版本递增；关联数据有效 |
| 预览D分 | 观察DV/CR/CV/下法与警告 | 分项认定不同、缺下法扣分被清零、边界崩溃 | 纯函数产生报告；警告、分项与合计一致 |
| 开始表演 | 自动、手动、自定义或只看D分 | 多维模式混用；随机重复计算 | 新建一次表演会话，锁定输入版本与评分模式 |
| 手动执裁 | 拖卡、撤销、取消、全局艺术评定 | 旧脚本覆盖、D判罚丢字段、扣分未汇总 | 结构化判罚；确认/取消语义明确；只结算一次 |
| 音乐编排 | 选曲、打点、匹配轨迹、封存 | 双音频实例、时间区间校验不完整 | 单一比赛播放器；时间轴完整、可恢复 |
| 观赏与回放 | 播放/暂停/跳过/重播 | 普通和音乐入口被覆盖；回放会重新算分 | 回放只消费已有结果；退出清理全部会话资源 |
| 成绩 | 展示、打印、导出 | E分覆盖、自定义值丢失、ND漏算 | 展示/导出/历史使用同一份结果快照 |
| 保存与恢复 | 切草稿、加载历史、保存多次评分 | 状态串套、历史重置、撤销只提示不恢复 | 完整文档原子恢复；不继承上个草稿的字段 |
| 分享与冲榜 | 生成提取码、导入、付金币公开发布 | 数据缺失、私密/公开混用、资格和扣费分散 | 分享可往返；发布有资格校验、幂等和失败补偿 |
| 素材与社区 | 上传、评论、审核 | 双后端、前端密码、孤立文件、分页不完整 | 一个可信上传入口；授权、审核、补偿与分页闭环 |

## 3. 问题清单

标记说明：**复现**表示原函数在隔离输入下观察到该行为；**静态确认**表示可从固定提交的调用或数据流直接确认；**待查**表示需要线上配置或真实浏览器验证。P1应优先修复，P2为随后处理；涉及尚未加载模块或公开服务的条目已注明触发条件。数值规则是否符合目标体操规则另见第6节，不能将本报告理解为FIG合规认证。

### 评分与比赛结果

#### S01｜首轮手动扣分未汇总进最终 E 分

- 优先级/证据：P1；复现 T01。
- 位置：[app.js:2593](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2593)；[app.js:2649](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2649)。
- 问题与影响：打分前生成 E 报告，随后只更新轨迹扣分；结束时手动分支没有重新计算。扣 0.5 后仍显示 10，重新汇总才是 9.5。
- 更新方案：将执行扣分、摔倒和艺术判罚组成一次成绩输入，确认后统一结算；显示面板不再负责算分。

#### S02｜D 裁判罚在保存时丢失语义

- 优先级/证据：P1；复现 T03。
- 位置：[jury_system.js:491](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/jury_system.js#L491)；[d_score.js:13](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L13)。
- 问题与影响：确认卡片时没有保留 isDScore、rawAction 等属性，D 引擎无法识别无难度、无连接或降组判罚。
- 更新方案：保存结构化 ruleId、scope、targetInstanceId、action，D/E 判罚各自处理。

#### S03｜出界扣分未进入最终总分

- 优先级/证据：P1；复现 T16。
- 位置：[app.js:2567](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2567)；[app.js:2705](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2705)。
- 问题与影响：轨迹 nd 会显示在侧栏，但最终总分只算 D+E。D=4、E=8、nd=-0.3 时保存为 12.000；若该扣分应生效，应为 11.700。
- 更新方案：将中性扣分统一存为正数 ND，最终只在一个位置计算 total=D+E-ND；逐项核对旧数据的负号。

#### S04｜缺下法的 -0.5 被后续逻辑清零

- 优先级/证据：P1；复现 T05。
- 位置：[d_score.js:138](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L138)；[d_score.js:162](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L162)。
- 问题与影响：代码先写入 -0.5 并生成警告，随后重置 dmtBonus，实际没有扣除；警告与算式不一致。
- 更新方案：将下法奖励与缺项扣罚拆为不同字段，避免共用一个可正可负的奖励字段。规则数值仍需确认。

#### S05｜DV、CR、CV 使用不同的有效性判断

- 优先级/证据：P1；复现 T06/T07。
- 位置：[d_score.js:184](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L184)；[d_score.js:232](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L232)。
- 问题与影响：两个标记无效的舞蹈动作仍可触发 CR1=0.5；无效动作参与的连接仍可产生 CV=0.2。
- 更新方案：先统一生成每个动作在 DV/CR/CV/下法方面的认定结果，再计算各分项；具体认定条件由规则配置控制。

#### S06｜撤销判罚后无效标记残留

- 优先级/证据：P1；复现 T08。
- 位置：[d_score.js:17](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L17)；[d_score.js:35](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L35)。
- 问题与影响：添加 no_dv 后再移除判罚，track.figNoDV 已恢复 false，但 skill.figInvalid 仍为 true，DV 继续为 0。
- 更新方案：计算引擎返回认定结果，避免修改原始动作；每次从原始输入重新推导有效性。

#### S07｜边界成套和旧格式会让 D 引擎抛错

- 优先级/证据：P1；复现 T09/T10。
- 位置：[d_score.js:145](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L145)；[d_score.js:252](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/d_score.js#L252)。
- 问题与影响：三条起点均出界的技巧串会访问不存在的 lastValidLine.skills；旧轨迹缺少 connections 时也会抛错。
- 更新方案：在边界处校验并规范化轨迹；没有有效下法时返回结构化警告，旧连接数组通过版本迁移补齐。

#### S08｜同一次表演会再次随机算分

- 优先级/证据：P1；复现 T17。
- 位置：[app.js:2636](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2636)；[app.js:2699](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2699)。
- 问题与影响：播放前已生成 E 分与摔倒信息，打开成绩单又重新调用随机引擎；已有 isFrozen 标记也不保证复用。
- 更新方案：每次“新表演”创建一次 performanceId 和随机种子；动画、成绩单、分享和历史读取同一份不可变结果。

#### S09｜自定义输入的 E 分可能被自动分覆盖

- 优先级/证据：P1；复现 T18。
- 位置：[app.js:2931](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2931)；[app.js:2699](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2699)。
- 问题与影响：自定义报告写入 9.123 后，auto_e 结算分支会调用默认随机引擎覆盖该值。
- 更新方案：明确区分 auto、manual、custom、d_only，按评分类别选择唯一计算路径。

#### S10｜修改动作后分数和扣分关联未同步失效

- 优先级/证据：P1；复现 T19/T26。
- 位置：[app.js:2497](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2497)；[app.js:2503](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2503)；[app.js:743](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L743)。
- 问题与影响：删除轨迹后冻结报告仍有效，needsRecalculation 仍为 false；删除动作后旧 skillIdx 判罚和扣分总数继续存在。
- 更新方案：所有写操作经过统一命令入口，递增 routineRevision；动作实例使用稳定 ID，删除时处理其判罚、连接和时间轴关联。

#### S11｜错误被“10 分安全模式”掩盖

- 优先级/证据：P1；复现 T23/T31。
- 位置：[rules_engine.js:46](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/rules_engine.js#L46)；[e_score.js:97](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/e_score.js#L97)；[app.js:2642](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2642)。
- 问题与影响：空手动成套的规则扫描返回数组，调用方按对象读取 warnings 会抛错；异常降级代码随后构造 E=10 的正常形状报告。
- 更新方案：空输入固定返回同一结构；计算失败返回 failed 状态及原因，不生成可分享或冲榜的有效成绩。

### 草稿、历史、导入与状态恢复

#### F01｜后加载的旧裁判覆盖新控制器

- 优先级/证据：P1；复现 T02。
- 位置：[index.html:1341](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/index.html#L1341)；[index.html:1365](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/index.html#L1365)。
- 问题与影响：两个文件重新赋值 ManualJurySystem，后者覆盖 0.8 上限和完成按钮锁定；两张 0.5 卡可累计到 1.0。
- 更新方案：确定一个唯一实现，再合并确实需要的行为；0.8 上限与摔倒 1.0 的口径先确认，不能机械恢复硬截断。

#### F02｜草稿切换只隔离部分状态

- 优先级/证据：P1；复现 T04。
- 位置：[controllers/workspace_controller.js:21](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/workspace_controller.js#L21)；[controllers/workspace_controller.js:200](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/workspace_controller.js#L200)。
- 问题与影响：切到空白 B 后，仍带着 A 的 E=8.2 和 manual_e；草稿池没有保存、恢复完整评分上下文。
- 更新方案：统一保存和加载 RoutineDocument，同时清理播放会话、弹窗和临时拖拽状态。

#### F03｜多条恢复入口的数据契约不一致

- 优先级/证据：P1；静态确认。
- 位置：[app.js:3338](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3338)；[app.js:3551](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3551)；[app.js:849](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L849)。
- 问题与影响：常用 loadRoutine 没有完整回填 musicMarkers/placedActions；其他恢复函数又仅在字段存在时覆盖，缺失字段可能沿用上一成套。
- 更新方案：统一 migrate→validate→hydrate 流程；缺失可选字段明确置空，禁止条件式叠加恢复。

#### F04｜E 分报告误赋给 D 分报告

- 优先级/证据：P2；静态确认，影响通常被后续重算遮盖。
- 位置：[app.js:3382](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3382)；[app.js:3422](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3422)。
- 问题与影响：有 E 分历史时，currentScoreReport 被设成 latestRecord.eScoreReport。随后 updateUIRoutineList 通常会重新算 D 分，因此不能直接断言每次加载都显示错误 D 分。
- 更新方案：修正赋值来源，并移除“先赋错、后重算遮盖”的隐含依赖。

#### F05｜所谓 E 分历史没有持续追加

- 优先级/证据：P1；复现 T25。
- 位置：[app.js:3060](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3060)；[app.js:3090](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3090)。
- 问题与影响：每次保存新 routine 时都重新创建只含当前报告的单元素数组，没有追加 currentRoutineData.eScoreHistory；旧记录未进入新保存版本。
- 更新方案：成套 ID、修订版本、表演 ID 分开；同一成套的表演历史以 append 方式保存，另存副本时再新建成套。

#### F06｜分享不能完整往返恢复业务数据

- 优先级/证据：P1；复现 T12/T13。
- 位置：[share_engine.js:7](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/share_engine.js#L7)；[share_engine.js:28](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/share_engine.js#L28)；[app.js:3151](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3151)。
- 问题与影响：音乐、打点、audioSync、出界和实例 ghost 状态未完整编码；从历史分享还漏传选手及 D/E 报告，E 分被固定传为 0。
- 更新方案：分享使用带 schemaVersion 的完整业务快照；媒体本地资源必须注明需重新绑定，不能承诺跨设备自动可用。

#### F07｜导入动作直接引用全局字典对象

- 优先级/证据：P1；复现 T11。
- 位置：[share_engine.js:86](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/share_engine.js#L86)。
- 问题与影响：parseShareCode 返回 skillsData.find 的原对象；修改导入动作的 figInvalid，会改变动作目录本身，影响后续成套。
- 更新方案：字典视为只读；每次添加、迁移或导入都创建独立动作实例，只保存 skillUid 与实例属性。

#### F08｜撤销、重做和“保存成功”未完整落到业务数据

- 优先级/证据：P1；复现 T21；保存范围静态确认。
- 位置：[flow_state_manager.js:172](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/flow_state_manager.js#L172)；[flow_state_manager.js:267](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/flow_state_manager.js#L267)；[flow_state_manager.js:549](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/flow_state_manager.js#L549)。
- 问题与影响：undo 只返回快照，快捷键没有应用返回值；save 只复制 currentRoutineData，不含 canvasManager.tracks，也没有写入持久存储。
- 更新方案：撤销栈保存完整命令或完整文档快照；持久保存成功后再清除 dirty；UI 状态保存与成套存盘使用不同名称。

#### F09｜缓存清理会删新留旧

- 优先级/证据：P1，恢复模块前处理；复现 T27，目前首页未加载该文件。
- 位置：[controllers/cache_manager.js:10](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/cache_manager.js#L10)；[controllers/cache_manager.js:82](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/cache_manager.js#L82)。
- 问题与影响：历史用 unshift 把新记录放在前面，清理却用 slice(-20)/slice(-5) 保留末尾。21 条测试中最新第21条被删，最旧第1条被保留。
- 更新方案：先修保留顺序，并把成套存档与可清理缓存分开；仅修复 script 路径会激活这处问题。

#### F10｜取消执裁没有完整结束会话

- 优先级/证据：P2；静态确认。
- 位置：[jury_system.js:14](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/jury_system.js#L14)。
- 问题与影响：abortJury 只重置报告和隐藏面板，未清理已确认轨迹扣分、nextCallback 和当前播放模式等会话数据。
- 更新方案：定义取消是回滚本次还是保留已确认结果；通过一个 cancelSession 入口恢复快照、解除锁并停止动画。

### 音乐、回放和格式兼容

#### M01｜音频有两个不同实例

- 优先级/证据：P1；复现 T20。
- 位置：[app.js:4054](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L4054)；[controllers/audio_controller.js:4](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/audio_controller.js#L4)；[index.html:517](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/index.html#L517)。
- 问题与影响：顶层 const AudioEngine 与 window.AudioEngine 不相等；前者没有 stop，后者有。无前缀的 stop 按钮与读取 window.AudioEngine 的画布并不共享同一个对象。
- 更新方案：统一 AudioService 所有权；所有 UI 和回放控制都调用同一实例，音乐库试听与比赛播放则明确独立。

#### M02｜音乐观赏入口被扩展脚本覆盖

- 优先级/证据：P1；复现 T28。
- 位置：[app.js:583](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L583)；[controllers/app_controller.js:18](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/app_controller.js#L18)。
- 问题与影响：app.js 中针对 placedActions 的音乐分流逻辑，被扩展版本替换成普通 triggerFinishAnimation。
- 更新方案：观赏入口统一读取业务状态，由 PlaybackService 决定普通或音乐播放，禁止加载时覆盖方法。

#### M03｜音乐封存只比较数组长度

- 优先级/证据：P2，导入边界；复现 T29。
- 位置：[music_flow_controller.js:931](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/music_flow_controller.js#L931)。
- 问题与影响：函数对两个轨迹、两个 placedActions、但只有一个音乐区间的数据也会进入 phase3，只有一条轨迹获得时间戳。正常 UI 部分保护了该条件，旧存档和入口调用仍缺服务层校验。
- 更新方案：验证标记有序、有限、无重复并在时长内；每个需要展示的轨迹都必须有合法区间，按 trackId 校验覆盖和唯一性。

#### M04｜音乐选择与本地保存接受格式不同

- 优先级/证据：P2；复现 T24。
- 位置：[music_uploads.js:127](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/music_uploads.js#L127)；[music_manager.js:36](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/music_manager.js#L36)。
- 问题与影响：选择器宣称支持 M4A，底层 saveAudio 却返回 null；上层保存调用没有验证非空结果，可能继续显示成功。
- 更新方案：共用格式与大小校验器；空结果和错误必须阻断后续成功 UI。

#### M05｜跳过普通观赏后仍标记为动画中

- 优先级/证据：P2；复现 T22。
- 位置：[canvas.js:784](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/canvas.js#L784)。
- 问题与影响：skip 按钮只设置局部 isSkipped 并调用结束回调，没有将 isAnimating 复位 false。
- 更新方案：普通、音乐播放都使用同一套 stop/finish/cancel 生命周期，确保回调只触发一次。

#### M06｜重复加载本地音频未管理 Blob URL 生命周期

- 优先级/证据：P2；静态资源管理缺口。
- 位置：[app.js:4156](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L4156)；[music_library.js:299](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/music_library.js#L299)。
- 问题与影响：多处 createObjectURL 产生的 URL 没有对应的统一 revoke；重复选曲和刷新曲库时存在资源长期保留风险，本轮未测量实际内存增量。
- 更新方案：由媒体资源管理器拥有 URL，在切歌、删除、销毁时释放，并用真实浏览器测量验证。

### 分享、排行榜、金币

#### C01｜成绩页冲榜按默认参数保存为非公开

- 优先级/证据：P1；复现 T15。
- 位置：[app.js:2923](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2923)；[supabase.js:67](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/supabase.js#L67)。
- 问题与影响：uploadRoutine 的 isPublic 默认 false；榜单只显示 true。该路径与历史页显式传 true 的行为不同。
- 更新方案：拆成 publishRankedPerformance 与 createShare，避免通过布尔参数和默认值区分两个业务。

#### C02｜历史页可绕过自己的资格要求

- 优先级/证据：P1；复现 T14。
- 位置：[app.js:3174](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3174)。
- 问题与影响：历史保存字段为 gymnastMode，校验却读 gMode，且未检查 playbackMode。带总分文本的 custom/manual 记录可走公开上传分支。
- 更新方案：所有入口使用同一资格函数，按结构化模式、选手、结果版本校验，不能从展示字符串判断资格。

#### C03｜扣金币与发布没有事务及重试契约

- 优先级/证据：P1；静态确认。
- 位置：[app.js:2916](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L2916)；[app.js:3210](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L3210)；[supabase.js:67](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/supabase.js#L67)。
- 问题与影响：调用方先扣虚拟金币，没有 await 明确成功，也没有失败回滚；上传没有 operationId，重复点击可形成多次扣费或记录。
- 更新方案：返回明确成功/失败结果，发布按钮禁重入；operationId 保证幂等。若在线竞技需要可信余额，扣费和发布应放到同一可信事务中。

#### C04｜排行榜资格、成绩、金币均由客户端决定

- 优先级/证据：P1，公开竞技边界；代码路径确认，线上权限待查。
- 位置：[supabase.js:111](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/supabase.js#L111)；[app.js:159](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L159)。
- 问题与影响：当前客户端直接提供 d_score/e_score/total_score，金币在 localStorage；昵称不能替代身份。是否能由任意请求写库，取决于线上真实 grants/RLS，本轮没有测试。
- 更新方案：保留离线游客游玩；公开竞技使用身份、服务端资格与结果校验，明确规则版本及赛季。不要把客户端 isFrozen 当可信防篡改证明。

### 上传、社区、后端与权限

#### U01｜审核后台仍调用不存在的接口

- 优先级/证据：P2；静态接口对照确认。
- 位置：[admin.html:73](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/admin.html#L73)；[server.py:102](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/server.py#L102)。
- 问题与影响：后台请求 pending/approve/reject，server.py 只实现 upload_direct；/admin 返回首页。
- 更新方案：建议以现有前端主要使用的 Supabase 路径为主，明确是否保留本地审核模式，再统一审核状态和接口。

#### U02｜本地视频更新器可能写坏动作库

- 优先级/证据：P1，启用本地上传时；Python 隔离复现3项。
- 位置：[server.py:28](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/server.py#L28)；[server.py:149](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/server.py#L149)。
- 问题与影响：嵌套 videos 的解析漏报已有视频；无视频动作更新后出现 JavaScript SyntaxError；旧对象视频格式触发 IndexError。
- 更新方案：停止运行时正则改写 data.js；媒体元数据使用结构化存储。保留离线维护时须临时文件、解析校验、备份和原子替换。

#### U03｜上传密码只在浏览器校验

- 优先级/证据：P1，开放上传前；静态确认，线上策略待核查。
- 位置：[media_upload.js:147](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/media_upload.js#L147)；[sql/skill_videos.sql:33](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/sql/skill_videos.sql#L33)。
- 问题与影响：密码随配置下发，SQL 的 INSERT 策略又无条件允许；这些代码不能证明只有获授权的人能上传。
- 更新方案：读可公开，写应绑定真实身份、角色或服务端验证的授权；额度、类型、大小和审核必须在可信端执行。

#### U04｜用户文本直接进入 HTML

- 优先级/证据：P1；静态数据流确认，未执行注入。
- 位置：[app.js:1520](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L1520)；[supabase.js:208](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/supabase.js#L208)；[app.js:140](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L140)。
- 问题与影响：评论、昵称、成套名称及部分通知以模板插入 innerHTML，形成注入入口；同类问题也见文件名渲染。
- 更新方案：默认使用 textContent 和事件监听器；必须展示富文本的固定模板与用户文本分离，必要时使用白名单清洗。

#### U05｜视频文件上传成功、元数据失败时未清理

- 优先级/证据：P2；复现 T30。
- 位置：[supabase.js:404](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/supabase.js#L404)。
- 问题与影响：模拟数据库插入失败后，Storage 已上传1个文件、清理调用为0，留下孤立对象；音乐上传有补偿尝试，视频上传缺少同样机制。
- 更新方案：上传会话记录对象路径，失败补偿并保留可重试状态；定期清理无人引用的待提交对象。

#### U06｜视频槽位用记录数代替实际空槽

- 优先级/证据：P2；静态确认。
- 位置：[app.js:1429](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L1429)；[supabase.js:445](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/supabase.js#L445)。
- 问题与影响：slotIndex 直接等于云端记录数；仅剩 slot1 时仍会选 slot1。预置视频与云端视频总数限制也仅在 UI 组合。
- 更新方案：使用实际空槽集合；槽位预留与唯一约束由可信端保证，统一定义预置素材是否占用两个槽位。

#### U07｜评论“查看更多”不能取得十条之后的数据

- 优先级/证据：P2；静态确认。
- 位置：[app.js:1488](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L1488)；[app.js:1548](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/app.js#L1548)。
- 问题与影响：第一次查询只拿最早10条，查看更多只追加内存缓存，之后隐藏按钮，没有真正请求下一页。
- 更新方案：按 created_at+id 游标分页，展示剩余数量与实际可加载范围一致。

#### U08｜本地上传服务缺少部署边界

- 优先级/证据：P1，公开部署本地服务时；静态确认，未主动探测。
- 位置：[server.py:114](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/server.py#L114)；[server.py:308](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/server.py#L308)。
- 问题与影响：上传接口缺身份验证、类型/大小约束及文件名和目标路径校验；输入还直接拼入 JavaScript。服务默认绑定所有网卡并开启 debug。
- 更新方案：公开部署前收紧身份、请求限额、文件类型、路径归属及调试配置；禁止以用户输入直接生成可执行源码。

### 工程完整性与维护

#### E01｜首页引用5个不存在的脚本

- 优先级/证据：P1/P2，按入口影响；仓库路径对照确认。
- 位置：[index.html:1346](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/index.html#L1346)。
- 问题与影响：music_recorder 没有对应文件，另4项对应功能文件实际在 controllers 下；不能只把整个目录名前缀统一替换。
- 更新方案：先确认唯一模块清单；修路径时同时处理 F09，恢复不存在的功能需明确实现范围。

#### E02｜动作库有2条视频指向仓库中不存在的文件

- 优先级/证据：P2；动作库资源路径对照确认。
- 位置：[data.js:1296](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/data.js#L1296)。
- 问题与影响：缺少 5_301_540_Shang_Chunsong_CHN.mp4 和 5_301_720_Qiu_Qiyuan_CHN.mp4。这里只验证仓库相对路径，没有实际请求线上媒体。
- 更新方案：核对真实文件并修正引用；加载失败时显示明确替代内容。

#### E03｜仓库不能完整重建云端业务结构

- 优先级/证据：P2；SQL 文件覆盖范围确认。
- 位置：[sql/music_pool.sql:1](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/sql/music_pool.sql#L1)；[supabase.js:111](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/supabase.js#L111)；[music_uploads.js:304](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/music_uploads.js#L304)。
- 问题与影响：music_pool.sql 为空；现有 SQL 没有给出 global_leaderboard、music_audit_queue 等完整建表及权限契约。不能据此断言线上表不存在。
- 更新方案：导出并核对真实 schema，纳入版本化迁移；建表、索引、唯一约束、角色、RLS 和 Storage 策略一起管理。

#### E04｜依赖与回归检查没有锁定完整运行基线

- 优先级/证据：P2；静态确认。
- 位置：[index.html:7](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/index.html#L7)；[index.html:1357](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/index.html#L1357)；[requirements.txt:1](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/requirements.txt#L1)。
- 问题与影响：部分 CDN 依赖只锁主版本或直接运行时获取，Python 依赖未锁版本；仓库调试页不等同于自动回归测试。
- 更新方案：记录当前已验证版本后再锁依赖；增加纯评分、序列化、状态、交易及真实浏览器冒烟检查。

#### E05｜教程演示与真实业务流程不一致

- 优先级/证据：P2，教程恢复前处理；静态确认。
- 位置：[controllers/simple_tutorial.js:376](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/simple_tutorial.js#L376)；[controllers/simple_tutorial.js:391](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/controllers/simple_tutorial.js#L391)。
- 问题与影响：部分演示只在画布 ctx 上画图，没有创建真实轨迹；使用 querySelector 的 :has-text 选择器也不属于浏览器 CSS 选择器。
- 更新方案：教程改为调用正式业务命令，在独立演示草稿中执行；验收时确认演示结果进入真正的动作和成绩数据。

#### E06｜维护脚本仍混用旧媒体字段和文本替换

- 优先级/证据：P2，维护操作；静态写入路径检查，未运行写脚本。
- 位置：[scripts/safe_update_video.py:110](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/scripts/safe_update_video.py#L110)；[scripts/simple_replace_video.py:409](https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0/blob/9502c179687f6fcb9bbd4d4fce2129509796cfa0/scripts/simple_replace_video.py#L409)。
- 问题与影响：多份脚本直接改 data.js，部分只识别单个 video，不兼容嵌套 videos；备份和校验策略也不一致。
- 更新方案：统一结构化素材清单、dry-run 差异预览、带时间版本的备份、写前后解析检查；保留脚本但注明适用数据版本。

## 4. 系统升级方案

### 4.1 保留现有界面，先建立六个明确职责

无需为了修复本轮问题立即迁移到React或重做UI。先在现有JavaScript结构中拆出以下职责，再评估是否迁移构建工具。

| 职责 | 负责什么 | 必须满足的约束 |
|---|---|---|
| 成套存储与命令 | 新建、编辑、复制、删除、载入、修订版本 | 一个草稿一份文档；只有命令入口能修改业务数据 |
| 规则与评分 | DV/CR/CV/下法、E判罚、ND、总分 | 不读DOM；不改原输入；输入和规则版本相同则认定结果相同 |
| 表演会话 | 开始新比赛、手动判罚、确认或取消 | 一次表演一个ID；自动模拟的种子与结果固定；结束只提交一次 |
| 播放 | 普通动画、音乐同步、暂停、跳过、重播 | 播放器只读取会话结果，不触发新算分；退出释放监听与资源 |
| 存档与序列化 | 本地持久化、旧档迁移、分享编码与校验 | 同一序列化契约；非法或不支持的数据不能部分写入当前草稿 |
| 在线业务 | 身份、发布、金币事务、素材审核 | 可信端执行资格和写权限；重复请求幂等；失败可恢复 |

建议以后通过单一命名空间或ES模块导出这些服务，取消“后加载脚本替换同名全局对象”的扩展方式。迁移期间可保留旧按钮函数作为薄适配层，每个适配层只转发到唯一实现。

### 4.2 数据模型：成套、表演、播放分开

```text
RoutineDocument
  schemaVersion / routineId / revision / updatedAt
  ruleProfileId / ruleProfileVersion
  metadata: name / floorBrand / athleteId / athleteMode
  tracks[]: trackId / type / points / connections
    skills[]: instanceId / skillUid / instanceFlags
  music: sourceType / assetId / localAudioId / markers / segmentsByTrackId
  performances[]: performanceId / routineRevision / scoringMode / seed
    structuredDeductions / dReport / eReport / neutralDeductions / total
    status: preparing | judging | completed | cancelled | failed

PlaybackSession（临时状态）
  performanceId / playing | paused | stopped / position / rate / resourceHandles
```

上述是设计字段，不是已经生成的实现。`skillUid`需能区分当前字典的不同条目；体操动作编号继续单独保存。本轮字典共132个条目、67位选手，其中1.301和1.302各对应两个不同名称，不能未经规则核对就合并删除。

修订状态与播放状态分别管理：修改动作、判罚或规则后递增revision；旧成绩保留为历史，但标明对应旧版本，不能作为当前版本冲榜。播放暂停或调整速度不改变revision。重新观看已完成表演复用原成绩，点击“再比赛一次”才创建新种子和新表演。

### 4.3 评分只结算一次，分项可解释

1. 规范化输入，校验动作、轨迹、连接、时间轴和判罚引用。
2. 计算每个动作在各分项上的认定结果，返回原因，禁止将无效标记写回字典或原始动作。
3. 汇总D分。奖励、D裁调整和缺项扣罚用独立字段，明确哪些项目按目标规则进入D、哪些作为中性扣分。
4. 根据auto/manual/custom/d_only选择唯一E路径。manual从结构化判罚计算；custom保留输入值；d_only明确不显示虚构E分；auto在新表演开始时固定随机结果。
5. 统一计算总分；ND建议存正数，避免不同模块各自相加或相减。
6. 生成不可变结果快照；动画、成绩单、打印、历史、分享和冲榜都引用该快照。

所有分项应能追溯到动作实例或全局规则。示例不变量：E在0到10之间；相同已完成表演反复打开分数不变化；无效输入不会生成满分；展示的分项与总分算式完全一致；同一次全局艺术判罚不会因重复点击而累加两次。

### 4.4 玩法模式与可信边界

| 模式 | 默认能力 | 成绩含义 | 是否进竞技榜 |
|---|---|---|---|
| 编排/D分练习 | 游客即可使用 | 规则认定的D分预览 | 否 |
| 手动执裁练习 | 添加/撤销D与E判罚 | 用户练习报告，可保存分享 | 默认否 |
| 自定义表演 | 自定义选手和E分 | 用户输入的模拟结果 | 默认否 |
| 娱乐自动模拟 | 名将属性、场地和随机波动 | 娱乐模拟，明确规则版本 | 可单独娱乐榜 |
| 公开竞技 | 可信身份和发布校验 | 固定会话结果与赛季规则 | 按统一资格校验 |

当前名将特性、场地品牌与随机摔倒可以保留为游戏机制。它们应与规则认定层分开，便于调平衡，也避免将娱乐参数误写成正式执裁规则。金币在本地的版本适合离线娱乐；一旦与公开竞技资格绑定，就需要可信账本和交易ID。

### 4.5 草稿与历史的恢复方式

- 使用同一套serialize、migrate、validate、hydrate。恢复过程先构造完整新文档，成功后一次替换当前文档，失败则保留原草稿。
- 所有草稿均保存完整业务状态；暂时的弹窗、拖拽、媒体对象和回调不放进存档。
- 历史按明确的updatedAt或表演时间排序，避免依赖数组头尾约定；保留成套修订和表演记录，不把正式存档当缓存自动清除。
- 保存本地音频的localAudioId，不将临时blob URL视为持久资源。跨设备分享时，明确显示“需要重新绑定本地音乐”。
- 加载旧分享时生成独立实例，未知动作或不支持的版本给出迁移报告，不静默丢动作。
- 草稿先做自动恢复与导出备份，再考虑自动清理；自动保存写入成功才能提示成功。

### 4.6 上传和云端方案建议

建议以现有前端正在使用的Supabase路径为主线，集中管理视频、音乐、评论、分享和排行榜。Python服务是否保留为离线素材维护工具可在实现前选择；无论选哪条路线，都应停止在公开上传请求中修改data.js。

上传统一采用“授权检查→文件校验→上传会话→保存元数据/待审核记录→确认完成”的流程。元数据失败须补偿删除或标记重试；并发槽位必须由可信端约束。后台只展示待审核状态，批准/拒绝有身份、时间及操作记录。

公开发布使用operationId：先校验资格和当前修订，再由可信端完成扣虚拟金币与发布；重试同一请求返回同一结果。私密分享使用独立入口；“不在榜上显示”不等于数据库层面的访问控制，私密数据读取权限需要单独设计。

## 5. 分批实施与交付约定

| 批次 | 目标与范围 | 可能涉及的文件（实际以改动为准） | 进入下一批前的验收 |
|---|---|---|---|
| A：固定入口与防丢数据 | 明确唯一控制器；修依赖路径；先处理反向清历史；记录基线和备份 | index.html、controllers/app_controller.js、裁判实现、cache_manager.js及必要适配文件 | 无缺脚本请求；不会自动删除最新存档；普通和音乐按钮各走正确入口 |
| B：评分稳定版 | 修D/E/ND、判罚字段、撤销认定、边界、一次表演一次结算 | d_score.js、e_score.js、rules_engine.js、唯一裁判实现、app.js相关入口 | 本报告评分复现用例改为断言预期行为；展示、导出与历史同分 |
| C：状态与存档版 | 完整文档、revision、稳定实例ID、旧档迁移、草稿隔离和历史追加 | workspace_controller.js唯一实现、flow_state_manager.js、share_engine.js、app.js；按需新增状态/迁移模块 | A→B→A完全一致；保存加载往返一致；旧档迁移不丢数据 |
| D：音乐与播放版 | 单比赛音频实例、合法时间轴、回放不重算、统一暂停/跳过/退出 | audio_controller.js、canvas.js、music_flow_controller.js、music_manager.js、music_library.js及入口适配 | 普通/音乐播放均可重复进出；M4A口径一致；不残留锁与监听 |
| E：在线闭环版 | 发布资格、幂等扣费、分享权限、上传审核、评论分页和输入处理 | supabase.js、上传模块、admin.html、server.py保留部分及数据库迁移 | 用隔离测试环境验证允许与拒绝路径；失败不吞金币、不留无主文件 |
| F：体验与扩展版 | 移动打分、教程、缓存/资源管理、诊断、社区扩展 | 仅涉及本批功能的UI及服务文件 | 桌面和触屏流程通过；教程调用真实命令；性能有实测结果 |

批次之间可能存在少量必要适配，应以“每批可以单独运行和回退”为准，不强行按文件数量切割。规则口径未定的项目先参数化，不能暗中改变现有玩法。

### 后续代码交付格式（按用户要求）

1. 本次仅交付本Markdown审查与更新计划，不交付修复代码。
2. 开始实现后，每批只发送新增/修改的代码文件；保留原相对目录，未修改文件不重复打包。
3. 修改较多时发送只含变更文件的更新包，便于覆盖；不发送整个仓库。
4. 必须删掉或停用旧文件时，在同一Markdown的变更记录中明确列出，不能仅靠遗漏文件暗示删除。
5. 每批在本文件追加：版本、修复问题ID、变更文件、替换/删除步骤、迁移要求、验证结果、已知限制及回退方式。
6. 新增SQL需注明执行顺序及对现有数据的影响；数据库与存档迁移先备份，再在测试副本验证。不得把未执行的线上验证写成“已通过”。

## 6. 实现前需要明确的规则与产品决定

这些问题不影响本轮代码审查，但会影响修复的正确目标，不能由AI擅自当作既定规则：

| 决策 | 当前矛盾或原因 | 建议 |
|---|---|---|
| 采用哪套体操规则/年份 | 当前存在自定义规则与娱乐参数，未声明完整规则版本 | 保存ruleProfileId/version；正式规则另以原始规则文件逐项核验 |
| 每动作0.8上限与摔倒1.0如何共存 | 恢复旧上限会直接截断摔倒扣分；D卡也不应与E卡共用数值容量 | 明确上限适用的扣分类别及作用域，例外用结构化规则表达 |
| 无DV、无CR、无CV判罚的作用域 | 当前部分标记作用于整条轨迹，卡片却投到单个动作 | 明确动作级、连接级、串级和全局级作用范围 |
| 出界、缺下法与不足动作的扣分位置 | 当前字段与警告混合，ND还有负数约定 | 对照目标规则决定计入D还是中性扣分；统一符号及取整 |
| 无E选手与d_only是否合并 | UI有“无E分”标签，自动分支却能给默认选手打E分 | 按模式显式控制，用户选择只看D时不生成虚构E分 |
| 普通回放与再次比赛的区别 | 当前多条回放会触发新的随机结果 | 分成两个按钮；回放保留结果，再比赛才产生新结果 |
| 视频审核与本地后端是否继续保留 | 交接文档、后台与现有前端路径不一致 | 推荐统一云端流程；本地后端按离线用途保留或停用 |
| 娱乐榜与竞技榜、金币收费 | 本地金币与客户端结果无法独立证明公平 | 游客娱乐可保留；竞技另做可信事务、赛季与资格要求 |

## 7. 尚未完成的验证与发布门槛

本轮不能声称“整个项目测试通过”。以下需在实现阶段及有实际运行环境后补齐：

- 真实浏览器：全新访问、旧localStorage、存储损坏/满额、CDN断开、无网络、慢网、后台切换、刷新恢复。
- 实际交互：触屏拖卡及不依赖拖拽的点击替代；编辑时快捷键不抢输入框；取消、返回、切草稿可退出流程。
- 音频：固定WaveSurfer版本后验证play/pause/finish及解除监听的契约；加载失败、拖动进度、倍速、曲终、反复进出不重复回调。当前代码的un调用不应未经核对直接照搬。
- 云端：真实建表、grants/RLS、Storage策略、角色与审核权限、并发槽位、元数据失败补偿、私密分享读取范围。仅审查仓库SQL不足以确定线上权限。
- 安全：用户输入显示为纯文本；授权拒绝路径、限额、文件类型与大小校验；本地后端若公开则验证部署参数。
- 规则：提供目标规则原文后逐项验证DV、CR、CV、重复动作、下法、出界、短成套和艺术扣分；本轮未进行官方规则合规核验。
- 资源与性能：两条缺失视频的修复、音频Blob生命周期、长时间使用内存、低性能移动设备；3D入口当前明确提示未开放并立即return，不能算作本轮已开放功能故障。

### 核心回归场景

| 场景 | 期望结果 |
|---|---|
| 手动扣0.5，再扣全局艺术0.1 | 预期E=9.4；明细与总扣分一致；重复打开成绩不再次扣 |
| 自动表演结束、打印、回放、分享 | 同一performanceId下分数和摔倒位置不变化 |
| 自定义输入9.123 | 保存、播放结束、历史恢复后仍为9.123 |
| D=4，E=8，ND=0.3 | 若该规则配置规定该ND生效，总分为11.7 |
| 判罚无效→撤销判罚 | 各分项恢复；动作目录始终不被修改 |
| 删除带判罚动作、重排轨迹 | 不出现悬空判罚、错误扣分、错位时间轴 |
| 三条起点均出界、空成套、旧connections缺失 | 给出可理解的结果/校验错误，不崩溃、不默认满分 |
| A打分→切空白B→切回A | B不带A成绩；A完整恢复；暂停回调不操作B |
| 保存加载/分享导入往返 | 文档语义一致；本地音乐不可跨设备时明确提示 |
| 累计21条以上历史后清理缓存 | 正式存档不被当缓存删除；若按策略限量，保留最新记录 |
| 发布失败、超时后重试、重复点击 | 不重复扣金币；同请求只形成一条发布记录 |
| 同时上传同一动作槽位 | 一个成功，其他收到明确冲突；失败不残留文件 |

## 8. 本次更新记录

### 2026-10-24｜审查与规划版本 v1

- 已完成全仓文本清单覆盖及核心业务调用链审查。
- 已纳入此前采纳的四个升级方向，形成分批实施、验收、回退和变更代码交付约定。
- 已记录确认问题、隔离复现、条件性风险和未完成的真实环境验证。
- **业务代码修复：尚未开始。数据库及线上配置变更：无。**

## 附录A：隔离实验记录

以下记录用于复核问题，不等于修改后的回归通过结果。JavaScript使用模拟DOM/网络并执行原函数；Python仅提取原后端函数，在临时数据副本上操作。未执行维护脚本对真实data.js的写入。

| 用例 | 原代码观察结果 |
|---|---|

| T01_manual_score_stale | `{"actual":10,"expected":9.5}` |

| T02_jury_override | `{"overwritten":true,"twoHalfPointCards":1,"hasCap":false,"locksFinish":false}` |

| T03_djury_metadata_lost | `{"saved":{"skillIdx":0,"faultName":"no difficulty","deduction":0},"expectedFields":["isDScore","rawAction"]}` |

| T04_workspace_leak | `{"active":"B","actualE":8.2,"actualMode":"manual_e","savedScore":null}` |

| T05_dmt_penalty_erased | `{"warningSaysMinusHalf":true,"actualDmt":0,"totalD":0.4,"dv":0.4}` |

| T06_invalid_cr1_still_awarded | `{"dv":0,"cr1":true,"cr":0.5}` |

| T07_invalid_cv_still_awarded | `{"invalidSkill":true,"actualCV":0.2}` |

| T08_persistent_invalid_flag | `{"currentNoDV":false,"skillStillInvalid":true,"dvAfterRemovingFault":0}` |

| T09_all_outside_crash | `{"crashes":true,"error":"TypeError: Cannot read properties of undefined (reading 'skills')"}` |

| T10_legacy_connections_crash | `{"crashes":true,"error":"TypeError: Cannot read properties of undefined (reading '0')"}` |

| T11_shared_skill_reference | `{"sameObject":true,"catalogBecameInvalid":true}` |

| T12_share_state_loss | `{"musicId":null,"markers":null,"audioSync":null,"oob":null,"ghost":false}` |

| T13_history_share_payload | `{"payload":{"name":"r","brand":"gymnova","dScore":4,"eScore":0,"tracks":[]},"missing":["gMode","gName","dReport","eReport"]}` |

| T14_history_rank_manual_allowed | `{"customManualWasUploaded":true}` |

| T15_rank_defaults_private | `{"actualPublic":false}` |

| T16_final_total_ignores_nd | `{"actualTotal":"12.000","expectedIfNeutralDeduction":11.7}` |

| T17_auto_score_rerolled | `{"recalculated":1,"actualFinalE":8.1}` |

| T18_custom_escore_overwritten | `{"enteredCustom":9.123,"actualFinalE":7}` |

| T19_edits_keep_score_frozen | `{"remainingTracks":0,"stillFrozen":true,"needsRecalc":false}` |

| T20_audio_two_instances | `{"sameObject":false,"lexicalHasStop":"undefined","windowHasStop":"function"}` |

| T21_undo_does_not_restore | `{"returnedSnapshot":"old","actualName":"new","currentFlow":"canvas_editing"}` |

| T22_skip_keeps_animating | `{"stillAnimating":true}` |

| T23_empty_manual_rules_crash | `{"crashes":true,"error":"TypeError: Cannot read properties of undefined (reading 'forEach')"}` |

| T24_m4a_save_rejected | `{"actualSaved":null,"advertisedInSelector":true}` |

| T25_history_list_resets | `{"savedEScoreHistoryLength":1,"previousRecordPreserved":false}` |

| T26_delete_skill_keeps_deductions | `{"remainingSkills":1,"orphanDeduction":{"skillIdx":1,"faultName":"test","deduction":0.5},"totalStillDeducted":0.5}` |

| T27_cache_retains_oldest | `{"newest21Retained":false,"oldest1Retained":true}` |

| T28_music_entry_overwritten | `{"originalChecksPlacedActions":true,"effectiveChecksPlacedActions":false,"effectiveCallsOrdinaryAnimation":true}` |

| T29_music_partial_timeline_accepted | `{"enteredPhase3":true,"tracksWithTiming":1,"totalTracks":2}` |

| T30_video_metadata_orphan | `{"uploadedFiles":1,"rollbackRemovals":0}` |

| T31_scoring_error_becomes_ten | `{"fallbackEScore":10,"details":["安全模式"]}` |

| PY01：已有两个视频 | get_skill_videos返回0，预期识别2 |
| PY02：无视频动作新增视频 | 写出的副本无法通过node --check：Unexpected identifier videos |
| PY03：旧对象格式视频 | update_data_js_videos抛出IndexError: no such group |

## 附录B：全仓文本覆盖清单

“静态”表示检查结构、调用/写入和适用范围，未声称执行所有分支；“数据”包含字段与路径检查，不代表逐个动作经正式规则认证。首页未加载的文件也已纳入，避免修复路径后激活隐藏问题。

| 文件 | 行数 | 本轮覆盖方式 |
|---|---:|---|

| `NEW_FEATURES.md` | 56 | 文档/日志与当前实现对照 |

| `TUTORIAL_GUIDE.md` | 116 | 文档/日志与当前实现对照 |

| `VIDEO_UPLOAD_GUIDE.md` | 60 | 文档/日志与当前实现对照 |

| `admin.html` | 220 | 内联语法、脚本引用；后台接口 |

| `app.js` | 4690 | 语法；业务/调用链 |

| `app_controller.js` | 81 | 语法；静态与加载状态 |

| `canvas.js` | 1150 | 语法；业务/调用链 |

| `config.js` | 145 | 语法；业务/调用链 |

| `controllers/app_controller.js` | 81 | 语法；业务/调用链 |

| `controllers/audio_controller.js` | 247 | 语法；业务/调用链 |

| `controllers/cache_manager.js` | 141 | 语法；静态与加载状态 |

| `controllers/help_assistant.js` | 83 | 语法；静态与加载状态 |

| `controllers/jury_controller.js` | 567 | 语法；业务/调用链 |

| `controllers/performance_monitor.js` | 94 | 语法；静态与加载状态 |

| `controllers/simple_tutorial.js` | 474 | 语法；静态与加载状态 |

| `controllers/tutorial_manager.js` | 598 | 语法；静态与加载状态 |

| `controllers/workspace_controller.js` | 261 | 语法；业务/调用链 |

| `d_jury_deductions.js` | 97 | 语法；数据结构/规则接口；字典媒体路径 |

| `d_score.js` | 427 | 语法；业务/调用链 |

| `data.js` | 1609 | 语法；数据结构/规则接口；字典媒体路径 |

| `data.js.backup` | 1597 | JavaScript语法；历史数据格式对照，不作为运行入口 |

| `debug_canvas.html` | 275 | 内联语法、脚本引用；调试调用契约 |

| `debug_d_score.html` | 271 | 内联语法、脚本引用；调试调用契约 |

| `debug_e_score.html` | 297 | 内联语法、脚本引用；调试调用契约 |

| `debug_music.html` | 340 | 内联语法、脚本引用；调试调用契约 |

| `e_jury_deductions.js` | 208 | 语法；数据结构/规则接口；字典媒体路径 |

| `e_score.js` | 249 | 语法；业务/调用链 |

| `e_score_data.js` | 157 | 语法；数据结构/规则接口；字典媒体路径 |

| `flow_state_manager.js` | 641 | 语法；业务/调用链 |

| `hero_engine.js` | 359 | 语法；业务/调用链 |

| `index.html` | 1776 | 内联语法、脚本引用；业务入口/事件 |

| `jury_controller.js` | 546 | 语法；静态与加载状态 |

| `jury_system.js` | 532 | 语法；业务/调用链 |

| `log.txt` | 11 | 文档/日志与当前实现对照 |

| `media_upload.js` | 231 | 语法；业务/调用链 |

| `music_debug.html` | 1232 | 内联语法、脚本引用；调试调用契约 |

| `music_flow_controller.js` | 1908 | 语法；业务/调用链 |

| `music_library.js` | 392 | 语法；业务/调用链 |

| `music_manager.js` | 112 | 语法；业务/调用链 |

| `music_uploads.js` | 373 | 语法；业务/调用链 |

| `requirements.txt` | 3 | 文档/日志与当前实现对照 |

| `rules_engine.js` | 82 | 语法；业务/调用链 |

| `scripts/check_images.py` | 66 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/check_videos.py` | 56 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/count_groups.py` | 102 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/groups_info.json` | 164 | 数据结构和工具脚本引用静态检查 |

| `scripts/list_videos.py` | 44 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/match_videos.py` | 125 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/replace_spaces.py` | 196 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/safe_update_video.py` | 149 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/simple_replace_video.py` | 432 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/update_image_paths_fix.py` | 95 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `scripts/update_video_info.py` | 114 | AST语法；路径/旧格式/写入行为静态检查，未运行维护写入 |

| `server.py` | 309 | AST语法；后端函数隔离复现 |

| `share_engine.js` | 142 | 语法；业务/调用链 |

| `sql/music_pool.sql` | 0 | 静态：表、策略、幂等/覆盖范围；未执行SQL |

| `sql/setup_supabase.sql` | 95 | 静态：表、策略、幂等/覆盖范围；未执行SQL |

| `sql/setup_supabase_fix.sql` | 66 | 静态：表、策略、幂等/覆盖范围；未执行SQL |

| `sql/skill_comments.sql` | 39 | 静态：表、策略、幂等/覆盖范围；未执行SQL |

| `sql/skill_videos.sql` | 45 | 静态：表、策略、幂等/覆盖范围；未执行SQL |

| `supabase.js` | 467 | 语法；业务/调用链 |

| `workspace_controller.js` | 261 | 语法；静态与加载状态 |


## 9. 第一批实施记录｜v1.1-AB

日期：2026-10-24。状态：代码修改与隔离回归完成，真实浏览器与线上联调待完成。**本轮交付的是A/B首批工程补丁，不能理解为六批升级或45项问题全部修复。**

### 9.1 已实施范围

| 问题ID | 本批状态 | 说明 |
|---|---|---|
| S01、S02 | 已修复并有回归 | 手动E分最终汇总；保留D裁判罚的原始动作和作用对象 |
| S03 | 本地成绩/导出/保存修复；在线发布待处理 | 本地总分按D+E-ND；旧云端发布仍留待E批统一 |
| S04 | 已修复并有回归 | 将原代码说明的0.5缺下法扣罚独立存储，避免被奖励清零；D分下限0 |
| S05、S06 | 新计算路径已修复 | 在副本上认定动作有效性，撤销后恢复；旧存档既有污染标记待迁移 |
| S07 | 已修复列出的边界 | 全出界技巧串、旧connections缺失可处理；未知动作明确报错 |
| S08、S09 | 已修复并有回归 | 一次表演一次种子/结果；自定义E分不被随机分覆盖 |
| S10 | 部分修复 | 编辑使已有成绩过期；删除动作处理扣分索引；稳定实例ID与完整命令体系仍待C批 |
| S11 | 已修复并有回归 | 空规则结果契约一致；评分失败不生成满分；手动评分确认阶段增加保护 |
| F01 | 入口与实现统一 | 首页仅加载controllers/jury_controller.js；通用0.8硬截断未恢复，改为可配置且排除摔倒/D卡 |
| F04 | 已修复赋值笔误 | E历史恢复时不再把E报告赋给D报告；完整恢复契约仍待C批 |
| F09 | 已修复并有回归 | 恢复缓存模块前先关闭自动删正式存档，显式清理保留最新记录 |
| F10 | 本批手动会话取消已修复 | 恢复开始前轨迹、E/D报告、模式和艺术选择；停止动画、释放裁判流程 |
| M01、M02 | 核心入口适配修复 | 共享单一AudioEngine，保留音乐分流，拥有并清理自己的事件监听 |
| M05 | 已修复并有回归 | 普通动画跳过清理状态且结束回调只触发一次 |
| E01 | 已消除缺失脚本引用 | 缓存/性能/帮助指向真实文件；教程及不存在的录制器暂不启用 |
| 其他问题 | 未在本批宣称修复 | 包括草稿完整隔离、分享全量往返、在线金币/榜单、上传审核、SQL与权限、触屏和教程 |

### 9.2 设计落地

新增`scoring_session.js`作为现有页面的评分会话层，管理开始、准备、确认、取消、失败和结果复用。自动模拟接收可复现的种子随机函数；变更指纹仅用于检测本地修改，**不是可信防作弊签名**。当前仍沿用原有UI适配层，未要求整体迁移框架。

D引擎对副本计算并返回trackReports；原始动作、字典及轨迹不再被算分本身写入无效标记。手动判罚同时保留ruleId/isDScore/rawAction/scope；本批按投放动作生效，缺少目标的旧判罚仍兼容串级。未对照正式规则重新制定全部数值规则。

中性扣分读取兼容旧track.nd负值；已有轨迹级扣分时不重复叠加动作出界；旧double_out连续传播标记按一次事件兼容。更完整的出界事件ID与旧档迁移保留到C批。

### 9.3 修改与新增文件

- 修改：`app.js`
- 修改：`canvas.js`
- 修改：`controllers/cache_manager.js`
- 修改：`controllers/jury_controller.js`
- 修改：`d_score.js`
- 修改：`e_score.js`
- 修改：`index.html`
- 修改：`music_flow_controller.js`
- 修改：`rules_engine.js`
- 新增：`scoring_session.js`
- 新增：`tests/scoring_regression.cjs`

另新增包内`UPDATE_AB.md`，包含覆盖、验收、限制与回退说明。没有删除原文件；不加载的旧实现保留供旧调试入口使用。

### 9.4 检查与复核

- 42项Node检查通过，包括语法/脚本清单、D判罚与撤销、DV/CR/CV、缺下法、边界成套、手动和艺术扣分、自定义/只D/自动模式、随机结果复用、ND、编辑失效、取消恢复、缓存保留以及音乐事件所有权。
- 已将仅含变动文件的压缩包覆盖到原基线副本，核对文件清单与内容，再运行相同回归检查。
- 检查使用模拟DOM/媒体事件/网络返回，不证明真实UI、触屏、音频设备、CDN、部署配置或线上数据库已经通过。
- 自动化浏览器启动被当前运行环境拒绝（EPERM/访问被拒绝），未要求用户降低系统安全限制。
- 原有未修改文件53个保持字节一致；没有改动SQL、素材或云端数据。

### 9.5 覆盖、回退与下一批

请按包内UPDATE_AB.md成套覆盖到基线项目，尤其index.html与新增scoring_session.js一起更新。先备份已有改动和重要浏览器存档；本批不需要SQL操作。回退时整批恢复原文件，不清空浏览器历史。

后续优先推进C批：完整草稿文档与旧档迁移、历史评分追加、分享往返和只读字典实例；之后完成音乐阶段校验及线上发布/扣费/上传闭环。后续每批仍只交付有改动的代码文件，并在本文件追加验证与限制。


## 10. v1.2-C：统一成套文档与完整动作解释（2026-10-25）


日期：2026-10-25（北京时间）。基于上一批 v1.1-AB，按用户确认先完成“数据与状态可靠性”“完整动作列表与评分解释”。不扩展其他项目。3D以后采用预设动画映射，不做真人复刻或强化学习。按钮动效、全站重设计及导出成绩单重排留待后续。

## 安装

1. 在完整原项目上先应用上一份 A/B 更新；本包不是独立网站。
2. 备份你本地修改过的同名文件。还应备份浏览器里的历史：在原网页打开开发者工具，运行下面的只读复制命令，将内容另存为JSON文件：

```javascript
copy(JSON.stringify({history:localStorage.getItem('gymChoreoHistory'),workspaces:localStorage.getItem('gymChoreoWorkspacesV2')},null,2))
```

`copy` 是 Chrome/Edge 开发者工具提供的辅助命令，不是网站函数。它不会修改原存储。浏览器存储按协议、域名、端口隔离；换成本地新端口时原历史不会自动出现，请在原地址备份。

3. 按原目录覆盖本包文件。新增的 `routine_document.js`、`routine_view.js`、`routine_controller.js`、`routine_view.css` 必须与 `index.html` 一起更新。强制刷新页面。
4. 如果已安装上一份自动演示包，同时覆盖可选的 `demo/run-demo.cjs`、`demo/README.md`；其他演示配套文件继续使用前一份。没有安装演示包可以跳过 `demo/`。

## 本批行为变化

- 新增统一的 v2 成套文档，保存完整路线、每次动作的独立标识、逐个连接、D/E判罚、出界标记、选手、音乐时间数据及评分结果。JSON导入、分享口令、历史、工作区和撤销共用同一数据入口。
- 工作区自动保存到 `gymChoreoWorkspacesV2`，重新打开同一网站地址可以恢复所有工作区和当前索引。只在非执裁状态保存，避免把未完成判罚当成完整表演。
- 修复重复初始化清空工作区、默认选手在异步加载完成后覆盖恢复选手的竞态。
- 工作区切换恢复E报告、模式、艺术判罚和音乐标记，停止旧音频与动画；历史载入也使用这一入口。撤销/重做恢复真实数据，不再只返回一个未应用的对象；清空画板可以撤销。
- 保存同一成套时更新同一历史项；新表演追加到该成套的E分历史。每次新表演保留完整快照，支持加载指定一次表演。旧记录如果没有完整快照，只提供其已有扣分明细，不伪造历史动作。
- “导入新草稿”创建独立成套标识，不覆盖来源成套的历史。不同工作区的撤销栈独立，即使临时装载相同成套也不串栈。
- 历史分享按钮改为复制完整本地口令；导入口令同时支持新v2、旧 `#GYM-…#` 口令和原有6位云端提取码读取。新口令不抽样丢失路线坐标，保留判罚原始动作与艺术判罚，并修复旧解码结果引用基础动作库对象的问题。
- 旧版只有判罚合计、没有明细的记录迁移为明确标注的合计判罚。无法解析、未知版本、重复路线编号、孤立判罚或不一致成绩会报错，不静默丢弃再覆盖。
- 存储不足时报告保存失败，保留上次已写入数据，不自动删除历史。历史保存成功但工作区写入失败时分别提示。工作区存档损坏时保留原文并停止覆盖，需要用户先备份再处理。
- 完整动作列表保留辅助、重复、未入前八和移动路线；显示动作编号、难度、每次连接、判罚及是否计入DV。D裁与E裁的提示分开显示。
- CR解释列出实际参与判定的动作；CV记录引擎实际命中的动作组合、连接方式和加分。DV/CR/CV/DMT/D扣分汇总与同一引擎报告对应，不在UI另写一套评分公式。
- 顺带修复：侧栏ND与最终结算使用同一读取方法；清除落地出界时同时清除残留的 `hasOOB`。
- 核心动作、历史和成绩历史列表使用紧凑布局及转义后的文字。全站其余旧页面、社区与线上功能的安全和界面改造仍在后续范围。

## 数据与回退

新版本可以读取旧历史和旧分享口令；旧版本不能理解新v2口令。不要把“本地完整口令”当作6位云端提取码。

音频二进制不嵌入口令或JSON；失效的 `blob:` 地址不写入文档。本地音频仍在 IndexedDB，同一设备可重新选择，跨设备须另行提供音频。音乐标记和编排内容被保存，但本批不宣称音乐编排引擎的全部逻辑已修复。

评分解释展示的是当前项目引擎的判定过程，并未全面重做或认证2025—2028全部FIG条款。对旧数据中已经污染的承认标记，本批不猜测还原。

回退时恢复覆盖前的A/B同名文件，撤下本批新增入口。新工作区存储键可以保留；回退前请导出重要成套及历史。旧版不支持新增工作区存档和完整表演快照，不应再用旧版反复保存新存档。

## 验证

在项目根目录运行（不需要安装新的npm依赖）：

```powershell
node tests/scoring_regression.cjs
node tests/routine_regression.cjs
```

42项原评分检查、45项新增成套/存储/列表检查通过，共87项。包含旧数据迁移、精确分享、引用隔离、跨工作区恢复、同成套多次表演、保存幂等、实际撤销/重做、执裁锁、配额失败、损坏存档保护、完整动作行、DV/CR/CV解释和HTML转义。它们在Node隔离上下文、模拟DOM与存储中运行，不等于真实浏览器验收。

Chromium启动被当前系统权限拒绝（`spawn EPERM`）；未完成真实浏览器视觉、鼠标、触屏、音频和线上接口全程联调。安装后先在本机副本检查：配置成套→添加动作和连接→算分→保存→修改→撤销/重做→刷新→切换工作区→选择某次历史表演→导出口令再导入。

以前的自动演示脚本已同步适配本批历史按钮选择器，但不能据此宣称新版整页演示已经跑通。

## 预设动画产品调查

以下是2026-10-25核对的官方介绍或开发者商店说明，未安装实测，未验证动作准确性、完整覆盖或资产授权；暂不接入本项目。

| 产品 | 已确认的相关能力 | 如何参考 |
| --- | --- | --- |
| [FB-Curves 3D Gym](https://www.fb-curves.com/en/) | 体操交互式3D动作、旋转/缩放/慢放；蹦床页面明确介绍编排和整套播放 | 参考逐动作观察与动作—计分解释，不能据此断定女子自由操也支持同样的整套功能 |
| [Gymnastics Superstar Gold Girl](https://apps.apple.com/us/app/gymnastics-superstar-gold-girl/id1239325152) | 游戏介绍明确包含自编成套、地板等项目及多种动作 | 参考“选择预设动作→组合→表演”的游戏体验，未确认开放资产导出或开发接口 |
| [Acromate: 3D Motion Studio](https://play.google.com/store/apps/details?id=com.oktalon.acromate) | 开发者说明有前/后/侧空翻等预设、姿态/旋转/腾空参数编辑、慢放；自有模型可导出GLB动画 | 最贴近“设定好动作再播放”的制作工具候选；商店规模很小，成熟度和导出质量需试用；说明明确默认模型不能这样导出 |
| [Gymnastics Routine](https://play.google.com/store/apps/details?id=com.bents.gymnastics) | 开发者说明可把跳跃、翻腾、转体、姿态排上时间轴并按节拍游戏 | 参考动作卡与节奏时间轴，不能推断它使用可复用3D骨骼动画 |
| [Gym Art Routine Builder](https://www.gymart.org/en/features/routine-builder) | 动作选择、连接加分、起评分计算、版本保存 | 参考完整动作与计分组织；所查看页面没有证明它提供3D动画库 |

结论：用户要求的预设播放不需要强化学习。以后建立“动作实例→动画资产→时间片段”的映射即可；未知动画明确显示占位，不能用无关动画假装已支持。App可播放或技术上可导出，并不等于其资产可以直接公开再分发；接入前还须确认使用权限、骨骼格式和动作质量。

## 后续顺序

先完成本机浏览器验收并修复反馈；然后统一评分导出表与动作列表的信息结构，再完成路线→动作→关键时刻的三级音乐编排。3D按独立动作映射扩展。按钮动效和多项目暂不做。
