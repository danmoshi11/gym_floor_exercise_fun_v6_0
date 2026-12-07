# 参考素材JSON库（D34）

运行时唯一素材数据来源是catalog.json及motions/中的版本化JSON。catalog.js只负责配置共享加载器reference_asset_catalog.js；不再执行14个运动员专用构建脚本。默认69个装饰参考版本、2个技术视觉试作，资产身份与D33相同。

每个文件位于`motions/<assetId>/v<assetVersion>.json`，保留原format、schemaVersion、rigId、nonScoring、frames、来源及推断等完整字段。目录同时核对UTF-8文本统一为LF后的文件SHA-256与动画内容SHA-256。Windows的LF/CRLF转换不视为动作变化。任何文件缺失、损坏或身份不符时整库不提交，编辑器显示重试；已有工程中的动画副本仍可播放。

新增资产/版本：

1. 复制一个兼容的动作JSON到对应新文件，填写新的assetId或更高assetVersion，再编辑姿态、时间与来源说明。
2. 运行`node scripts/reindex-reference-pack.cjs`只读检查。
3. 确认输出后运行`node scripts/reindex-reference-pack.cjs --write`更新目录。
4. 运行`node tests/d34_json_assets.cjs`及相关浏览器检查。

已有ID+版本不得原地改写，也不能静默删去；请增加版本。新版本默认不推荐、不自动替换示例或用户草稿。标为技术参考不会自动增加D/E分，装饰舞句也不会自动取得难度分。来源观察、3D推断和专业审核状态须如实填写。

原构建脚本的副本在archive/asset-builders/qin-xinyi，仅供历史核验，不是新素材的数据来源。旧位置的14个qin*.js停止被主页面使用；手动归档清单见CLEANUP_GUIDE_D34.md。根目录旧reference_motion_assets.js/floor_motion_assets.js等仍为D15兼容工具保留，但新主页面不再从它们构建参考动画。

本轮纯JSON化的是71个参考资产版本。132项技巧的程序化渲染配置、64项内置过渡算法及6个地面造型几何预设保持，不能把本轮称为所有渲染算法已变成JSON。
