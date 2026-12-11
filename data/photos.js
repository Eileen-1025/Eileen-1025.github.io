// AI 生成的摄影占位样张。将自己的原图放进 assets/photos，再改文件名、标题和焦点。
// focus 使用 CSS object-position，例如 '50% 30%'。大图保留原比例。
export const photos = [
  ['seagrass.webp', '海岸芒草'], ['blue-window.webp', '蓝窗'],
  ['grapefruit.webp', '午后的柚子'], ['coffee.webp', '晨间咖啡'],
  ['ridge.webp', '山脊上的树'], ['leaf-shadow.webp', '石墙叶影'],
  ['curtain.webp', '风起时'], ['coast-road.webp', '沿海公路'], ['daisy.webp', '一枝雏菊']
].map(([file, title]) => ({ src: 'assets/photos/' + file, title, focus: '50% 50%' }));

