# D34第二批：应用与归档说明

先应用D33累计包，再把本次D34增量包合并到v5根目录。主工程的动作、音乐和身份保持D32/D33；这次改变素材存储与加载。

推荐解压到项目外，先只读核对：

```powershell
python apply_update.py --target "D:\你的项目\gym_floor_exercise_fun_choreo_v_5_0"
```

核对通过后同一命令加`--apply`。它按D33基线核对，支持LF/CRLF基线及重复更新核对，JSON素材换行也兼容，冲突时不写，覆盖前备份，不自动删除文件。也可在确认D33已合并后，人工合并全部文件和文件夹、替换同名文件；不要删除原项目文件夹。

## archive/maintenance是什么意思

在v5根目录新建archive，再在里面新建maintenance。把D33说明中对应的debug_canvas.html、music_debug.html等旧调试页移进去，只作为历史参考。不要把整个项目、controllers或媒体目录移进去。这一步不是安装D34的前置条件。

## 本次资产脚本归档

D34包已经提供archive/asset-builders/qin-xinyi/中的14个源码副本。更新并验证后，assets/reference/qin-xinyi/下旧的qin*.js可删除或移走；不要删catalog.js、catalog.json、motions/或README.md。副本与D33旧文件的SHA清单见docs/d34-archive-map.json；如果同名文件被你手动修改过，先比对再移动。

不自动删除旧位置，是为了避免手工复制补丁时误删用户文件。它们不再被新主页面加载，暂时留着也不会影响运行。archive里的HTML/源码属于历史材料，不保证其相对链接仍能作为独立页面运行。

root下reference_motion_assets.js、floor_motion_assets.js和route_preparation_assets.js暂留：旧示例和回归测试仍可使用，不要因为新入口没加载就删除。音乐、视频、SQL、后台和controllers仍按D33保留。

## 检查入口

主编辑器：导入工程 → 打开音乐与3D → 等待参考库出现 → 悬停预览/拖放/保存重开。

正式示例：examples/qin-xinyi-2025-aa/index.html。该页面使用工程内嵌动画及自己导出的source-inventory.json，不依赖共享参考JSON库成功加载。原视频不随包提供；不选择原视频也能播放工程音乐与3D。
