# 尸潮突围 · 霜翎与磐石

可从[视频目录](../README.md)下载成片。复拍输出和封面位于上一级目录。剪辑采用 60 fps 时间线。shoot.js 从相邻的 dead-rush 项目加载模型和游戏逻辑，使用试射场模式编排战斗与运镜。edit.js 负责标题、转场与粒子。[score.py](score.py) 合成配乐与音效，[母带写入脚本](../master.py) 比对解码后的全部采样再更新[无损混音母带](soundtrack.flac)。使用现有 FLAC 时可以跳过生成配乐的步骤。游戏后续改动可能影响复拍画面。

复拍时在此目录运行以下命令。环境使用 Windows、Python 3.14、NumPy、Playwright、Chromium 1248 和游戏项目已有的 Node 依赖。使用其他 Chromium 版本时需调整 render.py 的浏览器路径。重渲染会覆盖上一级目录中的同名成片，临时帧与依赖约需 2 GB。

    python -m pip install --target libs --no-deps imageio-ffmpeg==0.8.2 scipy==1.18.1
    python render.py shoot
    python render.py edit
    python score.py
    .\encode.ps1
    .\check.ps1
    .\share.ps1
