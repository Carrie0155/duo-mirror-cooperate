# 双人合光

左右独立镜阵的双人合作程序。两位选手通过旋转镜子和合成站方向，共同合成中心终点灯的七种目标颜色。

包含 6×6 至 15×15 的盘面、十二灯总开关、单色答案演示、七色连续演示，以及镜子同时转动和光线逐步展开的动画。

## 发布到 GitHub Pages

本目录已经包含完整网页，直接上传文件，无需编译或安装依赖。

1. 在 GitHub 建立公开仓库，例如 `duo-mirror-cooperate`。
2. 将本目录内的文件上传到仓库根目录，确保 `index.html` 在根目录。
3. 打开仓库 **Settings → Pages**，将发布来源设为 **Deploy from a branch**，选择 `main` 分支和 `/(root)`，保存。
4. 等待发布完成，在同一页面点击 **Visit site**，即可取得实际可用的网站链接。

具体操作可参考 [GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)。

## 文件

- `index.html`：网页入口。
- `style.css`：界面样式。
- `engine.js`：左右盘面、七色答案、反射和合成判定。
- `app.js`：操作和动画。
- `.nojekyll`：按静态网页发布。

网页使用相对文件地址，可以发布到 GitHub Pages 的仓库子目录。全部游戏操作在浏览器内完成。
