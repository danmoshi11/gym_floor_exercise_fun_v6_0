> D34第二批（2026-12-06）：71个参考资产版本已独立JSON化，主页面使用通用异步加载/校验与重试；14个构建源码归档。正式秦心怡工程及1926个姿态样本保持D32/D33，参考库失效不阻止已有工程播放。先D33再D34增量。详见UPDATE_D34_JSON_ASSETS.md。

> D33第一批（2026-12-06）：以v5仓库main@22914238为基线的累计更新已整理；正式示例在examples/qin-xinyi-2025-aa，素材在assets/reference/qin-xinyi。D32工程与姿态保持；默认移除错误实验选项。此为待用户应用的本地交付，不代表GitHub已更新。详见UPDATE_D33_CUMULATIVE_LAYOUT.md和CLEANUP_GUIDE_D33.md。

> D32（2026-12-06）：仅修演示视频50—57/75—78秒朝向并补末尾两跳视觉试作；路线、其余动画、音乐和总时长保持。89秒正式编号仍待辨，10处接缝提示保留。详见UPDATE_D32_TARGETED_FIXES.md。

> D31（2026-12-06）：沿未改动的D30路线接回38段原舞句与14次原库技巧；整套拼接预演可播放，足位滑动和14处接缝仍待修。详见UPDATE_D31_SOURCE_ASSEMBLY.md。

> D30空间复核补充（2026-12-05）：主应用/3D成套仍D29 v2.21.0；新增独立空间复核页，尚未进行路线落脚适配。详见UPDATE_D30_SPATIAL_REVIEW.md。

> 当前正式进度：D29 / v2.21.0，2026-12-05；详见UPDATE_D29_ACRO_HANDOFFS.md。旧章为历史记录。

> 当前正式进度：D28 / v2.20.0，2026-12-05；详见UPDATE_D28_BOW_LINKED.md。旧章保留历史。

> 当前正式进度：D27 / v2.19.0，2026-12-05；详见UPDATE_D27_OPENING_RECHECK.md。下文旧章为历史记录。

# 3D开发交接：D26 / v2.18.0

2026-12-05（北京时间）。以完整正式D25为基线，仅交付变更文件。本节优先于以下历史。先读UPDATE_D26_SOURCE_ASSEMBLY.md、D26_SOURCE_REVIEW.md和examples/d26/README.md。

新增qin_materials_d26.js含20个独立源区间试作、32.51秒/174帧；不是20个新舞蹈家族。qin_source_assembly.js为D26当前48区间清单；qin_material_catalog.js及D25清单仍作历史快照保留。当前38段非技巧均有局部试作，6段新类型匹配原库、3段原类型区间，89秒一段后弓跳仍待辨；所有专业完成质量和源精度审核未完成。

阶段顺序实际为素材→route-annotations.json路线标注→48路线/53事件/96.25秒带音乐工程。路线仅源关系估计，未四角透视/米制标定；不能把根位置一致称真实路线恢复。14次技巧均用M.preset原库代表，无referenceMotion。38舞句沿2D路线绑定，水平根端点一致，但27处姿态/朝向/缺资产接缝提示保留。根连续不等于全身无缝。

主素材目录76版/73ID，38源试作+23参考补编/准备+15实验粗稿；旧ID/版本/冻结评分与历史不迁移。132技巧代表、64内置过渡和历史16版/15ID技巧源示意保持，未完成全部细分变体。音乐唯一时钟不改，新工程携带从用户原视频提取0.9—97.15秒的音轨；源视频本身不打包。

新增demo/qin-assembly-study.html/.js只读源/2D/3D对照，按段固定取景、全场固定镜头、独立结束停止、真实工程下载。assembly-flow.cjs实际验证主UI导入/拖放/撤销保存/重开/素材库导入和96.25秒原速播放；assembly-viewport-check.cjs验证20新素材及全段默认视野。28组697逻辑、13浏览器检查通过，零页面异常。

继续优先处理：89秒羊跳/鹿结环分类、真实路线标定、27处接缝（原库与自定义骨架入口出口差异尤其明显）、刚性躯干后弯。不要悄悄改首串用户确认的后屈两周/第二串后直720；末串同类重复难度由原评分规则处理，必要时再复核两串差异。人物美化与摄影继续后置。无专业审核/完全还原声明；保持单代理，不用Luna试验。

---

以下为D25及更早历史，当前事实以D26为准。

# 3D开发交接：D25 / v2.17.0

2026-12-04（北京时间）。完整正式D24基线上应用PATCH_MANIFEST_D25.json；只交付差异文件。先读UPDATE_D25_MATERIALS_FIRST.md、D25_SOURCE_MATERIALS.md和examples/d25/README.md。本节优先于以下历史。

用户要求纠正制作顺序：素材整理 → 原路线标定 → 整套组装。当前只在第一阶段推进；没有新整套工程，旧D24工程/路线仅用于历史诊断与QA。

- qin_materials_d25.js：8项新独立非计分素材，19.5秒/131帧；114条源事件观察记录+17支撑几何推断帧；不宣称131个独立观察事件、专业审核或全场路线已恢复。
- qin_material_catalog.js：44区间来源清单；33非技巧区间已有18段局部试作、15段待建；8段技巧候选分开、3已知技巧区间原库匹配。材料精度审核pending，两个后续阶段not-started。
- 主库56版/53ID：18局部源试作默认展开、23参考补编/准备折叠、15D23实验折叠。8新项追加，旧索引/版本/ID不变，历史/内嵌副本不迁移。
- demo/qin-materials-study.html/.js原片+双3D独立核对，固定取景与视频唯一时钟、SHA/时长核验、源帧步进与单项导出；每段停止，不自动拼接。原视频不打包/上传；录像静音。
- 132技巧代表映射、64内置过渡、16版/15ID历史技巧源示意保持；无评分引擎/主时钟/路线驱动修改，无专业动作审核或全变体完成声明。
- 本轮新测试tests/d25_materials.cjs和demo/materials-flow.cjs，验证明细见demo/verification/d25-*.json。全场原路线、剩余素材、精度验收、完整音乐工程仍待做。

继续时先补15个素材缺段并核对8技巧候选；不能复用D23粗稿冒充细拆。按源动作含义、足部/膝/手撑变化安排事件帧；几何补帧与观察事件分开，不能放宽骨长或支点限制。人物美化和更复杂摄影后置。保持单代理模式，不使用被拒绝的Luna试验。

---

以下为D24及更早交接记录，当前事实与顺序以D25为准。

# 3D开发交接：D24 / v2.16.0

2026-12-04（北京时间）。在完整D23基线上应用PATCH_MANIFEST_D24.json。本批是业务纠偏，先读UPDATE_D24_ROUTE_FIRST.md、D24_SOURCE_REVIEW.md和examples/d24/README.md。

## 当前事实

- 主流程是2D真实画线→真实技巧实例选择→独立舞句分段/拖放→音乐→同一根位置的2D/3D。新画过渡线不再创建假动作，旧占位身份保留兼容。
- route_bound_motion.js是显式v4路线绑定，默认保持源舞句身体朝向，用headingOffset显式旋转；当前只支持fixed基准，不自动按每一段路线转身。落脚/手撑固定世界支点，几何不可达/支点跳变拒绝。
- 第一串11.5秒示例有5路线/7事件/3正常库技巧；完整核对草稿有29路线/34事件/8正常库技巧/15待识别。新例子中的技巧没有referenceMotion，未替用户勾选时间与位置确认。
- 全场坐标是估计，尚未做原片地板角点/透视校准。不要把“根位置一致”说成“路线已还原”。20.7—21.2短示例收势是明确占位；核对草稿同段待识别。
- 待识别段无自动舞句/难度；显式D计算和执裁拦截。基础放映未知段无小人且不结算完整D/E；自动编辑报告会标记incomplete，数值只是内部编辑参考。
- 分类在Workbench暂存，保存时仅提交该文档的分类/2D类型/编排，存储失败回滚。空的技巧分类仍待识别，回2D选择真实动作后才获得正常映射。
- sourceReference独立于技巧动画：普通原库技巧、待识别事件也可按显式源范围对照经SHA核验的原视频，原视频静音且不作第二个时钟。
- 新助跑prep_roundoff_alternating_run@1独立编写；132技巧代表与64内置过渡不变；参考/准备48版45ID（包含15项D23实验粗稿），技术源示意16版15ID保持。
- 26组649项逻辑、10项真实浏览器验证通过，零页面异常。完整不中断放映只验证11.5秒第一串；没有全96.8秒连续放映或专业动作/全场路线精度验收。实际浏览器视频无音轨。

## 接下来必须做

先真实路线/源动作分类，再独立舞步，最后调接缝。按D24_SOURCE_REVIEW.md依次完成15个待识别段，尤其65.5—74.7低位舞句、末串空翻和后段跳步。技巧先从原库选正确变体，缺的再新作，不能用representative()重写一个跳跃就说调用了旧库。D23七地面模板/五技术占位只留实验和历史，不可恢复为默认原片还原。

保留全部既有ID、实例、旧草稿选择与历史/冻结快照。D16—D23资产模块及例子本批字节保持；不改评分规则。不要推送/部署/写线上/联系第三方。继续单代理，不Luna；手掌、美化、复杂摄像与过拟合细节后置。

以下是D23及更早的历史记录；其中“当前”“已经接齐”均是旧版描述，不能覆盖以上D24纠偏结论。

---

# 3D开发交接：D23 / v2.15.0

更新：2026-12-04（北京时间）。仓库：<https://github.com/danmoshi11/gym_floor_exercise_fun_choreo_v_4_0>。

## 当前基线

当前正式基线D23 / v2.15.0，先读UPDATE_D23_CONTINUOUS_720.md和PATCH_MANIFEST_D23.json。用户纠正后直720，第一串是后屈两周，要求提高效率、先接后半套；手掌/四肢过拟合修饰后置。qin_motion_revisions.js保留旧900@1、提供720@2，用户确认类型但不称专业审核。qin_motion_full_sequence.js把9—97.7秒接成40事件/88.7秒工作稿，含15非计分片段、10技术示意；2助跑/4手翻复用重定时、7地面粗稿和5技术代表占位要明确，不称全部精细还原。0.9—9秒尚未整合。

新长工程保留D22原路线/实例/clip身份，位置/朝向/时间为新例子显式重编，720实例编号按用户授权纠正。原D16—D22资产和例子字节不改，不批量迁移旧选择、历史或冻结分数。新技术目录追加显式版本，旧900仍可读取/播放；普通库不显示技术。参考目录47版/44ID、技术16版/15ID；132/64默认代表保持。

抖动定位：D22每帧以肢体包围框居中、fit分档缩放，又在画叠加层前恢复zoom。新demo/qin-full-study.html左固定全场、右只平面跟随髋部，竖向目标1.25、zoom4.1固定；原片显示完整画面。D22对照同步修正镜头与叠加投影。新工程用固定全场镜头，不修改旧项目镜头轨道。仍可能存在肢体过拟合/接触细节，用户明确后置。

11组311项逻辑通过，26资产各1001采样和39世界交界核对；新浏览器脚本demo/qin-full-flow.cjs验证导入、变体、悬停、导出、共钟、寻帧放映、旧900兼容、相机参数、实际88.7秒对照和半速，实际结果见demo/verification/d23-*.json。完整放映用末尾寻帧，不冒称不中断全程；源视频对照才实际不中断88.7秒。

接下来先把5技术模板和7地面粗稿逐段替换成源动作细拆，确认跳跃类型与91.2—93.8秒分段，再接0.9—9秒；不能拿工作稿称完整专业还原。继续保留单代理工作，不Luna、不推送/部署/线上写入。

以下为D22及更早历史合同；以上述D23状态为准。

当前正式基线D22 / v2.14.0，从完整D21继续。先读UPDATE_D22_LONG_SEQUENCE.md和PATCH_MANIFEST_D22.json。用户要求每批增加推进量，先统一以前配色并接成长段。本批一次接46.9—49.65秒踺子、后手翻、后直转体/落地缓冲三段，共49帧/47源事件；不是新增非计分舞步。末段900度/5.401仅为工作假设，twistCountConfirmed=false，不能当正式动作或计分认定。下一步从49.65秒继续并补16.4—21.2技巧串。

qin_motion_tumbling.js只导出technicalAssets，绑定器在原2.403/4.101-tuck之后追加3.106/3.107/5.401显式变体。参考舞句32版/29ID不变，技术源示意另5版/5ID。132技巧默认映射、64内置过渡保持。新资产局部坐标加sourcePlacement复现示例位置；原D16—D21资产和例子字节保持，原instanceId/clipId/选择/冻结报告不迁移。

MotionRenderer默认observationGuides=true，统一旧预览、PoseStudio/FloorStudio、主编排、放映和五历史对照页；关闭主窗口开关仍恢复原配色。仅显示层，不改关节或评分，不重命名旧版本。新demo/qin-tumbling-study.html按全身包围范围居中且CameraTrack.fit，避免高处腿脚出框。它仍是有界俯仰的环绕相机，不是自由飞行；视角/配色开关不写入工程或镜头轨道。

examples/d22/qin-continuous-21-49.gymproject是21.2—49.65秒28.45秒、12事件，保留D21原9路线/2技巧及7clip，仅追加3真实技巧候选。qin-tumbling-pass.gymproject是43.8—49.65秒5.85秒。文件报告留空，导入网页可能按候选自动计算草稿D，非运动员比赛分数。原片/音乐不在包里。9—16.4秒可单独对照，16.4—21.2缺段不能删掉后冒称完整原版。

10组276项逻辑通过，新浏览器脚本demo/qin-tumbling-flow.cjs覆盖导入/三变体/悬停/下载/音乐/长播放/五历史页颜色/五视角/源视频完整长段/半速技巧串。实际浏览器结果见demo/verification/d22-*.json。900度只是推断假设，不用更多帧数或测试通过冒充专业审核；准确周数、米制场地、完整原版、胸腰/足尖等仍待完善。保持单代理直接制作，不重新自动分派Luna，不推送/部署/写线上。

以下为D21及更早历史合同；以上述D22状态为准。

当前正式基线D21 / v2.13.0，从完整D20继续；先读UPDATE_D21_ACRO_ENTRY_VIEWS.md和PATCH_MANIFEST_D21.json。本批43.8—46.9秒，分为16帧非计分助跑/趋步和12帧前团分腿落候选，后者通过4.101-tuck真实实例显式选择，不能作为过渡。下一段从46.9秒继续观察踺子/后手翻/后空翻，具体类型/转体周数尚未认定。不要用原始GitHub版本冒充当前基线，不合并Luna试验。

qin_motion_acro_entry.js分别导出assets与technicalAssets，绑定器追加新候选并保留2.403。新资产局部原点归零，motionStudy.sourcePlacement只供示例/对照部署；普通选择不自动应用比赛位置。各关节与contacts一起平移，世界交界误差小于1e-8米。MotionPlan连接诊断改按v4动作实际髋部端点判断，真实错位仍警告，未改评分。原D16—D20资产/例子、instanceId/clipId/旧选择及冻结分数保留。

参考舞句32版/29ID，技巧源示意另2版/2ID；132技巧代表映射、64内置过渡保持。examples/d21/qin-continuous-21-46.gymproject为21.2—46.9秒25.7秒9事件，另有3.1秒短段。文件报告初始留空，网页仍可能按原引擎计算候选草稿D分；不代表原片比赛成绩。技术示意关节编辑界面仍待做。

motion_observation_guides.js是纯观察叠加；motion_renderer默认关闭，Workbench和Stage默认开启蓝L/橙R/前向参考，可用“左右与朝向”关闭。开关不持久化至工程或镜头轨道，不改姿态/时钟/评分；侧别沿用rig身份，不做解剖学认定。既有拖动环绕/滚轮缩放不变，俯仰0.15—1.5弧度，不是自由飞行/任意平移/滚转。Stage手动观察暂停自动接管，恢复镜头按钮返回轨道且继续播放。人物比例与胸腰模型仍不改。

demo/qin-acro-entry-study.html增加五种预设，可暂停旋转；源video/音轨唯一时钟，sourcePlacement加在所有关节/轨迹上。新13项浏览器流程及D20前5项、9组262项逻辑回归通过；未重跑全部历史浏览器套件或专业核验。下一步严格观察后续动作，不猜周数；16.4—21.2技巧串、原路线米制标定、音乐整套与专业审核仍待补。

以下为D20及更早历史合同；以上述D21状态为准。

当前正式基线D20 / v2.12.0，从完整D19继续；先读UPDATE_D20_CORNER_PHRASE.md和PATCH_MANIFEST_D20.json。本批仅新增36.4—39.4秒、39.4—43.8秒两个非计分舞句（24/30帧），不重写D19技巧绑定或任何旧资产。下一段从43.8秒后的助跑/技巧继续，先识别实际动作，不能用舞步替代技巧。

qin_motion_corner_phrase.js导出两个新ID；index.html与ChoreographyEditor仅追加加载/目录。参考舞句现31版/28ID，技巧源示意另1版/1ID；132技巧默认代表映射、64内置过渡保持。普通舞句仍支持独立悬停、分段、拖放和内嵌编辑；整套音乐仍与播放共钟。

examples/d20/qin-corner-phrase.gymproject是7.4秒新选段。qin-continuous-21-43.gymproject是21.2—43.8秒连续22.6秒；保留D19原有路线、动作实例、时间绑定、referenceMotion、clipId和全部内嵌副本，只追加2条非计分路线。示例文件报告留空，主网页可按既有候选技巧计算草稿D分；不是运动员官方难度/成绩。

demo/qin-corner-study.html以原片为唯一主时钟，按源时间调整对照取景以适应后段镜头拉远；取景不是米制路线测量。demo/qin-corner-flow.cjs验证完整新流程。D17/D18/D19脚本的旧目录数量断言改为下限，新增资产不再使历史演示误报；原顺序与索引保持。本批未重跑D17/D18全浏览器流程，D19仅定向复核前5项。

以下为D19及更早历史合同；以上述D20状态为准。


当前正式基线D19 / v2.11.0，从完整D18继续。先读UPDATE_D19_TURN_EXIT.md与PATCH_MANIFEST_D19.json。本批新增31.55—33.65秒高举腿扶足立转候选、33.65—36.4秒退出舞步，共45帧；示例可连续播放21.2—36.4秒15.2秒。下一段从36.4秒继续，16.4—21.2秒技巧串仍缺细拆。仍由单代理直接观察、制作、对照和测试，不调用Luna试验。

### D19技巧示意合同

- qin_motion_turn_exit.js分别导出technicalAssets（候选技巧）和assets（非计分舞步）。普通参考库现29版/26ID，技巧示意另1版/1ID；132技巧默认映射和64内置过渡保持。
- technical_study_binding.js只在用户显式选变体时，把完整关键帧副本放进对应motionPlan.actions[].referenceMotion；variantId为source-study:<assetId>@<version>，保留skillId和instanceId。当前候选仅2.403。候选匹配不是自动识别、专业难度认定或计分授权。
- MotionPlan.compile校验角色、候选编号、版本键和固定路线锚点，输出真实技巧事件及customMotion；movement=false，不转为过渡。独立内嵌版本不随动作库更新替换。默认代表映射不变；切回原变体显式移除referenceMotion。
- Workbench“变体”列增加候选技巧选项；选择后仍需确认时间/位置。切换示意不改动作目录的难度值、扣分和冻结评分。分类状态classificationConfirmed始终未自动改成true。
- ChoreographyPlan.assignCustom与compile都拒绝technical-reference角色，普通舞句库不显示它。不能把高举腿立转当舞蹈片段避开技巧实例。
- 内嵌技巧示意支持工程导入/导出与放映；本批未加入技巧示意的关节编辑界面。普通舞句仍可在原PoseStudio编辑、悬停及拖入。
- 新示例文件内含候选2.403真实技巧实例，D/E报告留空；导入主网页后，原有引擎可能计算当前候选草稿D分，切换视觉变体不改该D报告。它不代表对原视频难度或成绩的判断。原片来源/观察/推断与未核验标记见examples/d19/。

以下为D18及更早的历史说明；以上述D19合同为准。


当前正式版本为D18 / v2.10.0，从完整D17重新制作27.9—31.55秒舞句，未合并已被用户拒绝的Luna试验。先读UPDATE_D18_REBUILT_TRAVEL.md和PATCH_MANIFEST_D18.json。保持单代理、短段看图理解动作→编写→同步对照→验证的工作方式，不再自动分派Luna。D17原资产/骨架/示例完整保留。

新增qin_motion_followthrough.js：ref_qin2025_forward-step-armline-study v1，23帧、3.65秒，参考目录28版/25ID。demo/qin-forward-study.html用同一源视频时钟展示两个观察角；demo/qin-forward-flow.cjs进行真实导入/拖放/编辑/导出/音乐播放/原片核验与同步录屏。examples/d18/qin-forward-continuous.gymproject为21.2—31.55秒10.35秒选段；不含视频、音频或完整技巧串。下一段从31.55秒继续，先识别后续动作类型；不要将它混进非计分舞句。躯干仍是刚性段，只使用现有四元数整体倾斜，人体外观/脊柱改造后置。

以下为此前D17及历史合同；与当前状态冲突时以上述D18说明为准。


完整D16上继续开发的D17。先读`UPDATE_D17_NEXT_DANCE.md`、`QIN_CONTINUATION_D17.md`、`PATCH_MANIFEST_D17.json`、`ASSET_COVERAGE.md`及源码。补丁仅含相对D16变更；历史章节保留，D17续接说明优先。不能把原始GitHub旧版当作D16。

用户流程：2D画路线/标注动作 → 音乐与动作编排 → 过渡分段与舞句 → 保存 → 完整放映。要求预设小人示意、可靠性优先、动作列表细节完整。用户已明确：技巧串的间接连接和舞句/走步/技巧之间的衔接都要做。

约束：保留旧ID、instanceId、clipId、旧变体选择、冻结评分与历史；音乐/动作/镜头共用主时钟。装饰舞句、用户动作、视觉修饰、镜头不自动改变D/E/ND。只交付变更文件、更新.md、示例、测试和真实视频；不推送GitHub、部署、写线上数据或联系第三方。

132项技巧仍是逐ID代表性程序化映射，64项内置过渡仍为44舞蹈/地面、20走步；全变体和专业动作审核未完成。D11/D12生成的示例/版本和骨架功能不得重复计入内置资产数量。

## 当前已实现与未完成

| 方向 | 已实现 | 待做 |
|---|---|---|
| 成套保存版本 | D11成功保存版档案、命名、摘要差异、分支恢复、复制、备份预览、持久化与失败回滚 | 逐键/无限记录、逐字段图形diff、云同步 |
| 扣分/完整放映 | D9冻结实例/时间事件、入场亮相/E HUD；D10直体空翻屈膝/绞腿示意 | 其他动作/扣分形变、真实严重程度还原 |
| 用户造型 | D10固定骨长15关节、手脚/膝肘、髋高度、支点/关键帧；D11显式v2躯干角度和支点标记；D12髋移动/端点对齐与显式v3沿线资产 | 全部关节、任意翻转、多周造型、人体碰撞/动力学 |
| 动作库 | 版本库、独立预览、拖放内嵌；D11完整备份合并、移除、最高版本流水 | 高级检索、跨设备同步、与计分技巧绑定 |
| 过渡衔接 | D11端点诊断/地面桥接；D12原姿态参考、髋/手脚对齐、可达范围；显式v3沿线走步与世界落脚 | 无缝匹配、腾空/倒立/任意路线自动衔接、接触/碰撞动力学 |
| 间接连接 | D11明确辅助动作选择、独立预览、真实插入实例、时间/空间预留、判罚索引迁移、当前评分失效 | 所有比赛连接识别、专业物理衔接 |
| 镜头 | D10手动轨道、5预设、渐入/渐出、全身跟随、规则建议、回轨 | 专业摄影、美学/遮挡智能选择、视频导出 |

## 文件入口

| 文件 | 职责 |
|---|---|
| routine_document.js | 原v2文档规范化；不要丢弃未知但应保留的旧资产选择 |
| routine_controller.js | 保存/导入/历史/工作区事务；D11将versionHistory与文档同次写入，恢复时避免默认画布边界误算冻结D分 |
| routine_versions.js | 纯保存版模型、内容比较、分支ID、容量保留、差异摘要 |
| version_timeline.js/.css | 独立版本浏览器、命名/恢复/复制/备份；未确认的备份只预览 |
| editor_policy.js | 统一占用判断，含versionTimeline和indirectEditor；不要再堆独立按键锁 |
| routine_connectors.js | 纯显式间接动作插入，保留原两端身份/关系，迁移skillIdx，改动后评分待重算 |
| indirect_editor.js/.css | 间接连接独立预览和确认，提交失败整体回滚 |
| motion_handoffs.js | 相邻端点诊断、旧比例到新骨架重定向、同锚点地面衔接生成 |
| motion_rig.js | v1/v2固定骨长、IK、支点、关键帧；v2躯干方向，显式upgrade与bridge |
| pose_studio.js/.css | 关节编辑/独立预览/动作库备份合并移除/版本流水；支持从衔接生成窗口继续编辑 |
| choreography_plan.js / choreography_editor.js | 原过渡时间分段/空间锚点、固定版本内嵌、悬停/拖放；新衔接按钮只对空预留片段生成草案 |
| motion_plan.js / motion_renderer.js | 原技巧映射与时间编译；旧技巧未改写，新Rig走customMotion，显示contactWorld |
| performance_replay.js / performance_stage.js | 原冻结事件和音乐主时钟、视觉修饰/镜头/完整放映，不向评分写新金额 |

index.html是实际加载顺序。routine_versions在routine_controller之前；handoffs在renderer之后、Workbench之前；indirectEditor和VersionTimeline在主要状态桥接/策略/播放器之后挂载。

## 保存版合同与事务

工作区仍使用`gymChoreoWorkspacesV2`、schemaVersion=2，单个ws新增可选`versionHistory`：schemaVersion=1、routines[]、removedCount、omittedCount、lastOmission。每个routine有routineId、headId、nextSequence、entries[]；entry有versionId、sequence、parentId、savedAt、label、reason、document，恢复时可有sourceVersionId。不要把整套保存版与全局动作库版本混淆。

旧工作区缺少档案时，第一次成功保存记录当时实际基线与当前文档，不伪造过去操作。内容比较忽略revision计数，包含评分与音乐/编排；相同文档自动去重，强制命名版可相同。恢复追加新记录，选中的旧版作为可用父节点；来自外部/已保留范围外的来源用sourceVersionId标记。复制新成套重新分配文档ID，不继承原草稿版本链。

上限：每套40版、每草稿8个成套分组、约420000 JSON字符。较旧记录/分组可被移除，界面显示removedCount；长期用备份保存。单个超大文档自动保存仍写当前草稿，只记录版本遗漏（按内容去重的lastOmission）；强制命名版过大明确拒绝。不要因为版本容量把原本可保存的成套变成不可保存。

档案与文档在W.saveCurrentState/S.persist的同一localStorage写入，不做第二个“尽量保存版本”的非原子写入。S.atomic回滚画板、工作区、session和会话撤销栈。版本恢复/间接提交窗口在内部committing/restoring状态允许自身事务调用，失败时窗口/原内容仍可继续。

版本备份格式`gymchoreo/edit-versions` schemaVersion=1，带workspaceId和history；读取上限2MB，先验证，按当前routineId只读预览；恢复/复制才落地。备份不包含音频文件和独立放映快照中的镜头设置。

## 造型与动作库合同

旧格式：gymchoreo/custom-motion，schemaVersion=1，rigId=schematic-15-v1。新格式：schemaVersion=2，rigId=schematic-15-v2。均保留稳定assetId/assetVersion/name/duration/nonScoring=true/frames。v2每帧pose新增torso={lean,side,twist}（弧度）；v1不允许非零躯干姿态，显式upgrade才转换，保存为独立版本。

本地X前后/Y高度/Z左右，v2整段躯干/髋连接由三个角度重建，固定骨长，手脚IK重解。角度范围前后85°、侧倾65°、朝向180°，朝向插值走短路径，不能冒充多周转体。手脚支点跨帧保持位置，需先解锁再移动。15点预检与密集测试不是连续时间动力学证明；运行时冲突仍暂停提示。

Rig.sample保留本地contacts供编辑，并提供按世界朝向/镜像转换的contactWorld供渲染。新增帧/复制帧必须保留torso，不能只拷joints/contacts，否则v2会丢方向合同。

库键gymChoreoCustomMotionsV1，schemaVersion=1，assets[]与新增versions[]最高版本流水。原单动作schema不等于库schema。最多100个可选版本/4MB，流水最多2000资产ID；移除保留流水，下一次保存不能复用旧版本号。完整备份为gymchoreo/custom-motion-library，带assets和versions；合并同ID同版本内容冲突时整体拒绝。已移除内容不保留全文，同版本冲突检查仅针对现存库条目；外部恢复需可信备份。已嵌入片段的customMotion副本不受库移除、合并或新版本影响。

## 两类衔接边界

间接连接的“++”只是评分关系，不足以推断具体中间动作。2D列表明确选择辅助动作后才插入，每次产生独立instanceId，沿用ghost语义，不增加DV；两端间接关系按原引擎保持。manualDeductions.skillIdx随插入偏移，原两端instanceId和其他路线不变。预留两端之间的时间/路程、总路线时间不变，相关confirmed=false。当前E报告解冻、needsRecalculation=true、最终结果null；旧历史和保存版本不动。不要为了保留旧成绩而忽略新动作造成的评分输入变化。

舞句桥接从自定义尾帧到首帧或站立参考；接触改变时插入显式解除接触阶段，共享地面锚点可保留。预留片段从两侧生成时，要求空片段、pathStart=pathEnd、相邻时间连续、空间同锚点、可站立地面姿态；拒绝缺动画、腾空/倒立和瞬移。读取实际程序化端点后重定向到新骨架，记录endpointReferences和retargetMaxError。**示例最大偏差约0.268m，属于需人工调整的推断舞句，不能宣称无缝完成或专业合格。**不会自动覆盖原舞句，需保存为新资产并显式拖回片段。

衔接检查的距离/朝向阈值只是提示。不要用几何相近判断FIG连接是否成立，不要在视觉层自动加分或扣分。

## 原有放映合同继续保留

entering→ready→playing/paused→finished，入场时time=0；有音乐用audio.currentTime，无音频才累加预览delta。镜头直接读取同一time，无独立镜头计时器。PoseStudio和连接独立预览有自己的时钟，暂停父Workbench，不改变成套主时钟。

冻结E事件保留D9的visualStatus=text-only字面值用于快照一致性检查；实时是否形变看运行层visualApplied/HUD，不能改写冻结事件。屈膝/绞腿只适配腾空直体空翻，绞腿还要求有转体；金额不决定角度。不支持则文字标签。

放映快照仍gymchoreo/performance-replay schemaVersion=1，presentation包含visualEffects和cameraTrack。镜头预设wide/overhead/side/front/follow；不重叠，ease≤0.8秒且不超过段长一半。镜头设置仍只随放映快照导出，不自动进入主草稿或保存版。音频文件需重新选择；旧快照无presentation继续可读。

## D11历史验证与当时后续（D12更新见文末）

新增tests/d11_features.cjs和demo/continuity-flow.cjs；保留原评分/草稿/132技巧/64过渡/放映/D10创作回归。实际结果和源码SHA见demo/verification/d11-validation-summary.json；视频为真实本地Chromium原速、无音轨；未验证生产云端、真实手机/多引擎或专业动作。

examples/d11内5个原创夹具分别为躯干动作、推断地面衔接、带衔接成套、待重算的间接成套、两版保存备份；不是运动员原版或用户真实编辑日志。导入入口对应格式，不互相混用。

后续优先：更细的版本差异/保留管理，衔接端点手动对齐与可达性提示，再做根运动/走步和更多接触阶段；之后扩展更多扣分形变与摄影策略。旧技巧骨架迁移必须逐ID/变体对比，不批量替换；全变体、物理真实性、完整专业审核与带音乐视频导出仍未完成。


## D12 接续说明（以本节和当前源码为准）

D11运行目录清理后，本次由历次差异包、已保存浏览器追踪中的HTML/CSS及GitHub未修改原文件重建运行基线；没有用GitHub旧版替代D11。D11补丁45项和保存验证记录的40次源码校验（涉及27个文件）逐项匹配，重新运行既有逻辑/浏览器基线。恢复证据摘要随D12验证报告交付，运行时和完整项目不打入差异包。

`motion_rig.js`保留v1/v2分支；新增可选endpointTargets（原姿态、来源实例、start/end），以及translate/targetFor/endpointReport。目标坐标先逆转片段朝向偏移和镜像，保存在作者局部坐标中。固定端点蓝色参考只在首尾编辑帧显示；平均/最大/选中关节误差和两骨段可达范围是几何提示。髋部移动继续保持锁定支点，失败回滚；调整不保证骨架全身重合。

`MotionHandoffs.referencesForClip`只给固定锚点自定义片段补充参考，不改已嵌入副本；另存新版本后需手动填回。原来的空段生成仍要求同锚点、连续时间、地面可站立姿态；没有自动腾空/倒立桥接。

**新走步是显式v3，不迁移旧资产。** schemaVersion=3、rigId=schematic-15-travel-v1、travel={schemaVersion:1,planner:mid-stance-v1,referenceDistance,swingHeight,maxStride}。作者局部髋XZ固定0，暂不允许手部地面支撑；沿用v2躯干。frames中contacts定义下一个帧区间的足部支撑。`travel_motion.js`按实际路线弧长定位根；每个连续支撑区间以其中点路线位置规划一个固定世界落脚点；摆动脚插值并抬脚，再以两骨段IK求腿。不累加支撑状态，不启用第二个成套时钟；任意seek读取相同结果。

编译生成runtime event.travelContext，M.sample与Renderer.pose共用它；导出只保存原路线/片段/内嵌资产。v3拖入后保留空间终点，v1/v2仍固定锚点。路径、镜像、朝向、时间分段改动会重编译校验，失败不替换原编排。原始v3局部帧不能直接作为固定桥接世界端点，必须在编排中读取实际端点。

新建模板2—12步，参考距离0.2—12m，0.6—120s，抬脚0.04—0.35m；每帧仍受原骨长和关节边界约束。单脚相邻落脚的水平距离受maxStride（0.4—1.8m）限制，完整映射以101等分点、帧边界及两侧epsilon、最多64处大于45°转角检查IK/穿地；过多急转要求拆段。模板参考距离不强制实际路线同长；运行时错误仍会暂停提示。采样通过不是连续时间/动力学证明。

动作库保存修复：外部资产修改后首次落库不复用源版本；新版本大于本地最高流水及输入版本；删除后也不复用、不过度递增。旧草稿内嵌版本和历史快照保持。仅存动作库不会自动替换成套。

D12示例三个：examples/d12/README.md说明入口。d12-reference-handoff带原姿态参考但未人工消除所有偏差；d12-route-walk为原创十二步；d12-walking-routine为22秒完整夹具，原评分E=9.2，参考端点和走步仅演示、不计分。新增测试tests/d12_features.cjs、自动流程demo/route-walking-flow.cjs（npm run walking）。实际验证见demo/verification/d12-validation-summary.json；录屏无音轨。

后续可继续：按端点差异调整真实衔接资产、跨骨架统一迁移审查、更多步型/接触和路径朝向编辑、更细的版本差异与检索、更多扣分形变/摄影策略。所有细分技巧变体、腾空/倒立自动衔接、人体碰撞/完整动力学、专业动作审核、真实移动设备和生产云端验证仍未完成。本批没有新增或减少132项技巧代表映射和64项内置过渡。


## D13 续接说明（优先于历史章节）

用户补充：希望自己编辑并导出一套JSON，每次演示通过网页真实文件入口导入同一文件复测。主编辑区已有“导出成套”和“导入成套”；音频需另附，镜头可另导出放映快照。当前尚未收到用户自编文件，不能把本批示例测试称为已测用户成套。

新增demo/routine-file-audit.cjs（npm run file:audit）。支持--routine路径、--audio路径、--full-play及原有--channel/--executable/--headless/--output。始终本地隔离服务器、阻止真实远端写入，不连接线上网址，不覆盖源文件。通过真实input[type=file]和下载事件导入/导出/重导，保存/刷新，逐实例首中尾，条件满足时完整放映和快照导出。报告记录输入文件SHA-256、时间事件、警告、是否完整播放及明确的跳过原因；不自动确认技巧或重算评分。音频缺省≤180秒用明确合成测试音，更长用无音频时钟。待确认/过期评分等不满足放映条件时记录skip，不伪装通过。此工具不是任意JSON自动覆盖全部执裁和交互。

实际文件流程暴露并修复：W.init首次无存档时没有渲染新工具栏，现先观察状态再直接渲染，不额外重算恢复评分。RoutineView的文件读取采用序号，只处理最后一次选择；若读取期间草稿ID/成套ID改变则取消，失败或完成后清空选择器供重选。此序号同时覆盖成套与放映快照入口，不让旧读取结果覆盖新目标。

ChoreographyPlan.spatialEnd现在可穿过多个被越过的走步终点，继续同步后续空间锚点；仍保留时间、clipId与嵌入资产。越到终点的片段可收缩为零位移，不删除资产；原有步幅/可达检查仍执行，失败仍不改原编排。终点早于自身起点明确拒绝。ChoreographyEditor.commit对完全相同的计划直接返回，不写入重复撤销记录或把未改内容标脏。

MotionHandoffs.compare(plan,fromId,toId)只接受实际相邻稳定ID，返回两侧真实世界端点、15项关节距离、最大/平均、时间间隔、路线锚点差与实际足部高度/显式contactWorld标记。没有显式支点不等于腾空；缺动画拒绝猜测。handoff_review.js/.css在Workbench原窗口内提供两幅可旋转/缩放的只读对照画布，分别居中，空间误差以数值为准。父播放暂停，无新增时钟或评分；编辑重编译后重新采样，换文档/关闭/收起时清理Renderer。父Workbench的统一锁继续生效。

TravelMotion.schedule提供左右足支撑/摆动的完整分段、对应原始帧索引和结束帧触地（不把最终触地反推为前一区间支撑）。PoseStudio新增左右脚支撑时间轴，点击定位到真实编辑帧及该脚；播放实时显示支点状态，不因此更改资产。关节/时间调整后仍需按原有规则校验并独立保存版本。

新增tests/d13_features.cjs（25项）、demo/handoff-review-flow.cjs（22个场景）、scripts/build-d13-examples.cjs和两份示例JSON。固定文件工具用可放映示例与待确认旧示例分别验证；后者完整放映明确不运行。详细证据见demo/verification/d13-validation-summary.json。D13视频含指定文件导入/导出/完整放映和新面板，原速、无音轨、明确示例。

内置数量仍132技巧代表映射、64过渡。本批六步示例是既有v3模板实例，不计新内置资产。全技巧变体、专业审查、全身碰撞/动力学、自动腾空/倒立/任意空间衔接仍未完成。后续拿用户自编JSON作为固定回归样例，再按实际失败点补充断言；可继续做从成套片段直接编辑内嵌动作、支点/步型扩展、版本差异和更多扣分/摄影策略。不要宣称本次检查消除了所有Bug。


## D14 续接说明（本节优先）

本批在38项D13补丁逐字节匹配、13项未改动原文件按既有记录校验后开发；原始GitHub仅用于恢复已知未改动文件，不视为D13。未推送/部署/写线上数据。

用户上传秦心怡视频：101.517642秒、1280×720、约59.94fps，SHA为`3c7bf26f56a8ebef1d4472181e3fa31c6dccdcae3d80a70a192335608c8c44df`。`reference_motion_assets.js`制作15个独立手写关键帧补编（10固定/5沿线），来源时间和简化均在provenance中；不计分。ChoreographyEditor将参考目录与个人库合并展示，同ID同版本已在个人库时去重，原64内置和132技巧不变。不可把15项称为原比赛全部编舞完成或专业审核。`QIN_XINYI_2025_VIDEO_BREAKDOWN.md`列出全视频区间及未制作项；57.4秒示例只是选段合集。

`editEmbedded()`捕获workspace+routine身份及父编排JSON，PoseStudio在副本上编辑。单独保存库不回填；明确“保存新版本并替换此片段”先另存，再回调P.assignCustom+compile+commit，仅目标clip改变，父窗口仍须保存。外部未改动源也另存更高版本；目标在创作期间变化则拒绝。路线编译失败时已保存库版本保留，可调整或重试，不声称库写入回滚。只读禁写，旧clip/asset/instance/评分/历史副本不受影响。

T.create新增可选style=soft/prance/cross；不传保留旧默认字段和行为。柔步降低髋并延长重叠支撑，抬脚步缩短支撑并用更高默认摆脚，交叉步改变足部横向锚点；仍是mid-stance-v1规划器、无第二主时钟。travel.style仅允许这些新值，旧资产无style继续兼容。没有声称完成踝/足尖、全身碰撞或膝/臀等新支点。

统一工程为JSON容器`gymchoreo/project` schema1，扩展名`.gymproject`，不是ZIP。`project_archive.js`纯数据预检/字节SHA256/规范base64/镜头校验；`project_session.js`负责浏览器音频解码时长预检及现有RoutineState.importJSON事务。一个成套+已载入音频+presentation，不含全局库/所有历史。音频≤24MB，工程≤38MB，成套≤4MB；缺少已记录音频时拒绝导出，要求重新载入或显式移除记录。拒绝损坏编码/校验、不可解码、过短音频和不合法镜头，提交前不改变草稿。主JSON/快照/工程共用最后一次选择序号；慢文件或切换目标时不回填。确认取消/写入失败不更新附件上下文。

工作附件按workspaceId+documentId与路线/实例/编排/音乐签名隔离，最多10个内存条目，不自动写音频进localStorage或服务器。刷新后成套仍按原草稿保存，音频与镜头需重新“打开工程”；界面和文档明确此边界。主界面可导出保存过的工程；Workbench导出当前未保存编排及载入音乐；Stage导出当前音乐+镜头+冻结document。镜头不写评分；build恢复使用P.restore生成新的冻结快照，不能修改P.create返回的只读对象。修改路线/编排后旧镜头缓存失配，不自动错误绑定到新时间线。

测试与真实录屏见`demo/verification/d14-*.json`，主脚本`demo/project-assets-flow.cjs`，15舞句逐项预览`demo/qin-reference-preview.cjs`，逻辑`tests/d14_features.cjs`。详细数量以本次UPDATE_D14和最终验证摘要为准。接下来优先新增显式多支点骨架再补完整地面舞句，进一步姿态/朝向连续性、全技巧细分变体和专业审查；持久音频缓存、多引擎/真实手机/云端、带音乐视频导出仍未做。


## D15 续接说明（本节优先）

目标主流程以用户本次澄清为准：画板路线/动作 → D分 → 音乐时间编排 → 2D/3D同钟完整播放。E回放/造型/镜头为附加能力。D14 49项变更逐项哈希匹配后复制baseline_d14；无GitHub/线上写入。

新增floor_motion.js显式schemaVersion=4/rigId=schematic-15-floor-v1，仍15关节/固定骨长；pose.orientation单位四元数，不混旧torso。髋0.019–2m、关节不穿地；腿/臂屈曲上限175/170度仅适用新rig。supportJoints为手、足、膝、hip、neck（后两者是坐骨/背部接地点示意，无体表）。F.make/solve约束两骨段；锁膝同时约束髋到膝及膝到足长度，不可达拒绝。接点跨帧固定，改变前显式插入解除帧；F.between线性根/目标+四元数最短路径+IK，32点预检及密集采样，不等于连续动力学证明。沿线v3不能直接升级，需读实际世界端点。

MotionRig仅在显式v4/带orientation造型处分派新模块，旧分支不改；F.fromLegacy复制v1/v2为显式v4，原关节几何保留，保存独立更高版本；不批量迁移。F.fromModel用于实际地面端点同骨架参考，MotionHandoffs.forClip在两侧有v4时产生v4桥接；保持空段、同锚点、连续时间条件及来源ID/目标记录，不覆盖已有舞句。

FloorStudio由PoseStudio facade打开/关闭/status/message转发，统一EditorPolicy识别，不增加另一套主锁；切文档释放renderer。支持关节目标、髋高、旋转增量、多支点锁、帧时间、增删帧、撤销、六种参考造型、独立库保存、明确回填。将锁定造型直接应用一帧若与相邻帧冲突会拒绝；另提供“新建此造型动作”建立独立完整静态片段。新建/生成未保存关闭可取消。参考7版在floor_motion_assets.js：4新ID/3旧ID v2，旧15参考版本不删，目录22版19ID。

RoutineActions.calculateD使用现有D引擎+原存储事务，不开始E会话、不重随机E。PerformanceReplay.createRoutine生成source.presentationMode=d-only、无E事件/表演身份的只读播放快照；Stage在基础播放副本重新算当前D，不改写原报告/历史。P.restore按source模式恢复，未知模式拒绝；旧P.create评分核验保持。主入口routine-play与Workbench routine-play为基础播放，原performance为E回放。2D/3D只切Renderer.mode，同一time/audio.currentTime；视角选择本身未写入镜头工程。

ReferenceVideo为Workbench局部details，SHA匹配当前编排事件provenance、校验时长；按start+(end-start)*sample.progress seek参考video，静音、pause、无独立播放clock、不影响音频主时钟。非映射段隐藏并不猜测；移除/换文档清理URL/事件/待加载Promise。源视频不进入项目JSON，需本地重选；支持浏览器原生可解码格式。当前H.264在精简Chromium不能解码，已以完整Chrome131旧headless验证。不是任意视频一键识别/重建。

示例examples/d15，脚本demo/floor-workflow-flow.cjs支持--reference-video；本环境完整Chrome用--legacy-headless兼容模式，用户常规Chrome/Edge无需此选项。具体最终逻辑计数以UPDATE_D15和demo/verification/d15-validation-summary.json为准。ROADMAP_QIN_FULL_RESTORE.md记录全部后续项；下一步应核对本视频技巧/跳跃/转体与原始路线、完整时间轴和所有交界，不把选段或通用示意动作冒充原版整套。


D15交付前新增修复：Workbench.change/ChoreographyEditor.change对数字/路线字段使用changingFields重入保护，避免活动input在innerHTML重绘时原生blur/change再入，造成DOM移除异常和时间回退。Workbench音频/倍率不被此同步字段保护阻塞。最终浏览器断言3→6秒在输入、compiled.duration、保存document和实际导出.gymproject中一致，完整播放6秒；不要只检查播放成功而不查目标时长。

## D16 续接说明（本节优先）

用户明确指出：原舞句太慢、位移和速度不匹配、旋转不足。D15完成的是功能链路和粗略示意，并非原视频动作还原。用户随后授权先尝试短段还原，不继续堆通用资产数量。

新增qin_motion_study.js，上传源视频9.0—13.4秒，36个观察事件；18帧/1.8秒与19帧/2.6秒两个v4子段，共享局部坐标原点，交界15关节一致。ID为ref_qin2025_turn-knee-study与ref_qin2025_turn-step-study，均v1；不替换旧ID/版本。当前参考目录24版/21ID，原132/64内置数量不变。连续朝向保存在motionStudy.observations的unwrapped数值中，再用小于180°间隔四元数关键帧保留运动路径，未修改旧最短路径插值。整圈能力另有工程测试，不把这段当FIG转体难度。

motionStudy按事件保存源秒数、可见观察、推断根位置/朝向/支撑与置信边界。米制位置未标定，单机位左右腿遮挡、支点和角度仍推断。姿态不再均匀拉长；不额外插0.24秒保持，只有相邻足位置一致区间锁点。固定锚点允许内部局部根位移；两子段共享原点，不重归零后一段。用户若单独拖放/改朝向/改锚点，仍要重新核对交界，不能称任意无缝。

只读demo/qin-study.html + qin-study.js三栏显示源视频/D15/D16。SHA验证，固定区域等比例裁切放大、原速/半速/源帧步进/seek；直接源video.currentTime和源音轨唯一时钟，不改变主编排音乐时钟，也不上传/保存源视频。需浏览器H.264解码。main目录脚本加载并在ChoreographyEditor参考库增加两项；旧数据/实例/历史/评分不迁移。examples/d16含库、观察记录、成套JSON和无音乐.gymproject。两项为连续舞句的子段，不作两项全新编舞计数。

测试：tests/d16_motion_study.cjs 17项；加既有480项共497。demo/qin-study-flow.cjs 12场景 + 最终D15主流程21回归，实际33场景/0页面异常；没有重跑历史全部202浏览器场景。最终源视频对照后修正手臂伸展、提膝小腿方向和取景，再验证。证据demo/verification/d16-*.json；演示视频静音，页面可播放原片音轨。

后续必须以QIN_MOTION_STUDY_D16.md为当前质量状态：手臂轨迹/肩髋扭转/脚尖/接触面/真实距离/精确转角仍不准，没有像素误差标注集或专业动作审核。先对本短段做2D关节点和落脚标注、场地/相机标定，再拟合3D并同时间对照；不要一口气生成其他大量舞句并称已还原。完整原版成套、全部技巧变体、自动推理入口仍未完成。

## D17续接说明（本节优先）

用户认可短段试作方向并授权继续；随后特别提示：不是帧多就准确，要理解编舞在做什么。允许适当降低帧密度。人物更漂亮/真实的改造明确留到后续，本批未改MotionRig/FloorMotion/Renderer或骨架比例。

新增qin_motion_continuation.js：13.4—16.4秒近原地摆臂脉冲/点脚（20帧）、21.2—24秒轻弹交叉步/后展收腿（21帧）、24—27.9秒收放臂侧步/屈膝后摆腿（24帧）。64个不同源时刻、65帧；新ID分别ref_qin2025_pulse-point-study、ref_qin2025_rebound-arch-study、ref_qin2025_side-kick-study，均v1。最后稳定ID沿用kick字样，展示名及动作解释是屈膝后摆腿。同步观察后修正了未交付试稿的直腿前踢误解；不能把当前解释称专业分类。

motionStudy.intent保存动作含义、支撑意图和人工选事件时刻；原观察与几何推断分开。第一段根几乎原地，不使用六步1.8米模板；轻弹释放支点；后摆腿先把髋转到支撑脚上方，另腿向后屈膝抬脚。真实米制几何/深度/遮挡腿仍未标定。13.4秒复制D16末姿态和局部原点，接成9—16.4秒7.4秒；24秒共同15关节/支撑一致，接成21.2—27.9秒6.7秒。16.4—21.2技巧串未制作，不插舞句补洞，不拼接称原版整套。

main index与ChoreographyEditor追加三个独立资产。参考目录27版/24ID；原132/64不变。D16原代码/例子字节不改；D16/D15演示脚本仅调整目录数量断言以兼容追加，不减少验证。示例examples/d17提供两份独立.gymproject/JSON、库与观察记录，均无音乐/技巧/冻结评分。悬停、分段、拖放、内嵌副本及实例/版本/评分/历史继续原合同。

只读对照demo/qin-next-study.html/.js：source SHA与时长核验，源video+原音轨唯一时钟，可切后续3秒、技巧串后6.7秒、接上D16的7.4秒。旧沿线版通过MotionRenderer/TravelMotion实际采样；旧23.7—24秒空档明确无映射。3D各自跟随人物，地面线显示局部根轨迹；按区间调整观察角度但未标定源摄像机。源视频不打包、不上传，不改变主编排音乐时钟。录屏静音，页面可播放源音轨。

验证19套逻辑514项，本批17项含各1001采样、交界、轻弹离地、屈膝后摆与支撑腿；浏览器demo/qin-next-flow.cjs 13场景+D16 12+D15基础21，共46，0页面异常。源画面修正后重跑新17项与三个浏览器套件；没有重跑历史所有202浏览器测试。近直腿IK epsilon边界0.28mm差异，断言0.5mm，未放宽骨长/锁点/穿地；并非动力学证明。交付记录见demo/verification/d17-*.json。

接下来可续27.9秒后绕臂行进；31.7秒附近单腿转体须核对类型/周数并走技巧身份/计分规则。模型美化以后统一做身体轮廓/比例、手脚/朝向辨识、伸展、肩髋扭转与重心脚尖表现，别只换外壳。继续保持旧资产/实例/音乐时钟/评分冻结，不自动迁移。完整成套、源相机/真实位移、全技巧变体、专业动作审核/动力学/自动视频推理仍未完成。


## D27接续：开场复核版已接入，旧版本保持

当前为D27/v2.19.0。主要模块qin_opening_d27.js；新工程examples/d27/qin-assembly-review.gymproject，核对页demo/qin-opening-review.html，生成scripts/build-d27-opening.cjs，逻辑tests/d27_opening.cjs，浏览器demo/opening-flow.cjs。只更新新工程0.9—9秒三段，9—16.4秒保持已有舞句。track/instance/clip身份保持，音乐与报告保留。下一步仍应做源场地标定、未辨跳跃、其余27处接缝和视觉逐句验收，不按帧数宣称还原完成。

逐项清单见UPDATE_D27_OPENING_RECHECK.md，实际验证见demo/verification/d27-validation-summary.json。


## D28当前交付与接续

当前D28/v2.20.0。模块qin_bow_d28.js、生成scripts/build-d28-linked.cjs；工程examples/d28/qin-assembly-review.gymproject；核对页demo/qin-bow-linked-review.html；逻辑tests/d28_bow_linked.cjs；自动化demo/bow-linked-flow.cjs、demo/bow-detail-flow.cjs、demo/bow-linked-viewport.cjs。重点修复14.4—16.4俯身，并接通助跑入口；连续预览至31.55秒。route_bound_motion的朝向元数据已修正，关节几何不变。其余26处接缝、89秒待辨跳跃和全场路线标定仍未完成。

逐项变化与边界见UPDATE_D28_BOW_LINKED.md；验证见demo/verification/d28-validation-summary.json。


## D29接续：技巧串骨架与入口参数

当前D29/v2.21.0。新增acro_playback.js，修改motion_plan、motion_renderer、motion_workbench以支持可选acroPlayback配置；旧默认渲染不变。scripts/build-d29-handoffs.cjs生成3个几何适配版本、统一骨架工程和qin_handoffs_d29.js。工程examples/d29/qin-assembly-review.gymproject，核对页demo/qin-acro-handoffs-review.html，测试tests/d29_acro_handoffs.cjs。三串13处实际边界检查通过，提示26→16；剩余转体、跳步、舞句朝向、89秒分类与源路线标定继续处理。注意配置切回默认会失去原专用入口参数，可重新导入原交付工程恢复。

逐项内容与边界见UPDATE_D29_ACRO_HANDOFFS.md；验证见demo/verification/d29-validation-summary.json。

## D30接续：先空间，再落脚和髋轨迹，再拼3D

复核页demo/qin-spatial-review.html，数据examples/d30/qin-spatial-route-review.json，证据camera-ground-evidence.json，生成scripts/build-d30-spatial.cjs。35支撑区观察/32跨视图映射/3明确时间插值；4角拟合、5角留出检查。notRoutineDocument与readyFor3DAssembly=false必须保持。复核格式仅供此页导入，不能当.gymproject。D29全部工程/资产字节保持。下一步补开场空间观察，重作49.65—60.2秒步幅/落脚，其他段由支撑区求髋轨迹，再重新计算三串动作入口与落地适配；不得直接拉长现有素材或解除支点来通过校验。

## D31接续：路线保持、原动画保持

当前示例examples/d31/qin-source-route-assembly.gymproject，核对页demo/qin-source-route-assembly.html；生成scripts/build-d31-source-assembly.cjs。source_route_motion.js为显式原动画沿线预演，保留所有局部关节，仅作位置及整体朝向处理；sourceContactHints不能冒充contactWorld世界锁定。不要启用或交付已撤回的通用步态替换、不要重画D30路线。下一步按原视频动作语义处理接缝与支点，14处接缝提示、36段支点漂移警示、89秒分类待办均保留。若要修改舞句，新增独立版本并保留旧ID/选择；不把评分与历史数据跟随视觉编辑重算。新模式支持导入、投放、撤销与保存重开；修改绑定时必须检查D30几何及时间映射。

## D32后续接手约束

用户已认可D31前半套及其他部分，只允许两处朝向与末尾两跳定向修订。D32已补19关键帧/两段不同技术试作，保留第一跳待辨身份。读取examples/d32/qin-targeted-fixes.gymproject、UPDATE_D32_TARGETED_FIXES.md与验证报告；不要从GitHub原始版或D29重做。D30空间文件、48轨53事件与96.25秒时长未改；旧38素材载荷保持。新字段sourceRoute.headingKeyframes用于实例朝向；sourcePreview用于明确未分类的技术视觉试作；两者不能改变D/E。

未来“动作后停顿秒数”是待办，本次没有实现；不要给当前成套强加停顿。现有10处接缝与局部足位漂移属于已知限制，后续仅在用户指出的范围修订。

## D33接手重点

基线从旧v4切换到用户确认的v5仓库main提交22914238a03ec3291e878d0723d96dda8a3269ab；仓库D15清单匹配，D16—D32累计内容按运行依赖筛选。交付D33累计包可直接叠加该v5版本，不要再要求用户逐个安装旧补丁。当前待应用代码应以本批源码及PATCH_MANIFEST_D33为准；GitHub仍未由助手推送。

正式示例统一examples/qin-xinyi-2025-aa，主工程project.gymproject唯一可编辑，派生2D/表格/播放引用由scripts/build-qin-example.cjs生成。素材归assets/reference/qin-xinyi。不要重新导入D23错误整套或把其15舞句/16技术试作放回默认库；旧内嵌内容兼容验证须保留。

另修复复制成套丢音频附件：ProjectSession在新工作区登记不可变File，镜头深复制，原成套保持；修复前后浏览器证据存docs/verification/d33。下一批可做纯数据格式迁移与更全面的历史工具归档，当前不批量删除媒体、controllers、后台及SQL。

## D34接手说明

以D33为基线的增量，JSON目录在assets/reference/qin-xinyi/catalog.json，各版本在motions/<assetId>/vN.json。通用加载器reference_asset_catalog.js负责身份、版本、路径、双哈希、完整提交、异步恢复；catalog.js仅启动。不能重新使用archive/asset-builders里的源码覆盖JSON。新版本通过scripts/reindex-reference-pack.cjs检查及显式--write登记，旧版本不可原地改写/删除，新版本不自动推荐或替换成套。

正式示例从source-inventory.json和project.gymproject读取，尾跳悬停预览由工程内嵌动画提供，已与共享库故障解耦。共享库回调只刷新库区域和变体选项，不能重建编辑器或改变输入、焦点、音乐。保留延迟/404/损坏恢复回归。先应用D33，再应用D34；旧位置14个qin*.js由用户按清单手动归档，补丁不自动删除。
