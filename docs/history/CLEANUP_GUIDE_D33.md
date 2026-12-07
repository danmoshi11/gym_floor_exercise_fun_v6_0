# v5累计更新与清理说明（第一批）

仓库基线：danmoshi11/gym_floor_exercise_fun_choreo_v_5_0，main提交22914238a03ec3291e878d0723d96dda8a3269ab。仓库D15补丁清单逐项匹配；本包合并D16—D32仍有效的共享功能及最终秦心怡示例，不需逐个安装17份历史补丁。

## 先安装，再分批清理

1. 在GitHub Desktop使用Repository → Show in Explorer确认本地仓库根目录。把本补丁解压到项目外的临时文件夹。
2. 推荐先运行只读核对（Windows可把python换成py）：

```powershell
python apply_update.py --target "D:\你的项目\gym_floor_exercise_fun_choreo_v_5_0"
```

显示preflight-passed后，用相同命令加`--apply`。脚本只处理清单中的新增/修改文件，会把被覆盖文件备份到项目旁边的备份文件夹；不会触碰.git、其他音乐、视频、SQL或线上数据。LF/CRLF差异可识别；遇到不符的旧文件停止全部写入，不强制覆盖。也可按清单人工覆盖相同路径，但这样没有自动的基线冲突检查。

3. 启动本地HTTP服务，打开主网页，进入“示例工程库”，检查秦心怡演示与下载工程。在GitHub Desktop检查Changes；只有自行确认后再Commit与Push。此包没有替你提交或推送。

## 当前文件如何处理

| 路径 | 建议 | 本次依据与边界 |
|---|---|---|
| data.js.backup | 移到项目外备份，确认后可删 | 是旧数据副本；主页面及其加载脚本不引用。实际动作表是data.js |
| log.txt | 可删或移到项目外 | 静态运行日志，不参与主页面加载 |
| debug_canvas.html | 移到archive/maintenance/，不作为正式入口 | 主应用无入口引用；是早期单独调试工具，不代表当前正式画板 |
| music_debug.html | 移到archive/maintenance/，不作为正式入口 | 主应用无入口引用；属于旧音乐调试页面，不用于当前主流程 |
| 根目录UPDATE_D*.md、旧PATCH_MANIFEST_D*.json | 可集中到docs/history/后保留 | 是更新与核查记录，不是运行组件；历史说明中的相对链接可能需对应调整 |
| preview3d/ | 暂留 | 独立资产查看工具，不能因主页面未加载就认定无用 |
| controllers/ | 保留，暂不合并 | 主页面实际加载其中多个文件；名字相近不代表可以删 |
| musictemp/、music/、cards/、videos/、images/ | 本批保留 | 包含仓库独有媒体和用户素材；静态代码无引用不足以证明可删除 |
| server.py、scripts/、sql/、admin.html | 保留 | 有维护、上传和后台用途，本轮未对线上业务做破坏性清理 |
| examples/d11—d15、creative等 | 保留 | 覆盖版本、造型、音乐工程和地面动作等有用功能，不全是秦心怡还原的废稿 |

上述清理不由安装器自动执行。四个具体候选的SHA见docs/cleanup-candidates.json；若本地同名文件后来改过，应重新核对。`.git`不要移动或删除。

## 已替你整理的内容

- 秦心怡动作模块放在assets/reference/qin-xinyi/，通过catalog.js统一登记。仍有构建依赖的早期模块保留；不根据D编号盲删。
- D23错误粗拼接的15段舞句及较早16个技术试作不进入新默认选项。没有把旧实验整套页面放进新示例入口。旧工程内嵌的动画和变体仍按原身份解析。
- 正式示例集中在examples/qin-xinyi-2025-aa/：完整工程、派生文档、2D预览、动作与编排表、评分状态、来源证据和清单。
- project.gymproject是唯一可编辑来源。其他表和图是导出；更新工程后运行node scripts/build-qin-example.cjs重新生成，不分别修改2D、3D两套时间线。
- 历史还原更新说明放在docs/history/。原D15之前的根目录说明暂留，便于你自行分批归档。

## 本批没有声称完成的事

没有新增真人模型、改动作路线或重做认可的舞蹈；没有完成第一尾跳分类或专业审核；完整D/E仍为空。素材仍用既有JS数据模块，catalog.json是元数据索引，尚未进行全库纯JSON迁移。下一批再处理纯数据格式统一、更多历史文档/工具归档及其他独立功能检查。
