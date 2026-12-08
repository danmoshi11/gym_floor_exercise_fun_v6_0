# 文件职责与D35路径迁移表

主入口不变，按README的功能表进入对应文件夹。共91个路径迁移；不把装饰舞句作为计分动作，也不改变存档ID。下面记录的是文件移动，不是删除功能。

| 旧路径 | 新路径 | 职责 |
|---|---|---|
| `ASSET_COVERAGE.md` | `docs/current/ASSET_COVERAGE.md` | 当前状态/交接文档 |
| `CLEANUP_GUIDE_D33.md` | `docs/history/CLEANUP_GUIDE_D33.md` | 历史记录（保留原版本语境） |
| `CLEANUP_GUIDE_D34.md` | `docs/history/CLEANUP_GUIDE_D34.md` | 历史记录（保留原版本语境） |
| `HANDOFF_3D_NEXT.md` | `docs/current/HANDOFF_3D_NEXT.md` | 当前状态/交接文档 |
| `NEW_FEATURES.md` | `docs/history/NEW_FEATURES.md` | 历史记录（保留原版本语境） |
| `QIN_XINYI_2025_VIDEO_BREAKDOWN.md` | `docs/current/QIN_XINYI_2025_VIDEO_BREAKDOWN.md` | 当前状态/交接文档 |
| `ROADMAP_QIN_FULL_RESTORE.md` | `docs/current/ROADMAP_QIN_FULL_RESTORE.md` | 当前状态/交接文档 |
| `TUTORIAL_GUIDE.md` | `docs/history/TUTORIAL_GUIDE.md` | 历史记录（保留原版本语境） |
| `UPDATE_AB.md` | `docs/history/UPDATE_AB.md` | 历史记录（保留原版本语境） |
| `UPDATE_D34_JSON_ASSETS.md` | `docs/history/UPDATE_D34_JSON_ASSETS.md` | 历史记录（保留原版本语境） |
| `VIDEO_UPLOAD_GUIDE.md` | `docs/history/VIDEO_UPLOAD_GUIDE.md` | 历史记录（保留原版本语境） |
| `acro_playback.js` | `src/motion/acro_playback.js` | 动画数据、编译、骨架、衔接与播放 |
| `app.js` | `src/app/app.js` | 主页面控制与兼容入口 |
| `camera_track.js` | `src/motion/camera_track.js` | 动画数据、编译、骨架、衔接与播放 |
| `canvas.js` | `src/editor/canvas.js` | 画板、成套、版本与工程管理 |
| `choreography_assets.js` | `src/motion/choreography_assets.js` | 动画数据、编译、骨架、衔接与播放 |
| `choreography_editor.js` | `src/motion/choreography_editor.js` | 动画数据、编译、骨架、衔接与播放 |
| `choreography_plan.js` | `src/motion/choreography_plan.js` | 动画数据、编译、骨架、衔接与播放 |
| `choreography_studies.js` | `src/motion/choreography_studies.js` | 动画数据、编译、骨架、衔接与播放 |
| `composition_review.js` | `src/motion/composition_review.js` | 动画数据、编译、骨架、衔接与播放 |
| `controllers/app_controller.js` | `archive/legacy-code/controllers/app_controller.js` | 未加载的旧实现，仅历史保留 |
| `controllers/audio_controller.js` | `archive/legacy-code/controllers/audio_controller.js` | 未加载的旧实现，仅历史保留 |
| `controllers/simple_tutorial.js` | `archive/legacy-code/controllers/simple_tutorial.js` | 未加载的旧实现，仅历史保留 |
| `controllers/tutorial_manager.js` | `archive/legacy-code/controllers/tutorial_manager.js` | 未加载的旧实现，仅历史保留 |
| `d_jury_deductions.js` | `src/scoring/d_jury_deductions.js` | 评分引擎、规则与模拟数据 |
| `d_score.js` | `src/scoring/d_score.js` | 评分引擎、规则与模拟数据 |
| `e_jury_deductions.js` | `src/scoring/e_jury_deductions.js` | 评分引擎、规则与模拟数据 |
| `e_score.js` | `src/scoring/e_score.js` | 评分引擎、规则与模拟数据 |
| `e_score_data.js` | `src/scoring/e_score_data.js` | 评分引擎、规则与模拟数据 |
| `editor_policy.js` | `src/editor/editor_policy.js` | 画板、成套、版本与工程管理 |
| `floor_motion.js` | `src/motion/floor_motion.js` | 动画数据、编译、骨架、衔接与播放 |
| `floor_motion_assets.js` | `src/motion/floor_motion_assets.js` | 动画数据、编译、骨架、衔接与播放 |
| `floor_pose_presets.js` | `src/motion/floor_pose_presets.js` | 动画数据、编译、骨架、衔接与播放 |
| `floor_studio.css` | `styles/motion/floor_studio.css` | 样式，内容保持原样 |
| `floor_studio.js` | `src/motion/floor_studio.js` | 动画数据、编译、骨架、衔接与播放 |
| `flow_state_manager.js` | `src/editor/flow_state_manager.js` | 画板、成套、版本与工程管理 |
| `gym_floor_full_audit_upgrade_plan.md` | `docs/history/gym_floor_full_audit_upgrade_plan.md` | 历史记录（保留原版本语境） |
| `handoff_review.css` | `styles/motion/handoff_review.css` | 样式，内容保持原样 |
| `handoff_review.js` | `src/motion/handoff_review.js` | 动画数据、编译、骨架、衔接与播放 |
| `hero_engine.js` | `src/ui/hero_engine.js` | 页面和窗口界面 |
| `indirect_editor.css` | `styles/editor/indirect_editor.css` | 样式，内容保持原样 |
| `indirect_editor.js` | `src/editor/indirect_editor.js` | 画板、成套、版本与工程管理 |
| `jury_system.js` | `archive/legacy-code/jury_system.js` | 未加载的旧实现，仅历史保留 |
| `media_upload.js` | `src/services/media_upload.js` | 上传、云端和分享 |
| `motion_handoffs.js` | `src/motion/motion_handoffs.js` | 动画数据、编译、骨架、衔接与播放 |
| `motion_observation_guides.js` | `src/motion/motion_observation_guides.js` | 动画数据、编译、骨架、衔接与播放 |
| `motion_plan.js` | `src/motion/motion_plan.js` | 动画数据、编译、骨架、衔接与播放 |
| `motion_renderer.js` | `src/motion/motion_renderer.js` | 动画数据、编译、骨架、衔接与播放 |
| `motion_rig.js` | `src/motion/motion_rig.js` | 动画数据、编译、骨架、衔接与播放 |
| `motion_workbench.css` | `styles/motion/motion_workbench.css` | 样式，内容保持原样 |
| `motion_workbench.js` | `src/motion/motion_workbench.js` | 动画数据、编译、骨架、衔接与播放 |
| `music_flow_controller.js` | `src/music/music_flow_controller.js` | 音乐存储、选择与面板 |
| `music_library.js` | `src/music/music_library.js` | 音乐存储、选择与面板 |
| `music_manager.js` | `src/music/music_manager.js` | 音乐存储、选择与面板 |
| `music_uploads.js` | `src/music/music_uploads.js` | 音乐存储、选择与面板 |
| `performance_replay.js` | `src/motion/performance_replay.js` | 动画数据、编译、骨架、衔接与播放 |
| `performance_stage.css` | `styles/motion/performance_stage.css` | 样式，内容保持原样 |
| `performance_stage.js` | `src/motion/performance_stage.js` | 动画数据、编译、骨架、衔接与播放 |
| `pose_studio.css` | `styles/motion/pose_studio.css` | 样式，内容保持原样 |
| `pose_studio.js` | `src/motion/pose_studio.js` | 动画数据、编译、骨架、衔接与播放 |
| `project_archive.js` | `src/editor/project_archive.js` | 画板、成套、版本与工程管理 |
| `project_session.js` | `src/editor/project_session.js` | 画板、成套、版本与工程管理 |
| `reference_asset_catalog.js` | `src/motion/reference_asset_catalog.js` | 动画数据、编译、骨架、衔接与播放 |
| `reference_motion_assets.js` | `src/motion/reference_motion_assets.js` | 动画数据、编译、骨架、衔接与播放 |
| `reference_routines.css` | `styles/ui/reference_routines.css` | 样式，内容保持原样 |
| `reference_routines.js` | `src/ui/reference_routines.js` | 页面和窗口界面 |
| `reference_routines_data.js` | `src/data/reference_routines_data.js` | 参考成套运行数据 |
| `reference_video.js` | `src/motion/reference_video.js` | 动画数据、编译、骨架、衔接与播放 |
| `route_bound_motion.js` | `src/motion/route_bound_motion.js` | 动画数据、编译、骨架、衔接与播放 |
| `route_preparation_assets.js` | `src/motion/route_preparation_assets.js` | 动画数据、编译、骨架、衔接与播放 |
| `routine_actions.js` | `src/editor/routine_actions.js` | 画板、成套、版本与工程管理 |
| `routine_connectors.js` | `src/editor/routine_connectors.js` | 画板、成套、版本与工程管理 |
| `routine_controller.js` | `src/editor/routine_controller.js` | 画板、成套、版本与工程管理 |
| `routine_document.js` | `src/editor/routine_document.js` | 画板、成套、版本与工程管理 |
| `routine_versions.js` | `src/editor/routine_versions.js` | 画板、成套、版本与工程管理 |
| `routine_view.css` | `styles/editor/routine_view.css` | 样式，内容保持原样 |
| `routine_view.js` | `src/editor/routine_view.js` | 画板、成套、版本与工程管理 |
| `rules_engine.js` | `src/scoring/rules_engine.js` | 评分引擎、规则与模拟数据 |
| `scoring_session.js` | `src/scoring/scoring_session.js` | 评分引擎、规则与模拟数据 |
| `share_engine.js` | `src/services/share_engine.js` | 上传、云端和分享 |
| `source_route_motion.js` | `src/motion/source_route_motion.js` | 动画数据、编译、骨架、衔接与播放 |
| `source_route_review.js` | `tools/source-review/source_route_review.js` | 独立维护工具 |
| `studio_ui.css` | `styles/ui/studio_ui.css` | 样式，内容保持原样 |
| `studio_ui.js` | `src/ui/studio_ui.js` | 页面和窗口界面 |
| `supabase.js` | `src/services/supabase.js` | 上传、云端和分享 |
| `technical_poses.js` | `src/motion/technical_poses.js` | 动画数据、编译、骨架、衔接与播放 |
| `technical_study_binding.js` | `src/motion/technical_study_binding.js` | 动画数据、编译、骨架、衔接与播放 |
| `travel_motion.js` | `src/motion/travel_motion.js` | 动画数据、编译、骨架、衔接与播放 |
| `version_timeline.css` | `styles/editor/version_timeline.css` | 样式，内容保持原样 |
| `version_timeline.js` | `src/editor/version_timeline.js` | 画板、成套、版本与工程管理 |
| `visual_effects.js` | `src/motion/visual_effects.js` | 动画数据、编译、骨架、衔接与播放 |

## 特别保留

- config.js、data.js保留根目录；管理页和server.py入口不动。
- src/editor/routine_controller.js负责兼容桥接，旧方法包装链仍在；本批未合并其状态事务。
- examples中的工程、动作JSON和媒体路径保留；项目文件可以继续导入。
- docs/history中的说明记录历史状态，出现旧根路径是正常的。

## D43评分事件增补

- `src/scoring/scoring_incidents.js`：动作/表演事件身份、落地事实、独立出界及兼容投影。
- `src/scoring/manual_e_policy_v3.js`：事件去重与明确次数、生效账本；旧E1/E2模块保留。
- `docs/current/SCORING_INCIDENTS_D43.md`：数据、来源与未完成边界。
- `examples/scoring/d43-qin-user-list.gymproject`：独立的用户动作清单D5条件回归，非完整秦心怡复刻替换。

## D44执裁台增补

- `src/scoring/scoring_incidents_v2.js`：转体平衡事件、完成/改认上下文与旧v1分派。
- `src/scoring/manual_e_policy_v4.js`：有来源的转体跌倒和明确互斥，旧E1/E2/E3保持。
- `src/scoring/jury_panel.js`及`styles/scoring/jury_panel.css`：新原生按钮界面，复用控制器的applyRule，不另存一份判罚。
- `docs/current/JURY_PANEL_D44.md`：操作、数据、来源与验收边界。
