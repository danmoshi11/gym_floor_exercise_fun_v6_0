# 秦心怡 · 2025全国锦标赛全能决赛自由操

D33目录整理，动作沿用D32。唯一可编辑数据来源是`project.gymproject`：其中保存2D路线、技巧实例、时间线、内嵌舞句副本、音乐与展示设置。`routine.json`及reports/previews/playback.json是从该工程生成的只读导出，不能作为第二份独立编辑状态。关联关系见manifest.json与asset-refs.json。

从网站examples/index.html进入；也可直接打开本目录index.html。下载工程后，在主编辑器“打开工程”导入。仅打开示例不会写入用户草稿；每个用户导入后自行编辑、另存自己的工程。查看网页需HTTP服务，不直接双击HTML使用file协议。

资产放在assets/reference/qin-xinyi，供不同成套复用；本工程中保留其版本化副本，更新动作库不会自动修改旧成套。舞句接到其他路线时仍应检查时长、朝向、步幅及前后姿态。技巧仍使用技巧实例与原库映射，不把装饰舞句计入D/E。

原片0.9—97.15秒对应工程0—96.25秒。38段舞句、14次已选技巧和1个待辨动作构成53事件。原片88.9—89.9秒有视觉试作但编号待确认；reports/score-status.json明确D/E/总分均为空。示例不是专业审核、动作捕捉或100%还原。足位漂移与10处接缝提示见evidence；原视频不随包分发，使用原上传视频可在演示页核对SHA。

修改工程后运行：

```bash
node scripts/build-qin-example.cjs
node tests/d33_release.cjs
```

生成编排表、2D图、动作表、评分状态、资产索引和文件清单。任何导出都保留projectId/版本或主工程校验值；3D是同一路线和时间线的显示，不另建第二条可编辑时间线。完整独立观看请使用导出的MP4；JSON/工程文件需要兼容播放器。
