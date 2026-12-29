// 每个站点独立成页，照片按陈列顺序填写。
const eventStations = [
  {
    "name": "北京林业大学站",
    "type": "高校",
    "opening": true,
    "photos": [
      {
        "src": "assets/events/campus/bjfu-5667.jpg",
        "alt": "展厅内沿展板依次摆放的科普手提箱",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/campus/bjfu-104726.jpg",
        "mobile": "assets/events/campus/bjfu-104726-mobile.webp",
        "alt": "观众驻足观看武夷山国家公园展板",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/bjfu-160224.jpg",
        "mobile": "assets/events/campus/bjfu-160224-mobile.webp",
        "alt": "观众在午后阳光下参观国家公园手提箱展览",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "中国人民大学站",
    "type": "高校",
    "photos": [
      {
        "src": "assets/events/campus/campus-03.jpg",
        "mobile": "assets/events/campus/campus-03-mobile.webp",
        "alt": "同学们驻足观看手提箱展品",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-01.jpg",
        "mobile": "assets/events/campus/campus-01-mobile.webp",
        "alt": "树荫下的户外展台全景",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-04.jpg",
        "mobile": "assets/events/campus/campus-04-mobile.webp",
        "alt": "观众在展桌旁交流",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "北京大学站",
    "type": "高校",
    "photos": [
      {
        "src": "assets/events/campus/campus-16.jpg",
        "mobile": "assets/events/campus/campus-16-mobile.webp",
        "alt": "学生近距离观看展品",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/campus/campus-13.jpg",
        "mobile": "assets/events/campus/campus-13-mobile.webp",
        "alt": "展台上打开的手提箱",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/campus/campus-14.jpg",
        "mobile": "assets/events/campus/campus-14-mobile.webp",
        "alt": "教学楼内的活动现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "清华大学站",
    "type": "高校",
    "photos": [
      {
        "src": "assets/events/campus/campus-38.jpg",
        "mobile": "assets/events/campus/campus-38-mobile.webp",
        "alt": "观众围在展台前观看",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-37.jpg",
        "mobile": "assets/events/campus/campus-37-mobile.webp",
        "alt": "参观者与讲解人员交流",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-39.jpg",
        "mobile": "assets/events/campus/campus-39-mobile.webp",
        "alt": "展桌上的模型和图册",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "中国地质大学站",
    "type": "高校",
    "photos": [
      {
        "src": "assets/events/campus/campus-05.jpg",
        "mobile": "assets/events/campus/campus-05-mobile.webp",
        "alt": "铺有红色桌布的室内展台",
        "width": 1024,
        "height": 1365
      },
      {
        "src": "assets/events/campus/campus-07.jpg",
        "mobile": "assets/events/campus/campus-07-mobile.webp",
        "alt": "观众听取展品介绍",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-06.jpg",
        "mobile": "assets/events/campus/campus-06-mobile.webp",
        "alt": "打开的展箱与作品",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "北京农学院站",
    "type": "高校",
    "photos": [
      {
        "src": "assets/events/campus/campus-12.jpg",
        "mobile": "assets/events/campus/campus-12-mobile.webp",
        "alt": "同学们在展台前参观",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/campus/campus-09.jpg",
        "mobile": "assets/events/campus/campus-09-mobile.webp",
        "alt": "桌上的手提箱展品",
        "width": 1024,
        "height": 1365
      },
      {
        "src": "assets/events/campus/campus-10.jpg",
        "mobile": "assets/events/campus/campus-10-mobile.webp",
        "alt": "印有五园图案的宣传折页",
        "width": 1024,
        "height": 1365
      }
    ]
  },
  {
    "name": "北京建筑大学站",
    "type": "高校",
    "photos": [
      {
        "src": "assets/events/campus/bucea-cases.jpg",
        "mobile": "assets/events/campus/bucea-cases-mobile.webp",
        "alt": "打开的科普手提箱及箱内的展品和屏幕",
        "width": 1707,
        "height": 1280
      },
      {
        "src": "assets/events/campus/campus-27.jpg",
        "mobile": "assets/events/campus/campus-27-mobile.webp",
        "alt": "学生在户外展台交流",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-25.jpg",
        "mobile": "assets/events/campus/campus-25-mobile.webp",
        "alt": "活动现场的讲解互动",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "北京市第十二中学站",
    "type": "其他校园",
    "photos": [
      {
        "src": "assets/events/campus/campus-20.jpg",
        "mobile": "assets/events/campus/campus-20-mobile.webp",
        "alt": "学生在展台体验展品",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/campus/campus-17.jpg",
        "mobile": "assets/events/campus/campus-17-mobile.webp",
        "alt": "科普活动现场讲解",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-23.jpg",
        "mobile": "assets/events/campus/campus-23-mobile.webp",
        "alt": "蓝色帐篷下的活动现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "北京教育学院附属丰台学校站",
    "type": "其他校园",
    "photos": [
      {
        "src": "assets/events/campus/campus-32.jpg",
        "mobile": "assets/events/campus/campus-32-mobile.webp",
        "alt": "学生与老师一起观察展品",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-33.jpg",
        "mobile": "assets/events/campus/campus-33-mobile.webp",
        "alt": "室内展台上的手提箱",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/campus/campus-34.jpg",
        "mobile": "assets/events/campus/campus-34-mobile.webp",
        "alt": "观众听取讲解",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "东王庄社区站",
    "type": "社区",
    "province": "北京",
    "city": "北京",
    "photos": [
      {
        "src": "assets/events/community/community-04.jpg",
        "mobile": "assets/events/community/community-04-mobile.webp",
        "alt": "东王庄社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-02.jpg",
        "mobile": "assets/events/community/community-02-mobile.webp",
        "alt": "东王庄社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-07.jpg",
        "mobile": "assets/events/community/community-07-mobile.webp",
        "alt": "东王庄社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "桃城区刘家台村东润风景社区站",
    "type": "社区",
    "province": "河北",
    "city": "衡水",
    "photos": [
      {
        "src": "assets/events/community/community-08.jpg",
        "mobile": "assets/events/community/community-08-mobile.webp",
        "alt": "桃城区刘家台村东润风景社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-09.jpg",
        "mobile": "assets/events/community/community-09-mobile.webp",
        "alt": "桃城区刘家台村东润风景社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "南园社区站",
    "type": "社区",
    "province": "广东",
    "city": "深圳",
    "photos": [
      {
        "src": "assets/events/community/community-12.jpg",
        "mobile": "assets/events/community/community-12-mobile.webp",
        "alt": "南园社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-11.jpg",
        "mobile": "assets/events/community/community-11-mobile.webp",
        "alt": "南园社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-10.jpg",
        "mobile": "assets/events/community/community-10-mobile.webp",
        "alt": "南园社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "沙埔头社区站",
    "type": "社区",
    "province": "广东",
    "city": "深圳",
    "photos": [
      {
        "src": "assets/events/community/community-16.jpg",
        "mobile": "assets/events/community/community-16-mobile.webp",
        "alt": "沙埔头社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-17.jpg",
        "mobile": "assets/events/community/community-17-mobile.webp",
        "alt": "沙埔头社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "滨河社区站",
    "type": "社区",
    "province": "广东",
    "city": "深圳",
    "photos": [
      {
        "src": "assets/events/community/community-19.jpg",
        "mobile": "assets/events/community/community-19-mobile.webp",
        "alt": "滨河社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-18.jpg",
        "mobile": "assets/events/community/community-18-mobile.webp",
        "alt": "滨河社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-21.jpg",
        "mobile": "assets/events/community/community-21-mobile.webp",
        "alt": "滨河社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "福华社区站",
    "type": "社区",
    "province": "广东",
    "city": "深圳",
    "photos": [
      {
        "src": "assets/events/community/community-22.jpg",
        "mobile": "assets/events/community/community-22-mobile.webp",
        "alt": "福华社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "福南社区站",
    "type": "社区",
    "province": "广东",
    "city": "深圳",
    "photos": [
      {
        "src": "assets/events/community/community-23.jpg",
        "mobile": "assets/events/community/community-23-mobile.webp",
        "alt": "福南社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "赤尾社区站",
    "type": "社区",
    "province": "广东",
    "city": "深圳",
    "photos": [
      {
        "src": "assets/events/community/community-25.jpg",
        "mobile": "assets/events/community/community-25-mobile.webp",
        "alt": "赤尾社区手提箱展览现场",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/community/community-24.jpg",
        "mobile": "assets/events/community/community-24-mobile.webp",
        "alt": "赤尾社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-26.jpg",
        "mobile": "assets/events/community/community-26-mobile.webp",
        "alt": "赤尾社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "中堂镇袁鹤路社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-27.jpg",
        "mobile": "assets/events/community/community-27-mobile.webp",
        "alt": "中堂镇袁鹤路社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-28.jpg",
        "mobile": "assets/events/community/community-28-mobile.webp",
        "alt": "中堂镇袁鹤路社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "加思栏花园站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-30.jpg",
        "mobile": "assets/events/community/community-30-mobile.webp",
        "alt": "加思栏花园手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-32.jpg",
        "mobile": "assets/events/community/community-32-mobile.webp",
        "alt": "加思栏花园手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-31.jpg",
        "mobile": "assets/events/community/community-31-mobile.webp",
        "alt": "加思栏花园手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "区华利前社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-33.jpg",
        "mobile": "assets/events/community/community-33-mobile.webp",
        "alt": "区华利前社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-34.jpg",
        "mobile": "assets/events/community/community-34-mobile.webp",
        "alt": "区华利前社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-35.jpg",
        "mobile": "assets/events/community/community-35-mobile.webp",
        "alt": "区华利前社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "南湾巷社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-36.jpg",
        "mobile": "assets/events/community/community-36-mobile.webp",
        "alt": "南湾巷社区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "夜呣巷社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-37.jpg",
        "mobile": "assets/events/community/community-37-mobile.webp",
        "alt": "夜呣巷社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "巴掌围社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-38.jpg",
        "mobile": "assets/events/community/community-38-mobile.webp",
        "alt": "巴掌围社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-39.jpg",
        "mobile": "assets/events/community/community-39-mobile.webp",
        "alt": "巴掌围社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "恋爱巷社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-40.jpg",
        "mobile": "assets/events/community/community-40-mobile.webp",
        "alt": "恋爱巷社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "殷皇子社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-41.jpg",
        "mobile": "assets/events/community/community-41-mobile.webp",
        "alt": "殷皇子社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-42.jpg",
        "mobile": "assets/events/community/community-42-mobile.webp",
        "alt": "殷皇子社区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "罗宪新街健辉大厦站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-43.jpg",
        "mobile": "assets/events/community/community-43-mobile.webp",
        "alt": "罗宪新街健辉大厦手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-44.jpg",
        "alt": "参观者俯身查看长椅上的手提箱展品",
        "width": 1022,
        "height": 1364
      }
    ]
  },
  {
    "name": "罗结地巷社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-46.jpg",
        "mobile": "assets/events/community/community-46-mobile.webp",
        "alt": "罗结地巷社区手提箱展览现场",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/community/community-45.jpg",
        "mobile": "assets/events/community/community-45-mobile.webp",
        "alt": "罗结地巷社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "群发花园站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-48.jpg",
        "mobile": "assets/events/community/community-48-mobile.webp",
        "alt": "群发花园手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-49.jpg",
        "mobile": "assets/events/community/community-49-mobile.webp",
        "alt": "群发花园手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "苏亚利斯博士大马路湖畔名门站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-50.jpg",
        "mobile": "assets/events/community/community-50-mobile.webp",
        "alt": "苏亚利斯博士大马路湖畔名门手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "葡京路葡京酒店附近桥公共空间站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-53.jpg",
        "mobile": "assets/events/community/community-53-mobile.webp",
        "alt": "葡京路葡京酒店附近桥公共空间手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-52.jpg",
        "mobile": "assets/events/community/community-52-mobile.webp",
        "alt": "葡京路葡京酒店附近桥公共空间手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-51.jpg",
        "mobile": "assets/events/community/community-51-mobile.webp",
        "alt": "葡京路葡京酒店附近桥公共空间手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "风顺堂社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-54.jpg",
        "mobile": "assets/events/community/community-54-mobile.webp",
        "alt": "风顺堂社区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "龙嵩正街社区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-57.jpg",
        "mobile": "assets/events/community/community-57-mobile.webp",
        "alt": "龙嵩正街社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-55.jpg",
        "mobile": "assets/events/community/community-55-mobile.webp",
        "alt": "龙嵩正街社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-56.jpg",
        "mobile": "assets/events/community/community-56-mobile.webp",
        "alt": "龙嵩正街社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "花王堂区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-76.jpg",
        "mobile": "assets/events/community/community-76-mobile.webp",
        "alt": "花王堂区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-58.jpg",
        "mobile": "assets/events/community/community-58-mobile.webp",
        "alt": "花王堂区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-74.jpg",
        "mobile": "assets/events/community/community-74-mobile.webp",
        "alt": "花王堂区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "望德堂区站",
    "type": "社区",
    "province": "澳门",
    "city": "澳门",
    "photos": [
      {
        "src": "assets/events/community/community-78.jpg",
        "mobile": "assets/events/community/community-78-mobile.webp",
        "alt": "望德堂区手提箱展览现场",
        "width": 1085,
        "height": 1440
      },
      {
        "src": "assets/events/community/community-77.jpg",
        "mobile": "assets/events/community/community-77-mobile.webp",
        "alt": "望德堂区手提箱展览现场",
        "width": 1440,
        "height": 1101
      },
      {
        "src": "assets/events/community/community-79.jpg",
        "mobile": "assets/events/community/community-79-mobile.webp",
        "alt": "望德堂区手提箱展览现场",
        "width": 1440,
        "height": 1095
      }
    ]
  },
  {
    "name": "云虹花园站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-80.jpg",
        "mobile": "assets/events/community/community-80-mobile.webp",
        "alt": "云虹花园手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "兴关南巷2号小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-81.jpg",
        "mobile": "assets/events/community/community-81-mobile.webp",
        "alt": "兴关南巷2号小区手提箱展览现场",
        "width": 1218,
        "height": 1292
      },
      {
        "src": "assets/events/community/community-82.jpg",
        "mobile": "assets/events/community/community-82-mobile.webp",
        "alt": "兴关南巷2号小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "兴关路13号小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-83.jpg",
        "mobile": "assets/events/community/community-83-mobile.webp",
        "alt": "兴关路13号小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "兴关路社区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-84.jpg",
        "mobile": "assets/events/community/community-84-mobile.webp",
        "alt": "兴关路社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "加州阳光新城站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-85.jpg",
        "mobile": "assets/events/community/community-85-mobile.webp",
        "alt": "加州阳光新城手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "嘉润路12号院站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-86.jpg",
        "mobile": "assets/events/community/community-86-mobile.webp",
        "alt": "嘉润路12号院手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "市南路102号小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-87.jpg",
        "mobile": "assets/events/community/community-87-mobile.webp",
        "alt": "市南路102号小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "成黔小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-88.jpg",
        "mobile": "assets/events/community/community-88-mobile.webp",
        "alt": "成黔小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "环南巷20号小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-89.jpg",
        "mobile": "assets/events/community/community-89-mobile.webp",
        "alt": "环南巷20号小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      },
      {
        "src": "assets/events/community/community-90.jpg",
        "mobile": "assets/events/community/community-90-mobile.webp",
        "alt": "环南巷20号小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "瑞金南路348号院站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-91.jpg",
        "mobile": "assets/events/community/community-91-mobile.webp",
        "alt": "瑞金南路348号院手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "神奇路社区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-92.jpg",
        "mobile": "assets/events/community/community-92-mobile.webp",
        "alt": "神奇路社区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "翠微小学社区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-93.jpg",
        "mobile": "assets/events/community/community-93-mobile.webp",
        "alt": "翠微小学社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "解放路370号仁和园站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-94.jpg",
        "mobile": "assets/events/community/community-94-mobile.webp",
        "alt": "解放路370号仁和园手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "贵铁新村社区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-95.jpg",
        "mobile": "assets/events/community/community-95-mobile.webp",
        "alt": "贵铁新村社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "贵铁新苑社区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-96.jpg",
        "mobile": "assets/events/community/community-96-mobile.webp",
        "alt": "贵铁新苑社区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "青云巷6号院站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-97.jpg",
        "mobile": "assets/events/community/community-97-mobile.webp",
        "alt": "青云巷6号院手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "青云路105号小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-98.jpg",
        "mobile": "assets/events/community/community-98-mobile.webp",
        "alt": "青云路105号小区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "青云路113号小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-99.jpg",
        "mobile": "assets/events/community/community-99-mobile.webp",
        "alt": "青云路113号小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "青云路123号小区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-100.jpg",
        "mobile": "assets/events/community/community-100-mobile.webp",
        "alt": "青云路123号小区手提箱展览现场",
        "width": 1080,
        "height": 1440
      }
    ]
  },
  {
    "name": "青云路134号社区站",
    "type": "社区",
    "province": "贵州",
    "city": "贵阳",
    "photos": [
      {
        "src": "assets/events/community/community-101.jpg",
        "mobile": "assets/events/community/community-101-mobile.webp",
        "alt": "青云路134号社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  },
  {
    "name": "狮子山社区站",
    "type": "社区",
    "province": "湖南",
    "city": "长沙",
    "photos": [
      {
        "src": "assets/events/community/community-103.jpg",
        "mobile": "assets/events/community/community-103-mobile.webp",
        "alt": "狮子山社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-102.jpg",
        "mobile": "assets/events/community/community-102-mobile.webp",
        "alt": "狮子山社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      },
      {
        "src": "assets/events/community/community-105.jpg",
        "mobile": "assets/events/community/community-105-mobile.webp",
        "alt": "狮子山社区手提箱展览现场",
        "width": 1440,
        "height": 1080
      }
    ]
  }
];
