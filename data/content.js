// 在这里替换个人资料和作品。图片路径从项目根目录起算，例如 assets/photos/my-photo.jpg。
// 示例项目仅用于预览。项目可增删，pages 按阅读顺序排列，每两页组成一组跨页。
export const content = {
  site: {
    brand: '早餐桌', title: '早餐桌 · 个人作品集',
    // 留空 image 即显示 text，或改用自己的透明标题图片。
    tableTitle: { image: 'assets/scene/hd/title.webp', text: 'Portfolio' }
  },
  profile: {
    name: '你的名字', role: '创作与设计', email: 'hello@example.com',
    avatar: '', // 可选头像，例如 assets/photos/avatar.jpg
    intro: '欢迎来我的早餐桌。这里收着一些做过的项目、沿途的照片，还有写在本子里的小事。',
    sections: [
      { label: 'EDUCATION', title: '学习经历', lines: ['在这里填写学校、专业与学习时间。'] },
      { label: 'EXPERIENCE', title: '创作经历', lines: ['在这里介绍你参与的项目，以及你在其中做了什么。'] }
    ]
  },
  contact: {
    title: '保持联系', note: '欢迎交换灵感，也欢迎聊聊新的合作。',
    // 填写真实主页后会显示可点击链接。留空时只显示待填写提示。
    links: [{ label: '个人主页', url: '' }, { label: '社交账号', url: '' }]
  },
  books: {
    plain: { label: '整合营销', projects: [
      { title: '街角的早餐店', subtitle: '品牌策划 · 示例作品', pages: [
        { title: '从一张菜单开始', text: '为街角的小店设计一份早晨菜单。用这页介绍项目背景、目标与自己的角色。' },
        { title: '视觉提案', photo: 0, text: '把早餐里的暖色，带进菜单和包装。' },
        { title: '制作过程', text: '从纸张、颜色到排版，在这里展示两三项关键选择。' },
        { title: '项目回顾', photo: 1, text: '换上你的成品照片，记录最后的收获。' }
      ] }
    ] },
    cat: { label: 'Vibe Coding', projects: [
      { title: '给灵感一个小抽屉', subtitle: '交互实验 · 示例作品', pages: [
        { title: '灵感从哪里来', text: '为零散的日常观察做一个可以随手打开的小工具。这里可以写下你的创作起点。' },
        { title: '界面一角', photo: 4, text: '在这里放入真实的界面或原型截图。' },
        { title: '交互细节', text: '用一段短文字讲讲自己如何从草图做到了可运行的作品。' },
        { title: '下一次迭代', photo: 5, text: '记录测试反馈，以及下一次想试的细节。' }
      ] }
    ] }
  },
  // 各贝果的数据独立管理。摄影使用螺旋画廊，其余使用图文或视频条目。
  collections: [
    { id: 'writing', title: '文案', en: 'WRITING', bagel: 'plain', entries: [
      { title: '把清晨留给自己', text: '烤面包的几分钟，刚好够推开窗。这是一则示例短文，可以换成你的文案或随笔。' }] },
    { id: 'photos', title: '摄影', en: 'PHOTOGRAPHY', bagel: 'grain' },
    { id: 'posters', title: '海报', en: 'POSTERS', bagel: 'matcha', entries: [
      { title: '清晨放映室', text: '系列海报 · 图像占位', photo: 2 }] },
    { id: 'film', title: '视频', en: 'MOTION', bagel: 'sesame', entries: [
      { title: '早餐之前', text: '短片预留位。在数据中填入自己的 MP4 路径即可播放。', video: '', photo: 3 }] }
  ]
};

