#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
==========================================
迁移 data.js - 从单个 video 改为 videos 数组
==========================================
"""

import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_JS = os.path.join(BASE_DIR, 'data.js')

# 读取文件
with open(DATA_JS, 'r', encoding='utf-8') as f:
    content = f.read()

# 备份原文件
backup = DATA_JS + '.backup_before_video_arr'
with open(backup, 'w', encoding='utf-8') as f:
    f.write(content)
print(f"✅ 已备份到 {backup}")

# 替换逻辑：查找 video: { ... }, 并改为 videos: [ { ..., uploadedBy: "admin" } ],
# 我们用一个简单的替换策略
# 先匹配 video: { ... } 的模式
def replace_video_field(match):
    before = match.group(1)
    video_obj = match.group(2)
    after = match.group(3)
    
    # 在 video 对象中添加 uploadedBy: "admin"
    # 在最后一个 } 之前添加
    if video_obj.strip():
        # 检查是否已存在 uploadedBy
        if 'uploadedBy' not in video_obj:
            # 在最后一个 } 之前添加 , uploadedBy: "admin"
            if video_obj.rstrip().endswith('}'):
                video_obj = video_obj.rstrip()[:-1] + ',\n            uploadedBy: "admin"\n        }'
    
    return f'{before}videos: [\n        {video_obj}\n    ]{after}'

# 简单的正则匹配会有问题，所以我们用一个更安全的方法：
# 逐个处理每个技能对象

# 我们直接读取 content，然后用手动替换：
# 把所有的 video: { 替换为 videos: [{
# 然后在对应的 } 后面添加 , uploadedBy: "admin" }]
# 这有点复杂，换个简单思路：创建一个全新的 data.js 不太可能，
# 我们先看一下 data.js 的具体结构，然后写个简单的替换脚本。

# 简化方案：先用正则找，找到一个替换一个
count = 0

# 这个正则会匹配 "video: {" 到下一个 "}," 或 "}\n" 之间的内容
# 这可能不完美，但对于我们的 data.js 结构应该够用
pattern = r'(\s+)video:\s*(\{[^}]*\})\s*,?(\n)'

def replace_video(match):
    global count
    indent = match.group(1)
    video_content = match.group(2)
    newline = match.group(3)
    
    # 添加 uploadedBy
    if 'uploadedBy' not in video_content:
        # 在结束 } 之前插入
        video_content = video_content.rstrip()
        if video_content.endswith('}'):
            video_content = video_content[:-1] + f',\n{indent}    uploadedBy: "admin"\n{indent}}}'
    
    count += 1
    return f'{indent}videos: [\n{indent}    {video_content}\n{indent}],{newline}'

new_content = re.sub(pattern, replace_video, content)

# 保存
with open(DATA_JS, 'w', encoding='utf-8') as f:
    f.write(new_content)

print(f"✅ 完成！已迁移 {count} 个视频到 videos 数组")
print(f"✅ 请检查 data.js，如有问题可从备份恢复")
