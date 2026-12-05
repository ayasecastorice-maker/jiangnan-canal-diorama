# 汀桥早市 · 江南水巷

一座可以转着看的江南早市。约 44 × 24 米的水巷两旁排着九栋民居和店铺。沿河穿过听水桥，可以看到船头的斗笠、茶铺柜台上的铜壶，以及刚出笼的烧麦。

<table>
  <tr>
    <td width="73%"><a href="https://ayasecastorice-maker.github.io/jiangnan-canal-diorama/"><img src="assets/panorama.jpg" alt="汀桥早市全景，两岸民居、石拱桥与乌篷船，以及船篷、茶器和早摊近景"></a></td>
    <td valign="middle"><strong><a href="https://ayasecastorice-maker.github.io/jiangnan-canal-diorama/">打开 3D 在线预览 ↗</a></strong><br><br>也可以从细部进入<br><a href="https://ayasecastorice-maker.github.io/jiangnan-canal-diorama/#boat-detail">乌篷船的竹篾</a><br><a href="https://ayasecastorice-maker.github.io/jiangnan-canal-diorama/#bridge-detail">听水桥的石刻</a><br><a href="https://ayasecastorice-maker.github.io/jiangnan-canal-diorama/#tea-detail">临水茶铺的茶具</a><br><a href="https://ayasecastorice-maker.github.io/jiangnan-canal-diorama/#market-detail">早摊的蒸笼</a></td>
  </tr>
</table>

## 精雕前后

左右两列使用相同机位和裁切。沿着船篷边缘能看清竹篾如何交错收口。桥额上的笔画凹入石面，券顶有莲花浅浮雕。早摊的蒸笼露出竹皮接缝，每只包子有收拢的褶，烧麦口能看见米粒。

![同机位对照，左列为上一版，右列为精雕版，依次展示船篷、桥额和蒸笼](assets/detail-comparison.jpg)

## 观看与操作

- **在电脑上**拖动环绕，滚轮缩放，右键拖动或按住 Shift 拖动可平移。双击物件会靠近并对焦，按 Home 回到全景。
- **在触屏上**单指环绕，双指捏合缩放，双指同向移动可平移。
- 点击底部的石拱桥、乌篷船、临水茶铺或早摊，再点「看细部」即可进入对应特写。水波与自动环绕均可单独开关。

## 技术路线

| 环节 | 实现 |
| --- | --- |
| 场景建模 | 在 Three.js r160 中用 JavaScript 直接生成网格。建筑、石作、船与植被、早摊分别建模，在同一套米制坐标中装配。 |
| 近景造型 | 船篷以纵横篾条交替起伏形成编织面。桥额把笔画轮廓转换成距离场，再以距离驱动石面顶点下陷。包子沿截面逐圈收褶，烧麦另外生成开口面皮和糯米馅。 |
| 材质与晨光 | 用 Canvas 生成木纹、竹纹和布纹贴图。半浮点环境纹理经 PMREM 预过滤后参与材质照明。低角度暖色方向光投下软阴影，结果经 ACES 色调映射输出。 |
| 水面与倒影 | GLSL 将多组波形叠加到河面网格上，由局部坡度计算法线，并扰动镜面相机的反射纹理。船头另有向外扩散的涟漪，掠水观察时倒影更明显。 |
| 实时渲染 | 重复构件与树叶通过实例化绘制，船与石作按材质合并网格。静止机位复用镜面反射纹理。支持相应 WebGL 2 扩展的设备在近景使用深度纹理模拟景深。 |

按场景中实际摆放的实例展开统计，主体模型有 **3,707,134 个三角面**，河面网格另有 **35,840 个**，合计 **3,742,974 个**。上一版按相同口径为 2,934,346 个。

## GitHub Pages 部署

GitHub Pages 直接发布 `main` 分支的仓库根目录。入口 `index.html` 以相对路径加载场景脚本和随附的 Three.js，`.nojekyll` 让 Pages 原样提供静态文件。推送到 `main` 后会触发重新部署。

## 本地运行

[下载项目 ZIP](https://github.com/ayasecastorice-maker/jiangnan-canal-diorama/archive/refs/heads/main.zip) 并解压后，可以直接用支持 WebGL 的浏览器打开 [离线单文件版](offline/tingqiao-morning.html)。要修改分文件源码，可在仓库根目录运行以下命令，再用浏览器访问 `http://localhost:8000/`。

```sh
python -m http.server 8000
```

网页入口是 `index.html`。`stonework.js`、`houses.js`、`riverlife.js` 和 `market.js` 分别负责石桥与驳岸、建筑、船与岸边植被、早摊与街面，`steamers.js` 单独构建笼屉和点心。`water.js` 处理河面与环境光，`viewer.js` 管理相机和交互。Three.js 库随仓库提供。[Three.js 许可证](vendor/THREE-LICENSE.txt)
