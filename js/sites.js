/* ========== 常用网站导航数据（点击即跳转） ========== */
const SITE_GROUPS = [
  { key:'short', name:'短视频 / 视频', icon:'fa-solid fa-play', color:'#e85d75', sites:[
    ['抖音','https://www.douyin.com','#161823','抖'],['快手','https://www.kuaishou.com','#ff4906','快'],
    ['哔哩哔哩','https://www.bilibili.com','#fb7299','B'],['小红书','https://www.xiaohongshu.com','#ff2442','书'],
    ['腾讯视频','https://v.qq.com','#ff6600','腾'],['爱奇艺','https://www.iqiyi.com','#00be06','爱'],
    ['优酷','https://www.youku.com','#1a8cff','优'],['西瓜视频','https://www.ixigua.com','#f04142','西'],
    ['YouTube','https://www.youtube.com','#ff0000','▶'],['微信视频号','https://channels.weixin.qq.com','#07c160','视']
  ]},
  { key:'social', name:'社交 / 社区', icon:'fa-solid fa-comments', color:'#4a9ead', sites:[
    ['微信网页版','https://wx.qq.com','#07c160','微'],['QQ 邮箱','https://mail.qq.com','#12b7f5','Q'],
    ['微博','https://weibo.com','#e6162d','博'],['知乎','https://www.zhihu.com','#0084ff','知'],
    ['豆瓣','https://www.douban.com','#2e963d','豆'],['百度贴吧','https://tieba.baidu.com','#3385ff','贴'],
    ['V2EX','https://v2ex.com','#001d25','V'],['掘金','https://juejin.cn','#1e80ff','掘'],
    ['Reddit','https://www.reddit.com','#ff4500','R'],['X / Twitter','https://x.com','#111','X'],
    ['LinkedIn','https://www.linkedin.com','#0a66c2','in'],['即刻','https://web.okjike.com','#ffe411','即']
  ]},
  { key:'dev', name:'开发 / 代码', icon:'fa-solid fa-code', color:'#6c5ce7', sites:[
    ['GitHub','https://github.com','#24292f','GH'],['Gitee','https://gitee.com','#c71d23','G'],
    ['GitLab','https://gitlab.com','#fc6d26','GL'],['Stack Overflow','https://stackoverflow.com','#f48024','SO'],
    ['MDN','https://developer.mozilla.org','#000','M'],['npm','https://www.npmjs.com','#cb3837','n'],
    ['LeetCode','https://leetcode.cn','#ffa116','L'],['CodePen','https://codepen.io','#111','CP'],
    ['CSDN','https://www.csdn.net','#fc5531','C'],['博客园','https://www.cnblogs.com','#3399ff','园'],
    ['Docker Hub','https://hub.docker.com','#2496ed','D'],['Hugging Face','https://huggingface.co','#ff9d00','🤗']
  ]},
  { key:'ai', name:'AI / 大模型', icon:'fa-solid fa-robot', color:'#00b894', sites:[
    ['DeepSeek','https://chat.deepseek.com','#4d6bfe','DS'],['豆包','https://www.doubao.com','#1c64f2','豆'],
    ['通义千问','https://www.qianwen.com','#615ced','通'],['Kimi','https://www.kimi.com','#1a1a1a','K'],
    ['元宝','https://yuanbao.tencent.com','#07c160','元'],['文心一言','https://yiyan.baidu.com','#4e6ef2','文'],
    ['ChatGPT','https://chat.openai.com','#10a37f','C'],['Claude','https://claude.ai','#d97757','Cl'],
    ['Gemini','https://gemini.google.com','#4285f4','G'],['Perplexity','https://www.perplexity.ai','#20808d','P'],
    ['OpenRouter','https://openrouter.ai','#5a67d8','OR'],['硅基流动','https://cloud.siliconflow.cn','#4f46e5','硅']
  ]},
  { key:'tool', name:'效率 / 工具', icon:'fa-solid fa-wrench', color:'#f2a154', sites:[
    ['百度','https://www.baidu.com','#2932e1','百'],['Bing','https://www.bing.com','#008373','b'],
    ['Google','https://www.google.com','#4285f4','G'],['搜狗','https://www.sogou.com','#fb6c28','搜'],
    ['腾讯文档','https://docs.qq.com','#07c160','文'],['语雀','https://www.yuque.com','#00a1ff','雀'],
    ['Notion','https://www.notion.so','#111','N'],['Figma','https://www.figma.com','#f24e1e','F'],
    ['百度翻译','https://fanyi.baidu.com','#2932e1','译'],['Canva','https://www.canva.cn','#00c4cc','C'],
    ['石墨文档','https://shimo.im','#1d9c74','石'],['ProcessOn','https://www.processon.com','#00b388','P']
  ]},
  { key:'life', name:'生活 / 出行', icon:'fa-solid fa-house', color:'#81b29a', sites:[
    ['淘宝','https://www.taobao.com','#ff5000','淘'],['京东','https://www.jd.com','#e1251b','京'],
    ['拼多多','https://www.pinduoduo.com','#e22e1f','拼'],['美团','https://www.meituan.com','#ffd100','美'],
    ['12306','https://www.12306.cn','#1b73e8','铁'],['高德地图','https://www.amap.com','#00a6ff','高'],
    ['携程','https://www.ctrip.com','#2577e3','携'],['支付宝','https://www.alipay.com','#1677ff','支'],
    ['网易云音乐','https://music.163.com','#c20c0c','♫'],['QQ 音乐','https://y.qq.com','#31c27c','Q'],
    ['中国天气','https://www.weather.com.cn','#1e88e5','晴'],['国家统计局','https://www.stats.gov.cn','#b71c1c','统']
  ]}
];
const ALL_SITES = SITE_GROUPS.flatMap(g => g.sites.map(s => ({ name:s[0], url:s[1], color:s[2], ico:s[3], group:g.name, gkey:g.key, gcolor:g.color, gicon:g.icon })));
const PIN_SITES = ['GitHub','抖音','快手','哔哩哔哩','知乎','DeepSeek','百度','腾讯文档'];
