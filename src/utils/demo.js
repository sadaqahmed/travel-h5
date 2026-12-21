// Offline demo engine. Everything here runs in the browser, so the app stays usable
// when the Spring Boot API is unreachable (the public demo never runs the backend).

const spot = (name, duration, ticket, transportation, description) => ({
  spot: name,
  duration,
  ticket,
  transportation,
  description
});

const CITY_DATA = {
  Beijing: {
    tagline: 'Imperial palaces, hutongs and slow afternoons.',
    tier: 1,
    notes: [
      'Buy a Yikatong transit card at any metro station; buses and metro share one balance.',
      'Most museums need a free timed booking with your passport one day ahead.'
    ],
    morning: [
      spot('Forbidden City', '3 h', '¥60', 'Metro Line 1 to Tiananmen East', 'Enter at opening — the central halls are calmest before 10 am.'),
      spot('Temple of Heaven', '2 h', '¥34', 'Metro Line 5 to Tiantan Dongmen', 'Locals do tai chi in the long corridor at sunrise.'),
      spot('Lama Temple & Wudaoying Hutong', '2.5 h', '¥25', 'Metro Line 2 to Yonghegong', 'Incense-filled Tibetan halls, then a quiet hutong walk.'),
      spot('Summer Palace', '3 h', '¥30', 'Metro Line 4 to Beigongmen', 'The Kunming Lake boardwalk is made for a slow morning.')
    ],
    afternoon: [
      spot('Great Wall at Mutianyu', '5 h', '¥45 (cable car ¥120 extra)', 'Direct bus from Dongzhimen, 1.5 h', 'Go after lunch to dodge the morning tour buses.'),
      spot('798 Art District', '2.5 h', 'Free', 'Metro Line 14 to Jiangtai, then 15 min walk', 'Galleries in converted factories; most shows are free.'),
      spot('National Museum of China', '2.5 h', 'Free, timed booking', 'Metro Line 1 to Tiananmen East', 'Book the free slot a day ahead and bring your passport.'),
      spot('Houhai Lake & Yandai Xiejie', '2 h', 'Free', 'Metro Line 8 to Shichahai', 'Rent a pedal boat or just watch the old men swim.')
    ],
    evening: [
      spot('Peking duck at Qianmen', '1.5 h', '¥150 per person', 'Walk 10 min from Tiananmen', 'Book a table — the queue after 7 pm is long.'),
      spot('Jingshan Park sunset', '1 h', '¥2', 'Bus 5 to Jingshan Houjie', 'The hilltop pavilion looks straight down the Forbidden City axis.'),
      spot('Nanluoguxiang & a hutong music bar', '2.5 h', '¥80 per person', 'Metro Line 6 to Nanluoguxiang', 'Snack street first, then a small live-music room off the main lane.'),
      spot('Sanlitun rooftop bar', '2 h', '¥120 per person', 'Metro Line 10 to Tuanjiehu', 'Best skyline view of the east side after dark.')
    ]
  },
  Shanghai: {
    tagline: 'Waterfront skylines and lane-side coffee.',
    tier: 1,
    notes: [
      'The metro beats taxis at any hour; a one-day pass costs ¥18.',
      'Busy restaurants take your name rather than a reservation — put it down, then walk the block.'
    ],
    morning: [
      spot('The Bund riverside walk', '1.5 h', 'Free', 'Metro Line 2 or 10 to East Nanjing Road', 'Come before 9 am for an empty promenade and soft light.'),
      spot('Yu Garden & City God Temple', '2.5 h', '¥40', 'Metro Line 10 to Yuyuan Garden', 'Arrive at opening; the garden is packed by noon.'),
      spot('French Concession lanes', '2 h', 'Free', 'Metro Line 10 to Shanghai Library', 'Plane trees, 1930s villas and quiet cafés on Wukang Road.'),
      spot('Jing\'an Temple', '1.5 h', '¥50', 'Metro Line 2 or 7 to Jing\'an Temple', 'A gold-roofed temple wedged between skyscrapers.')
    ],
    afternoon: [
      spot('Shanghai Museum', '2.5 h', 'Free', 'Metro Line 1, 2 or 8 to People\'s Square', 'Book the free slot online; the bronze gallery is the highlight.'),
      spot('M50 art studios', '2 h', 'Free', 'Metro Line 1 to Shanghai Railway Station', 'An old textile mill turned gallery cluster along Suzhou Creek.'),
      spot('West Bund & Long Museum', '3 h', '¥60', 'Metro Line 7 to Longhua Middle Road', 'Hangar-scale galleries next to a riverside cycle path.'),
      spot('Tianzifang lanes', '2 h', 'Free', 'Metro Line 9 to Dapuqiao', 'Craft shops and courtyards, best on a weekday afternoon.')
    ],
    evening: [
      spot('Lujiazui skyline promenade', '2 h', 'Free', 'Metro Line 2 to Lujiazui', 'Walk the loop for the classic Bund panorama.'),
      spot('Shanghai Tower observation deck', '1.5 h', '¥180', 'Metro Line 2 to Lujiazui', 'Book the sunset slot; the queue moves quickly.'),
      spot('Shanghai-style canteen on Yunnan Road', '1.5 h', '¥80 per person', 'Metro Line 1, 2 or 8 to People\'s Square', 'Soup dumplings and red-braised pork, no frills.'),
      spot('Jazz bar in the French Concession', '2 h', '¥100 per person', 'Metro Line 10 to Shanghai Library', 'Small rooms with resident trios — tip the band.')
    ]
  },
  Guangzhou: {
    tagline: 'Cantonese flavours and river nights.',
    tier: 2,
    notes: [
      'Keep small notes for snack stalls; many take WeChat Pay only.',
      'Afternoon thunderstorms are common from May to September — carry a folded umbrella.'
    ],
    morning: [
      spot('Dim sum breakfast in Liwan', '1.5 h', '¥60 per person', 'Metro Line 1 to Changshou Road', 'Shrimp dumplings, rice rolls and egg tarts, ordered off a trolley.'),
      spot('Shamian Island', '2 h', 'Free', 'Metro Line 1 to Huangsha', 'Colonial arcades and banyan-shaded lanes by the river.'),
      spot('Yuexiu Park & Five Rams statue', '2 h', 'Free', 'Metro Line 2 to Yuexiu Park', 'The city\'s green lung, quiet before 10 am.'),
      spot('Canton Tower & Flower City Square', '1.5 h', 'Free (deck ¥150)', 'Metro Line 3 or 5 to Zhujiang New Town', 'A riverside walk with the tower overhead.')
    ],
    afternoon: [
      spot('Chen Clan Ancestral Hall', '1.5 h', '¥10', 'Metro Line 1 to Chen Clan Academy', 'Carved wood and ceramic roof ridges at their best in soft light.'),
      spot('Guangdong Museum', '2 h', 'Free, timed booking', 'Metro Line 5 to Zhujiang New Town', 'The ceramics floor alone is worth the visit.'),
      spot('Shangxiajiu shopping street', '2 h', 'Free', 'Metro Line 1 to Changshou Road', 'Old shophouses and a snack stall every few metres.'),
      spot('Baiyun Mountain', '3 h', '¥25 plus ¥25 cable car', 'Metro Line 2 to Baiyun Park, then bus 24', 'Ride the cable car up and walk back down through the green.')
    ],
    evening: [
      spot('Pearl River night cruise', '1.5 h', '¥90', 'Metro Line 2 to Guangzhou Tower', 'The skyline from the water beats the promenade.'),
      spot('Beijing Road pedestrian street', '2 h', 'Free', 'Metro Line 6 to Beijing Road', 'Neon, snacks and cheap shopping until late.'),
      spot('Huacheng Square light show', '1 h', 'Free', 'Metro Line 5 to Huacheng Square', 'Lights run most evenings around 8 pm.'),
      spot('Cantonese dinner in Tianhe', '1.5 h', '¥120 per person', 'Metro Line 3 to Shipaiqiao', 'Order steamed fish and roast goose.')
    ]
  },
  Shenzhen: {
    tagline: 'Design studios, parks and a young skyline.',
    tier: 1,
    notes: [
      'High-speed rail to Hong Kong West Kowloon takes 20 minutes from Futian.',
      'Almost every stop in this plan sits within a short walk of Line 1 or Line 2.'
    ],
    morning: [
      spot('Lianhuashan Park', '2 h', 'Free', 'Metro Line 3 or 4 to Children\'s Palace', 'Walk up to the peak for the Futian skyline.'),
      spot('OCT Loft art district', '2 h', 'Free', 'Metro Line 1 to Qiaocheng East', 'Converted factory studios and shaded cafés.'),
      spot('Shenzhen Museum', '1.5 h', 'Free', 'Metro Line 4 to Civic Center', 'A good overview of the city\'s forty-year history.'),
      spot('Window of the World', '2.5 h', '¥220', 'Metro Line 1 to Window of the World', 'Kitsch replicas, but an easy family morning.')
    ],
    afternoon: [
      spot('Shenzhen Bay Park cycle path', '2.5 h', 'Free, bike hire ¥15 per hour', 'Metro Line 9 to Shenzhen Bay Park', 'Fifteen kilometres of coastline facing Hong Kong.'),
      spot('Dafen oil painting village', '2 h', 'Free', 'Metro Line 3 to Dafen', 'Rows of studios copying old masters, plus a few originals.'),
      spot('Sea World & Shekou', '2 h', 'Free', 'Metro Line 2 to Sea World', 'Old docks turned bar strip, good for a slow afternoon.'),
      spot('Nantou Ancient City', '1.5 h', 'Free', 'Metro Line 1 to Taoyuan', 'Rebuilt lanes with local snack stalls.')
    ],
    evening: [
      spot('Ping\'an Finance Center deck', '1.5 h', '¥200', 'Metro Line 1 to Shopping Park', 'Take the sunset slot and watch the grid light up.'),
      spot('Upper Hills rooftop', '2 h', '¥150 per person', 'Metro Line 2 to Qiaoxiang', 'Open-air bars looking over Futian.'),
      spot('Seafood dinner in Shekou', '1.5 h', '¥160 per person', 'Metro Line 2 to Sea World', 'Pick your fish and have it steamed at the table.'),
      spot('Talent Park evening walk', '1 h', 'Free', 'Metro Line 2 or 9 to Houhai', 'Waterfront lawns with the skyline across the bay.')
    ]
  },
  Chengdu: {
    tagline: 'Tea houses, pandas and slow spice.',
    tier: 2,
    notes: [
      'Restaurants serve free tea and pickles; tipping is not expected anywhere.',
      'Even "wei la" (mild) is spicy — say "bu la" if you want none at all.'
    ],
    morning: [
      spot('Giant Panda Breeding Base', '3 h', '¥55', 'Metro Line 3 to Panda Avenue, then bus D025', 'Arrive at 7:30 am; the pandas are active before the heat.'),
      spot('People\'s Park tea house', '2 h', '¥30 for tea', 'Metro Line 2 to People\'s Park', 'Ear cleaning, endless refills and mahjong tables under the trees.'),
      spot('Wenshu Monastery', '1.5 h', 'Free', 'Metro Line 1 to Wenshu Monastery', 'The vegetarian lunch hall opens at 11:30.'),
      spot('Kuanzhai Alley', '2 h', 'Free', 'Metro Line 4 to Kuanzhai Alley', 'Three parallel lanes of teahouses and courtyards.')
    ],
    afternoon: [
      spot('Jinsha Site Museum', '2 h', '¥70', 'Metro Line 7 to Jinsha Museum', 'The gold sun-bird relic and the Shu kingdom story.'),
      spot('Wuhou Shrine & Jinli Street', '2.5 h', '¥50', 'Metro Line 3 to Gaoshengqiao', 'History first, then snacks along Jinli.'),
      spot('Eastern Suburb Memory park', '2 h', 'Free', 'Metro Line 6 to Shuangqiao Road', 'Factory chimneys, galleries and a skate park.'),
      spot('Sichuan opera face-changing show', '1.5 h', '¥180', 'Metro Line 4 to Kuanzhai Alley', 'Book a front seat; the show is short and loud.')
    ],
    evening: [
      spot('Hotpot dinner in Yulin', '2 h', '¥110 per person', 'Metro Line 3 to Yulin Road', 'Ask for "wei la" on a first visit, and order the tripe.'),
      spot('Jiuyan Bridge bar street', '2 h', '¥90 per person', 'Metro Line 2 to Dongmen Bridge', 'Riverside bars with live sets from 9 pm.'),
      spot('Sichuan home-style dinner', '1.5 h', '¥130 per person', 'Metro Line 2 to Chunxi Road', 'Mapo tofu, mouthwatering chicken and dan dan noodles.'),
      spot('Anshun Bridge night view', '1 h', 'Free', 'Metro Line 2 to Dongmen Bridge', 'The lit bridge over the Jin River is the city postcard.')
    ]
  },
  Hangzhou: {
    tagline: 'West Lake mist and green hills.',
    tier: 2,
    notes: [
      'Buses 7 and 27 cover most of the West Lake circuit for ¥2 a ride.',
      'Avoid weekends — the lake causeways fill with day-trippers from Shanghai.'
    ],
    morning: [
      spot('West Lake causeway walk', '2.5 h', 'Free', 'Metro Line 1 to Longxiangqiao', 'Start at Broken Bridge before 8 am for the mist.'),
      spot('Lingyin Temple & Feilai Peak', '2.5 h', '¥75', 'Bus 7 to Lingyin', 'Come at opening; the grottoes deserve an unhurried hour.'),
      spot('Longjing tea village', '2.5 h', '¥50 tea tasting', 'Bus 27 to Longjing Village', 'Tea terraces, farmhouse tastings and quiet lanes.'),
      spot('Hefang Street', '1.5 h', 'Free', 'Metro Line 1 to Ding\'an Road', 'Silk, fans and snacks in one covered arcade.')
    ],
    afternoon: [
      spot('Leifeng Pagoda', '1.5 h', '¥40', 'Bus 4 to Jingci Temple', 'Escalator to the top, lake view from the balcony.'),
      spot('China National Tea Museum', '1.5 h', 'Free', 'Bus 27 to Shuangfeng', 'Free entry, quiet gardens and a good tea shop.'),
      spot('Xixi Wetland Park', '3 h', '¥80', 'Metro Line 5 to Xixi Wetland South', 'Boat through the reed channels in the late afternoon.'),
      spot('Canal Grand View Park', '2 h', '¥70', 'Bus 61 to Canal Square', 'Warehouses turned galleries along the old canal.')
    ],
    evening: [
      spot('Impression West Lake show', '1.5 h', '¥260', 'Bus 7 to Yuehu', 'An outdoor stage on the lake itself — bring a layer.'),
      spot('Hefang Street night snacks', '1.5 h', '¥60 per person', 'Metro Line 1 to Ding\'an Road', 'Stinky tofu and osmanthus cakes, cash in hand.'),
      spot('Lakeside dinner in Hubin', '2 h', '¥150 per person', 'Metro Line 1 to Longxiangqiao', 'Book a window table for the 7 pm fountain show.'),
      spot('Grand Canal night cruise', '1.5 h', '¥100', 'Metro Line 5 to Canal Square', 'Lights under the old stone bridges.')
    ]
  },
  "Xi'an": {
    tagline: 'City walls, terracotta soldiers and street food.',
    tier: 3,
    notes: [
      'Taxis outside the railway station overcharge — use the metro or the DiDi app.',
      'Book Terracotta Army tickets online; the ticket office queue eats an hour.'
    ],
    morning: [
      spot('Terracotta Army', '3.5 h', '¥120', 'Bus 5 (306) from Xi\'an Railway Station', 'Leave at 7:30 am; the pits are emptiest before 10.'),
      spot('City Wall cycle', '2 h', '¥54 plus ¥45 bike', 'Metro Line 2 to Yongningmen', 'Rent at the South Gate and ride the full 14 km loop.'),
      spot('Shaanxi History Museum', '2.5 h', 'Free, timed booking', 'Metro Line 2 to Xiaozhai', 'The free ticket needs an online booking one day ahead.'),
      spot('Muslim Quarter breakfast', '1.5 h', '¥40 per person', 'Metro Line 2 to Bell Tower', 'Follow locals into the small alleys behind Beiyuanmen.')
    ],
    afternoon: [
      spot('Giant Wild Goose Pagoda', '2 h', '¥50', 'Metro Line 4 to Dayanta', 'Climb at the end of the visit for the view down the south axis.'),
      spot('Daming Palace ruins park', '2 h', 'Free', 'Metro Line 4 to Daming Palace', 'Huge lawns and a model of the Tang palace.'),
      spot('Xi\'an Museum', '2 h', 'Free', 'Metro Line 2 to Nanshaomen', 'Quieter than the Shaanxi museum, same free booking page.'),
      spot('Yongxingfang food street', '1.5 h', 'Free', 'Metro Line 4 to Wulukou', 'Craft snacks and a shadow-puppet stage.')
    ],
    evening: [
      spot('Bell Tower & Drum Tower at dusk', '1.5 h', '¥50 for both', 'Metro Line 2 to Bell Tower', 'Lights come on at dusk and the square fills quickly.'),
      spot('Tang Paradise night show', '2 h', '¥120', 'Metro Line 4 to Qujiang Pool', 'Fountains, boats and a Tang-dynasty stage.'),
      spot('Biangbiang noodles dinner', '1.5 h', '¥50 per person', 'Metro Line 2 to Yongningmen', 'Wide hand-pulled belts with chilli oil and a cold soda.'),
      spot('Datang Everbright City walk', '2 h', 'Free', 'Metro Line 4 to Dayanta', 'Costumed performers along a 1.5 km boulevard.')
    ]
  },
  Chongqing: {
    tagline: 'Vertical streets, hotpot and river fog.',
    tier: 2,
    notes: [
      'The city is vertical — check the metro exit number before you go up.',
      'Hotpot is served with a sesame-oil dip, and tea refills are free.'
    ],
    morning: [
      spot('Ciqikou old town', '2 h', 'Free', 'Metro Line 1 to Ciqikou', 'Go early; the lanes are shoulder to shoulder by 11 am.'),
      spot('Hongya Cave riverside', '1.5 h', 'Free', 'Metro Line 2 to Linjiangmen', 'Stilted houses stacked up the cliff face.'),
      spot('Three Gorges Museum', '2 h', 'Free', 'Metro Line 2 to Zengjiayan', 'The reservoir exhibit explains the river better than any guide.'),
      spot('Eling Park', '1.5 h', 'Free', 'Metro Line 1 to Jiaochangkou', 'Hilltop view over the Jialing and the Yangtze.')
    ],
    afternoon: [
      spot('Liziba monorail viewpoint', '1 h', 'Free', 'Metro Line 2 to Liziba', 'The train runs straight through a residential building.'),
      spot('Yangtze cableway', '1.5 h', '¥30', 'Metro Line 1 to Xiaoshizi', 'Cross the river for the skyline, then ride back.'),
      spot('Huangjueping graffiti street', '2 h', '¥45', 'Metro Line 2 to Yangjiaping, then bus 403', 'Eight hundred metres of painted walls.'),
      spot('Raffles City skydeck', '1 h', '¥100', 'Metro Line 6 to Xiaoshizi', 'Walk the glass floor above the river confluence.')
    ],
    evening: [
      spot('Hotpot dinner in Jiefangbei', '2 h', '¥100 per person', 'Metro Line 2 to Linjiangmen', 'Order the nine-grid pot and a plate of fresh tripe.'),
      spot('Hongya Cave from Qiansimen Bridge', '1 h', 'Free', 'Metro Line 6 to Qiansimen', 'The best photo of the trip after 8 pm.'),
      spot('Kuixinglou viewpoint', '1 h', 'Free', 'Metro Line 1 to Xiaoshizi', 'Twenty-four floors of stairs from street level to street level.'),
      spot('Liangjiang night cruise', '1.5 h', '¥160', 'Metro Line 6 to Chaotianmen', 'A river loop between the two confluences.')
    ]
  },
  Nanjing: {
    tagline: 'Ming walls and plane-tree boulevards.',
    tier: 2,
    notes: [
      'Metro Line 2 links most of the sights here; a three-day pass costs ¥40.',
      'Plum blossom season (February to March) is beautiful but very crowded.'
    ],
    morning: [
      spot('Sun Yat-sen Mausoleum', '2.5 h', 'Free', 'Metro Line 2 to Zhaoyangshan Park, then bus', 'Climb the 392 steps early while it is still cool.'),
      spot('Zhonghua Gate city wall', '2 h', '¥50', 'Metro Line 1 to Zhonghua Gate', 'Walk the wall across to Laomendong.'),
      spot('Nanjing Museum', '2.5 h', 'Free, timed booking', 'Metro Line 2 to Minggugong', 'The Republic-era street inside is unexpectedly fun.'),
      spot('Qingliangshan Park', '1.5 h', 'Free', 'Metro Line 4 to Qingliangshan', 'Tang-style gates and quiet wooded paths.')
    ],
    afternoon: [
      spot('Confucius Temple area', '2 h', '¥30', 'Metro Line 3 to Fuzimiao', 'Temple, lanes and canal boats in one block.'),
      spot('Xuanwu Lake', '2.5 h', 'Free', 'Metro Line 1 to Xuanwumen', 'Rent a bike and loop the islands.'),
      spot('Ming Xiaoling Mausoleum', '2.5 h', '¥70', 'Metro Line 2 to Muxuyuan', 'The elephant road and the plum hill on the way down.'),
      spot('1912 block', '1.5 h', 'Free', 'Metro Line 3 to Daxinggong', 'Brick buildings from the provisional government era.')
    ],
    evening: [
      spot('Qinhuai River boat ride', '1 h', '¥80', 'Metro Line 3 to Fuzimiao', 'Lanterns and old bridges after dark.'),
      spot('Duck and soup dumpling dinner', '1.5 h', '¥70 per person', 'Metro Line 3 to Fuzimiao', 'Saltwater duck and duck-blood soup are the local order.'),
      spot('Jiangsu Grand Theatre riverside', '1.5 h', 'Free', 'Metro Line 2 to Olympic East', 'Lit concert halls along a quiet boardwalk.'),
      spot('Bookshop and tea in Xinjiekou', '1.5 h', '¥40', 'Metro Line 1 or 2 to Xinjiekou', 'Five floors of books with a café on top.')
    ]
  },
  Suzhou: {
    tagline: 'Classical gardens and canal lanes.',
    tier: 2,
    notes: [
      'Gardens are small and timed-entry — pick two, not five.',
      'The silk market near Pingjiang Road is cheaper than the scenic-area shops.'
    ],
    morning: [
      spot('Humble Administrator\'s Garden', '2.5 h', '¥80', 'Metro Line 4 to Beisita', 'Enter at opening; the reflections are best before the groups arrive.'),
      spot('Pingjiang Road', '2 h', 'Free', 'Metro Line 1 to Lindun Road', 'Canal lanes, silk shops and a tiny kunqu theatre.'),
      spot('Tiger Hill', '2 h', '¥70', 'Bus 1 to Tiger Hill', 'The leaning pagoda and a very old bonsai garden.'),
      spot('Suzhou Museum', '2 h', 'Free, timed booking', 'Metro Line 4 to Beisita', 'I. M. Pei\'s last museum — book the free slot online.')
    ],
    afternoon: [
      spot('Lion Grove Garden', '1.5 h', '¥40', 'Metro Line 4 to Beisita', 'A rock maze built in 1342.'),
      spot('Zhouzhuang water town', '4 h', '¥100', 'Bus from Suzhou South Station', 'Calmer after 3 pm, when the coach groups leave.'),
      spot('Shantang Street boat ride', '2 h', '¥55', 'Metro Line 2 to Shantang Street', 'A canal cruise towards Tiger Hill.'),
      spot('Suzhou Silk Museum', '1.5 h', 'Free', 'Metro Line 4 to Beisita', 'Weaving demonstrations and a small shop.')
    ],
    evening: [
      spot('Pingjiang Road night walk', '1.5 h', 'Free', 'Metro Line 1 to Lindun Road', 'Lanterns over the canal; quiet again after 9 pm.'),
      spot('Kunqu opera at the old opera stage', '1.5 h', '¥80', 'Metro Line 1 to Lindun Road', 'Short excerpts with an English synopsis.'),
      spot('Squirrel fish dinner on Guanqian Street', '1.5 h', '¥90 per person', 'Metro Line 1 to Leqiao', 'Sweet-and-sour squirrel fish and a bowl of Suzhou noodles.'),
      spot('Jinji Lake light show', '1 h', 'Free', 'Metro Line 1 to Culture and Expo Centre', 'Skyline and fountains on the east side of town.')
    ]
  },
  Qingdao: {
    tagline: 'Beaches and German-era brick streets.',
    tier: 2,
    notes: [
      'The sea breeze is strong after sunset even in summer — bring a light layer.',
      'Draft beer in a plastic bag from a corner shop is a local tradition worth trying.'
    ],
    morning: [
      spot('Zhanqiao Pier & Little Qingdao', '1.5 h', 'Free', 'Metro Line 3 to Qingdao Station', 'Walk the pier at sunrise — the pavilion is empty.'),
      spot('Badaguan villas', '2 h', '¥20', 'Metro Line 3 to Taipingjiao Park', 'Eight streets of German-era villas under plane trees.'),
      spot('St. Michael\'s Cathedral', '1 h', '¥10', 'Metro Line 1 to Zhongshan Road', 'Go before 9 am to stay ahead of the tour groups.'),
      spot('Qingdao Beer Museum', '1.5 h', '¥60', 'Metro Line 2 to Taidong', 'Two small samples at the end of the tour.')
    ],
    afternoon: [
      spot('No.1 Bathing Beach', '2.5 h', 'Free', 'Metro Line 3 to Huiquan Square', 'Calmest water is on the west end.'),
      spot('Signal Hill Park', '1 h', '¥15', 'Metro Line 3 to Qingdao Station', 'Three red domes and the best view over the old town.'),
      spot('Xiaoyushan Park', '1 h', '¥15', 'Metro Line 3 to Renmin Huitang', 'A short climb to the classic red-roof panorama.'),
      spot('Shilaoren Beach', '2.5 h', 'Free', 'Metro Line 2 to Shilaoren', 'Wide sand, good for a lazy afternoon.')
    ],
    evening: [
      spot('Seafood and draft beer in Taidong', '2 h', '¥120 per person', 'Metro Line 2 to Taidong', 'Clams, squid and a jug of the local brew.'),
      spot('May Fourth Square light show', '1 h', 'Free', 'Metro Line 2 or 3 to May Fourth Square', 'The skyline show usually runs around 7:30 pm.'),
      spot('Olympic Sailing Centre waterfront', '1.5 h', 'Free', 'Metro Line 2 to May Fourth Square, then walk', 'Boats, bars and a steady sea breeze.'),
      spot('Old town barbecue in Shibei', '1.5 h', '¥70 per person', 'Metro Line 3 to Taidong', 'Grilled skewers eaten on the pavement.')
    ]
  },
  Xiamen: {
    tagline: 'Seaside lanes and slow bicycle rides.',
    tier: 2,
    notes: [
      'Gulangyu ferry tickets sell out — book one to two days ahead with your passport.',
      'Typhoon season runs July to September; check the forecast before any island trip.'
    ],
    morning: [
      spot('Gulangyu Island', '4 h', '¥35 ferry', 'Metro Line 1 to Zhenhai Road, then ferry', 'Book the ferry online; the 8 am boat is the quietest.'),
      spot('Nanputuo Temple', '1.5 h', 'Free', 'Metro Line 1 to Zhongshan Park, then walk', 'The vegetarian lunch hall opens at 11 am.'),
      spot('Huandao Road cycle', '2.5 h', 'Free, bike hire ¥20 per hour', 'Metro Line 2 to Software Park', 'Coastal path with beach stops and a steady sea breeze.'),
      spot('Shapowei old harbour', '1.5 h', 'Free', 'Metro Line 1 to Zhenhai Road', 'Fishing boats, coffee shops and a tiny art market.')
    ],
    afternoon: [
      spot('Xiamen University & Furong Tunnel', '2 h', 'Free, online booking', 'Metro Line 1 to Xiada', 'Campus entry needs an online booking with your passport.'),
      spot('Jimei School Village', '2 h', '¥30', 'Metro Line 1 to Jimei', 'Tan Kah Kee\'s stone buildings on the bay.'),
      spot('Botanical Garden', '2.5 h', '¥40', 'Metro Line 1 to Xiamen Railway Station, then bus 87', 'The rainforest mist hall and hill trails.'),
      spot('Zhongshan Road shophouses', '1.5 h', 'Free', 'Metro Line 1 to Zhenhai Road', 'Arcades, tea shops and peanut soup.')
    ],
    evening: [
      spot('Seafood dinner at Shapowei', '2 h', '¥110 per person', 'Metro Line 1 to Zhenhai Road', 'Oysters, sea snails and cold beer.'),
      spot('Huandao Road night cycle', '1.5 h', 'Free', 'Metro Line 2 to Wuyuanwan', 'Lit bridges over the sea.'),
      spot('Gulangyu after sunset', '2 h', '¥35 ferry', 'Ferry from Xiamen ferry terminal', 'Stay past sunset for the empty lanes.'),
      spot('Coffee and live music in Shapowei', '1.5 h', '¥50 per person', 'Metro Line 1 to Zhenhai Road', 'Small venues with local bands on weekends.')
    ]
  }
};

const TIER_PRICES = {
  1: { night: 520, food: 220, transport: 60, ticket: 90 },
  2: { night: 360, food: 170, transport: 45, ticket: 70 },
  3: { night: 240, food: 130, transport: 35, ticket: 50 }
};

export const DEMO_CITIES = Object.entries(CITY_DATA).map(([name, data]) => ({
  name,
  tagline: data.tagline
}));

const hash = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  return h >>> 0;
};

const seededRandom = (seed) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const floorToTen = (value) => Math.max(0, Math.floor(value / 10) * 10);

// Unknown cities (for example a name only the real backend knows) still get a usable plan.
const genericCity = (name) => ({
  tagline: 'A walkable city, planned the same way: one anchor sight per half day.',
  tier: 2,
  notes: [
    'Carry your passport — hotels and museum bookings in China ask for it.',
    'Download an offline map before you leave the hotel; mobile signal drops in old towns.'
  ],
  morning: [
    spot(`${name} old town walk`, '2 h', 'Free', 'Metro or bus to the old town gate', 'Start early, when the lanes still belong to residents.'),
    spot(`${name} city museum`, '2 h', 'Free', 'Bus to the civic centre', 'A quick way to understand what the region is known for.'),
    spot(`${name} central park`, '1.5 h', 'Free', 'Walk from the main square', 'Green space, exercise groups and a tea stall.')
  ],
  afternoon: [
    spot(`${name} riverside promenade`, '2 h', 'Free', 'Bus to the riverfront', 'A flat walk with the local skyline on one side.'),
    spot(`${name} market district`, '2 h', 'Free', 'Metro to the market stop', 'Produce, snacks and cheap souvenirs in one place.'),
    spot(`${name} art district`, '2 h', 'Free', 'Bus to the design quarter', 'Converted warehouses with small galleries.')
  ],
  evening: [
    spot(`${name} night food street`, '2 h', '¥80 per person', 'Metro to the pedestrian zone', 'Order what the next table is having.'),
    spot(`${name} bridge viewpoint`, '1 h', 'Free', 'Walk 15 min from the city centre', 'Lights on the water once the sun is down.'),
    spot(`${name} local restaurant dinner`, '1.5 h', '¥100 per person', 'Walk from the main square', 'Ask for the regional speciality and a seasonal vegetable.')
  ]
});

const rotate = (list, start, dayIndex) => list[(start + dayIndex) % list.length];

/**
 * Build a plan with the exact shape Detail.vue expects. The same city, budget and
 * day count always produce the same plan.
 */
export function buildDemoPlan({ city, budget, days } = {}) {
  const cityName = String(city || 'Chengdu').trim();
  const data = CITY_DATA[cityName] || genericCity(cityName);
  const dayCount = Math.min(7, Math.max(1, Math.round(Number(days)) || 3));
  const prices = TIER_PRICES[data.tier];
  const random = seededRandom(hash(`${cityName}|${budget}|${dayCount}`));

  const starts = {
    morning: Math.floor(random() * data.morning.length),
    afternoon: Math.floor(random() * data.afternoon.length),
    evening: Math.floor(random() * data.evening.length)
  };

  const dailyItinerary = Array.from({ length: dayCount }, (_, index) => ({
    day: index + 1,
    morning: rotate(data.morning, starts.morning, index),
    afternoon: rotate(data.afternoon, starts.afternoon, index),
    evening: rotate(data.evening, starts.evening, index)
  }));

  const nights = Math.max(1, dayCount - 1);
  const raw = {
    accommodation: prices.night * nights,
    food: prices.food * dayCount,
    transportation: prices.transport * dayCount,
    tickets: prices.ticket * dayCount
  };
  const rawMajor = raw.accommodation + raw.food + raw.transportation + raw.tickets;
  const rawTotal = rawMajor + Math.round((rawMajor * 0.08) / 10) * 10;

  const stated = Math.round(Number(budget)) || 0;
  // Keep 5% of a stated budget as breathing room so the plan never lands over budget.
  const cap = stated > 0 ? Math.min(rawTotal, Math.floor(stated * 0.95)) : rawTotal;
  const scale = rawTotal > 0 ? cap / rawTotal : 1;

  const accommodation = floorToTen(raw.accommodation * scale);
  const food = floorToTen(raw.food * scale);
  const transportation = floorToTen(raw.transportation * scale);
  const tickets = floorToTen(raw.tickets * scale);
  const other = Math.max(0, cap - (accommodation + food + transportation + tickets));
  const budgetBreakdown = { accommodation, food, transportation, tickets, other };
  const estimatedCost = accommodation + food + transportation + tickets + other;
  const totalBudget = stated > 0 ? stated : estimatedCost;

  const comfortableDaily = prices.food + prices.transport + prices.ticket + prices.night;
  const daily = totalBudget / dayCount;
  const strategy = daily < comfortableDaily * 0.55 ? 'Budget' : daily < comfortableDaily * 0.95 ? 'Balanced' : 'Comfort';

  const warnings = [];
  if (daily < comfortableDaily * 0.55) {
    warnings.push(`¥${totalBudget} for ${dayCount} day${dayCount > 1 ? 's' : ''} in ${cityName} is tight: this plan drops to guesthouse-level rooms and one paid attraction per day.`);
  }
  if (daily < 250) {
    warnings.push('A dorm bed and supermarket meals will be needed to stay inside this figure.');
  }
  if (daily > comfortableDaily * 2) {
    warnings.push('You have far more budget than this plan needs — add a day trip or upgrade the hotel.');
  }
  if (stated <= 0) {
    warnings.push('No budget was entered, so the costs shown are typical mid-range prices for this city.');
  }

  const tips = [
    data.notes[0],
    `Book timed tickets for ${dailyItinerary[0].morning.spot} online the day before; walk-up queues are the main time sink in ${cityName}.`,
    `Around ¥${Math.round(budgetBreakdown.food / dayCount)} a day covers two proper meals plus snacks — canteens and street stalls are where the value is.`,
    data.notes[1]
  ];
  if (dayCount > 3) {
    tips.push(`Day ${dayCount} has room to breathe — swap in a half-day trip or keep it as a rest day.`);
  }

  return {
    city: cityName,
    days: dayCount,
    totalBudget,
    estimatedCost,
    strategy,
    dailyItinerary,
    budgetBreakdown,
    tips: tips.slice(0, 5),
    warnings
  };
}

const KEYWORDS = [
  ['food', ['food', 'eat', 'restaurant', 'dish', 'cuisine', 'breakfast', 'dinner', 'lunch', 'hotpot', 'snack', 'noodle', 'coffee']],
  ['budget', ['budget', 'cost', 'cheap', 'expensive', 'money', 'price', 'yuan', 'rmb', 'afford', 'spend']],
  ['transport', ['transport', 'metro', 'subway', 'bus', 'taxi', 'train', 'airport', 'get around', 'bike']],
  ['weather', ['weather', 'rain', 'temperature', 'season', 'hot', 'cold', 'climate', 'when to visit', 'typhoon']],
  ['nightlife', ['nightlife', 'bar', 'party', 'club', 'live music', 'drink', 'night']],
  ['safety', ['safe', 'safety', 'danger', 'scam', 'theft', 'emergency', 'police']],
  ['shopping', ['shop', 'shopping', 'market', 'souvenir', 'mall', 'buy', 'gift']],
  ['itinerary', ['itinerary', 'plan', 'schedule', 'arrange', 'visit', 'see', 'sightseeing', 'day']]
];

/** A keyword-aware, 2-4 sentence answer used when the chat stream is unavailable. */
export function demoChatReply({ message = '', city = '' } = {}) {
  const cityName = String(city || '').trim();
  const cityLabel = cityName || 'your destination';
  const data = cityName ? CITY_DATA[cityName] || genericCity(cityName) : null;
  const prices = TIER_PRICES[data ? data.tier : 2];
  const morningSpot = data ? data.morning[0].spot : 'the old town';
  const eveningSpot = data ? data.evening[0].spot : 'a night food street';
  const text = String(message).toLowerCase();

  const topic = KEYWORDS.find(([, words]) => words.some((word) => text.includes(word)))?.[0] || 'generic';

  switch (topic) {
    case 'food':
      return `In ${cityLabel} eat early and eat where locals queue: a breakfast near ${morningSpot} usually costs half of what the tourist lanes charge. For dinner, ${eveningSpot} is a reliable start. Budget about ¥${prices.food} per person per day for two proper meals and a couple of snacks.`;
    case 'budget':
      return `A comfortable day in ${cityLabel} runs about ¥${prices.night + prices.food + prices.transport + prices.ticket} per person with a mid-range room, two meals, local transport and one paid attraction. Swapping to a hostel and skipping one paid sight brings that closer to ¥${Math.round((prices.night + prices.food + prices.transport + prices.ticket) * 0.6)}. Open the budget breakdown in your plan to see which line is taking the most.`;
    case 'transport':
      return `The metro plus shared bikes cover almost every stop in ${cityLabel}, and single rides cost ¥2-5. Use the DiDi app late at night — prices are fixed in advance, unlike street taxis. For ${morningSpot} go early, since transport queues build up after 9 am.`;
    case 'weather':
      return `Spring and autumn are the easiest seasons in ${cityLabel}, with mild days and less rain. Summer afternoons get hot and sticky, so put a museum or a long lunch between 1 and 4 pm. Evenings cool down quickly in winter, so carry a windproof layer.`;
    case 'nightlife':
      return `Start the evening slowly in ${cityLabel}: ${eveningSpot} works well before the bars fill up. Most places stay open past midnight and it is easy to get a taxi after 10 pm. Agree the fare or use the app, and keep an eye on your drink.`;
    case 'safety':
      return `${cityLabel.charAt(0).toUpperCase() + cityLabel.slice(1)} is generally very safe, including late at night. The real risks are pickpocketing in crowds, overpriced taxis near stations and traffic when you cross. Keep bag zips closed, use meter or app taxis, and save your embassy number before you arrive.`;
    case 'shopping':
      return `Buy souvenirs at neighbourhood markets in ${cityLabel} rather than the scenic-area shops — usually half the price. WeChat Pay and Alipay are accepted almost everywhere, but street stalls still prefer cash. Always ask whether a price is per item or per 500 grams.`;
    case 'itinerary':
      return `A good ${cityLabel} day is mornings outdoors, a long lunch, then one museum or market before dinner. ${morningSpot} is the strongest start, and ${eveningSpot} covers the evening. Set your budget and days on the Home page and the plan will be shaped around them.`;
    default:
      return `Here is how I would plan ${cityLabel}: pick two anchor sights, keep the middle of the day loose, and leave one evening free for whatever looks busy locally. ${morningSpot} is the best morning option. Ask me about food, budget, transport, weather, nightlife, safety or shopping and I will get specific.`;
  }
}

// Saved trips also work without the backend: they are kept in this browser instead.
const LOCAL_TRIPS_KEY = 'travel-local-trips';

export function readLocalTrips() {
  try {
    const raw = localStorage.getItem(LOCAL_TRIPS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

const writeLocalTrips = (trips) => {
  try {
    localStorage.setItem(LOCAL_TRIPS_KEY, JSON.stringify(trips));
  } catch (e) {
    // Storage can be full or blocked; the trip simply is not persisted.
  }
};

export function saveLocalTrip({ city, budget, days }) {
  const plan = buildDemoPlan({ city, budget, days });
  const trip = {
    id: `local-${Date.now().toString(36)}`,
    plan,
    createdAt: new Date().toISOString()
  };
  writeLocalTrips([trip, ...readLocalTrips()].slice(0, 50));
  return trip;
}

export function findLocalTrip(id) {
  return readLocalTrips().find((trip) => trip.id === id) || null;
}

export function removeLocalTrip(id) {
  writeLocalTrips(readLocalTrips().filter((trip) => trip.id !== id));
}
