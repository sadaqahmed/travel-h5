// Researched city and sight data used by the offline planner.
// Coordinates are WGS84 and good enough to route with; tickets are the published
// adult prices in CNY (0 means no entry fee) and `hours` is the published opening
// window, including the weekly closing day when there is one.

export const CITIES = [
  {
    name: 'Beijing',
    lat: 39.9042,
    lon: 116.4074,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Imperial palaces, hutongs and slow afternoons.',
    bestSeason: 'Late September to early November, and April to May',
    avgHotel: 620,
    avgFood: 200,
    transitPerDay: 45,
    spots: [
      {
        name: 'Forbidden City', area: 'Dongcheng', lat: 39.9163, lon: 116.3972,
        duration: 3, ticket: 60, transport: 'Metro Line 1 to Tiananmen East, exit A',
        hours: '08:30-17:00, closed Mon', indoor: false, tags: ['headline', 'history', 'morning'],
        note: 'The full Ming and Qing palace axis; enter at opening because the central halls fill by 10 am.'
      },
      {
        name: 'Temple of Heaven', area: 'Dongcheng', lat: 39.8822, lon: 116.4066,
        duration: 2, ticket: 34, transport: 'Metro Line 5 to Tiantan Dongmen, exit A',
        hours: '06:00-22:00, daily', indoor: false, tags: ['morning', 'park', 'history'],
        note: 'Locals do tai chi under the long corridor at sunrise, before the tour groups arrive.'
      },
      {
        name: 'Lama Temple', area: 'Dongcheng', lat: 39.9475, lon: 116.4172,
        duration: 1.5, ticket: 25, transport: 'Metro Line 2 to Yonghegong, exit C',
        hours: '09:00-16:30, daily', indoor: true, tags: ['temple', 'morning'],
        note: 'Incense-filled Tibetan halls with the 18 m Maitreya; a quiet hour before the hutong coffee.'
      },
      {
        name: 'Summer Palace', area: 'Haidian', lat: 39.9999, lon: 116.2755,
        duration: 3, ticket: 30, transport: 'Metro Line 4 to Beigongmen, exit D',
        hours: '06:30-18:00, daily', indoor: false, tags: ['park', 'morning'],
        note: 'The Kunming Lake boardwalk is made for a slow morning, and the hill walk pays off at the top.'
      },
      {
        name: 'Mutianyu Great Wall', area: 'Huairou', lat: 40.4319, lon: 116.5704,
        duration: 5, ticket: 45, transport: 'Direct bus from Dongzhimen, 1.5 h',
        hours: '07:30-17:30, daily', indoor: false, tags: ['headline', 'hike', 'history'],
        note: 'The most restored and least crowded wall section, with a toboggan run back down.'
      },
      {
        name: 'National Museum of China', area: 'Dongcheng', lat: 39.9057, lon: 116.4019,
        duration: 2.5, ticket: 0, transport: 'Metro Line 1 to Tiananmen East, exit D',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free entry with a timed passport booking; the bronze and porcelain floors are the highlights.'
      },
      {
        name: '798 Art District', area: 'Chaoyang', lat: 39.9840, lon: 116.4950,
        duration: 2.5, ticket: 0, transport: 'Metro Line 14 to Jiangtai, exit B then 15 min walk',
        hours: '10:00-18:00, closed Mon', indoor: false, tags: ['art'],
        note: 'Bauhaus factories turned galleries; most shows are free and the good ones are upstairs.'
      },
      {
        name: 'Houhai Lake', area: 'Xicheng', lat: 39.9400, lon: 116.3870,
        duration: 2, ticket: 0, transport: 'Metro Line 8 to Shichahai, exit A2',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'evening'],
        note: 'Boat lake ringed by bars and old men swimming in winter; walk the quieter west bank.'
      },
      {
        name: 'Jingshan Park', area: 'Xicheng', lat: 39.9240, lon: 116.3936,
        duration: 1, ticket: 2, transport: 'Bus 111 to Jingshan Houjie',
        hours: '06:00-21:00, daily', indoor: false, tags: ['view', 'evening', 'park'],
        note: 'Two yuan for the best view straight down the Forbidden City axis at golden hour.'
      },
      {
        name: 'Nanluoguxiang hutong', area: 'Dongcheng', lat: 39.9370, lon: 116.4030,
        duration: 2, ticket: 0, transport: 'Metro Line 6 to Nanluoguxiang, exit E',
        hours: '10:00-22:00, daily', indoor: false, tags: ['food', 'evening', 'walk'],
        note: 'Snack street on the main lane, then step one alley east for courtyards without the crowds.'
      },
      {
        name: 'Qianmen and Dashilan', area: 'Dongcheng', lat: 39.8950, lon: 116.3950,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Qianmen, exit A',
        hours: '10:00-22:00, daily', indoor: false, tags: ['food', 'evening', 'history'],
        note: 'Restored shopping lanes where a whole Peking duck shared between two runs about ¥150 each.'
      },
      {
        name: 'Sanlitun', area: 'Chaoyang', lat: 39.9340, lon: 116.4540,
        duration: 2, ticket: 0, transport: 'Metro Line 10 to Tuanjiehu, exit A',
        hours: '11:00-02:00, daily', indoor: true, tags: ['nightlife', 'evening'],
        note: 'Rooftop bars with the east-side skyline; drinks start around ¥80 and there is no door charge.'
      }
    ]
  },
  {
    name: 'Shanghai',
    lat: 31.2304,
    lon: 121.4737,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Waterfront skylines and lane-side coffee.',
    bestSeason: 'March to May, and late September to November',
    avgHotel: 680,
    avgFood: 240,
    transitPerDay: 40,
    spots: [
      {
        name: 'The Bund', area: 'Huangpu', lat: 31.2397, lon: 121.4906,
        duration: 1.5, ticket: 0, transport: 'Metro Line 2 or 10 to East Nanjing Road, exit 6',
        hours: '24 hours, daily', indoor: false, tags: ['headline', 'walk', 'morning', 'view'],
        note: 'The 1920s banking row facing Pudong; go before 9 am for an empty promenade and soft light.'
      },
      {
        name: 'Yu Garden', area: 'Huangpu', lat: 31.2272, lon: 121.4921,
        duration: 2.5, ticket: 40, transport: 'Metro Line 10 to Yuyuan Garden, exit 1',
        hours: '09:00-16:30, daily', indoor: false, tags: ['garden', 'history', 'morning'],
        note: 'A Ming rockery and pond garden that is genuinely packed by noon, so arrive at opening.'
      },
      {
        name: 'Shanghai Museum', area: 'Huangpu', lat: 31.2286, lon: 121.4750,
        duration: 2.5, ticket: 0, transport: 'Metro Line 1, 2 or 8 to People\'s Square, exit 1',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free with an online slot; the ancient bronze gallery alone justifies the detour.'
      },
      {
        name: 'Wukang Road', area: 'Xuhui', lat: 31.2048, lon: 121.4370,
        duration: 2, ticket: 0, transport: 'Metro Line 10 to Shanghai Library, exit 1',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'morning'],
        note: 'Plane trees, 1930s villas and the best café density in the old French Concession.'
      },
      {
        name: 'Jing\'an Temple', area: 'Jing\'an', lat: 31.2237, lon: 121.4453,
        duration: 1.5, ticket: 50, transport: 'Metro Line 2 or 7 to Jing\'an Temple, exit 1',
        hours: '07:30-17:00, daily', indoor: true, tags: ['temple'],
        note: 'A gold-roofed Buddhist temple wedged between office towers; twenty minutes of calm in the middle.'
      },
      {
        name: 'Shanghai Tower observation deck', area: 'Pudong', lat: 31.2335, lon: 121.5055,
        duration: 1.5, ticket: 180, transport: 'Metro Line 2 to Lujiazui, exit 6',
        hours: '10:00-21:00, daily', indoor: true, tags: ['headline', 'view', 'evening'],
        note: 'The 118th floor lift takes 55 seconds; book the last daylight slot to catch both light and skyline.'
      },
      {
        name: 'Lujiazui riverside promenade', area: 'Pudong', lat: 31.2400, lon: 121.4990,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Lujiazui, exit 1',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'evening', 'view'],
        note: 'The raised loop gives the classic postcard of the Bund across the water, best after dark.'
      },
      {
        name: 'M50 art district', area: 'Putuo', lat: 31.2470, lon: 121.4460,
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Shanghai Railway Station, exit 4',
        hours: '10:00-18:00, daily', indoor: true, tags: ['art', 'museum'],
        note: 'An old textile mill along Suzhou Creek, now thirty small galleries with no entry charge.'
      },
      {
        name: 'Long Museum West Bund', area: 'Xuhui', lat: 31.1810, lon: 121.4560,
        duration: 3, ticket: 60, transport: 'Metro Line 7 to Longhua Middle Road, exit 2',
        hours: '10:00-18:00, closed Mon', indoor: true, tags: ['art', 'museum'],
        note: 'Hangar-scale private museum on the river; two shows plus the riverside cycle path next door.'
      },
      {
        name: 'Tianzifang', area: 'Huangpu', lat: 31.2090, lon: 121.4690,
        duration: 2, ticket: 0, transport: 'Metro Line 9 to Dapuqiao, exit 1',
        hours: '10:00-22:00, daily', indoor: false, tags: ['shopping', 'walk', 'evening'],
        note: 'Shikumen lanes of craft shops and small galleries, calmer on a weekday afternoon.'
      },
      {
        name: 'Zhujiajiao water town', area: 'Qingpu', lat: 31.1100, lon: 121.0530,
        duration: 4, ticket: 30, transport: 'Metro Line 17 to Zhujiajiao, exit 1',
        hours: '08:30-16:30, daily', indoor: false, tags: ['walk', 'history'],
        note: 'Canals, stone bridges and a Ming post office at the end of Line 17 — the easiest water-town day trip.'
      },
      {
        name: 'Yunnan Road food street', area: 'Huangpu', lat: 31.2330, lon: 121.4770,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1, 2 or 8 to People\'s Square, exit 8',
        hours: '10:00-22:00, daily', indoor: false, tags: ['food', 'evening'],
        note: 'Soup dumplings and red-braised pork at canteen prices, about ¥80 per person for a full meal.'
      }
    ]
  },
  {
    name: 'Guangzhou',
    lat: 23.1291,
    lon: 113.2644,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Cantonese flavours and river nights.',
    bestSeason: 'October to December',
    avgHotel: 450,
    avgFood: 180,
    transitPerDay: 35,
    spots: [
      {
        name: 'Shamian Island', area: 'Liwan', lat: 23.1070, lon: 113.2400,
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Huangsha, exit F',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'morning'],
        note: 'Colonial arcades under banyan trees on a car-free island; twenty quiet minutes from the metro.'
      },
      {
        name: 'Chen Clan Ancestral Hall', area: 'Liwan', lat: 23.1290, lon: 113.2440,
        duration: 1.5, ticket: 10, transport: 'Metro Line 1 to Chen Clan Academy, exit D',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum', 'history'],
        note: 'Ten yuan for the finest carved wood and ceramic roof ridges in the province.'
      },
      {
        name: 'Yuexiu Park', area: 'Yuexiu', lat: 23.1420, lon: 113.2650,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Yuexiu Park, exit B1',
        hours: '06:00-22:00, daily', indoor: false, tags: ['park', 'morning'],
        note: 'The city green lung with the Five Rams statue and a stretch of the Ming city wall.'
      },
      {
        name: 'Canton Tower', area: 'Haizhu', lat: 23.1066, lon: 113.3245,
        duration: 1.5, ticket: 150, transport: 'Metro Line 3 or APM to Canton Tower, exit B',
        hours: '09:30-22:30, daily', indoor: true, tags: ['headline', 'view', 'evening'],
        note: 'The 450 m deck is the only place to see the whole river bend; sunset slots sell out first.'
      },
      {
        name: 'Guangdong Museum', area: 'Tianhe', lat: 23.1180, lon: 113.3250,
        duration: 2, ticket: 0, transport: 'Metro Line 5 to Zhujiang New Town, exit B1',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free with a booking; the ceramics floor and the Chaozhou woodcarving room are the reason to go.'
      },
      {
        name: 'Baiyun Mountain', area: 'Baiyun', lat: 23.1830, lon: 113.2900,
        duration: 3, ticket: 25, transport: 'Metro Line 2 to Baiyun Park, then bus 24',
        hours: '06:00-21:00, daily', indoor: false, tags: ['hike', 'nature', 'morning'],
        note: 'Cable car up and walk down through the green; the city disappears within ten minutes.'
      },
      {
        name: 'Pearl River night cruise', area: 'Haizhu', lat: 23.1080, lon: 113.3180,
        duration: 1.5, ticket: 90, transport: 'Metro Line 2 to Guangzhou Tower, exit A',
        hours: '18:30-22:30, daily', indoor: false, tags: ['evening', 'view'],
        note: 'Ninety minutes on the water beats the promenade for the lit-up skyline.'
      },
      {
        name: 'Beijing Road pedestrian street', area: 'Yuexiu', lat: 23.1250, lon: 113.2700,
        duration: 2, ticket: 0, transport: 'Metro Line 6 to Beijing Road, exit B',
        hours: '10:00-22:00, daily', indoor: false, tags: ['shopping', 'evening', 'food'],
        note: 'Neon, snack stalls and a glass floor over the Song dynasty road underneath.'
      },
      {
        name: 'Shangxiajiu street', area: 'Liwan', lat: 23.1170, lon: 113.2470,
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Changshou Road, exit B',
        hours: '10:00-22:00, daily', indoor: false, tags: ['food', 'shopping'],
        note: 'Qilou arcades and a snack stall every few metres; the oldest shopping street in the city.'
      },
      {
        name: 'Huacheng Square', area: 'Tianhe', lat: 23.1170, lon: 113.3200,
        duration: 1, ticket: 0, transport: 'Metro Line 5 to Huacheng Square, exit B',
        hours: '24 hours, daily', indoor: false, tags: ['evening', 'view'],
        note: 'The light show on the tower faces runs most evenings around 8 pm and costs nothing.'
      },
      {
        name: 'Dim sum breakfast in Liwan', area: 'Liwan', lat: 23.1180, lon: 113.2500,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Changshou Road, exit C',
        hours: '07:00-11:00, daily', indoor: true, tags: ['food', 'morning'],
        note: 'Trolley service, shrimp dumplings and egg tarts for about ¥60 per person if you order carefully.'
      },
      {
        name: 'Temple of the Six Banyan Trees', area: 'Yuexiu', lat: 23.1280, lon: 113.2600,
        duration: 1, ticket: 5, transport: 'Metro Line 1 to Ximenkou, exit A',
        hours: '08:30-17:30, daily', indoor: false, tags: ['temple'],
        note: 'A working Buddhist temple with a nine-storey flower pagoda; five yuan and twenty quiet minutes.'
      }
    ]
  },
  {
    name: 'Shenzhen',
    lat: 22.5431,
    lon: 114.0579,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Design studios, parks and a young skyline.',
    bestSeason: 'October to April',
    avgHotel: 520,
    avgFood: 200,
    transitPerDay: 40,
    spots: [
      {
        name: 'Lianhuashan Park', area: 'Futian', lat: 22.5520, lon: 114.0570,
        duration: 2, ticket: 0, transport: 'Metro Line 3 or 4 to Children\'s Palace, exit B',
        hours: '06:00-23:00, daily', indoor: false, tags: ['park', 'morning', 'view'],
        note: 'Twenty minutes uphill to the peak lawn for the whole Futian skyline in one frame.'
      },
      {
        name: 'OCT Loft', area: 'Nanshan', lat: 22.5390, lon: 113.9860, 
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Qiaocheng East, exit C',
        hours: '10:00-22:00, daily', indoor: false, tags: ['art', 'walk'],
        note: 'Converted factory studios, small galleries and shaded cafés inside a residential block.'
      },
      {
        name: 'Shenzhen Museum', area: 'Futian', lat: 22.5450, lon: 114.0570,
        duration: 1.5, ticket: 0, transport: 'Metro Line 4 to Civic Center, exit B',
        hours: '10:00-18:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'The best short explanation of how a fishing town became this in forty years.'
      },
      {
        name: 'Window of the World', area: 'Nanshan', lat: 22.5390, lon: 113.9740,
        duration: 2.5, ticket: 220, transport: 'Metro Line 1 or 2 to Window of the World, exit J',
        hours: '09:00-22:00, daily', indoor: false, tags: ['family', 'park'],
        note: 'Kitsch replica landmarks, but the evening light show makes it an easy family afternoon.'
      },
      {
        name: 'Shenzhen Bay Park', area: 'Nanshan', lat: 22.5040, lon: 113.9440,
        duration: 2.5, ticket: 0, transport: 'Metro Line 9 to Shenzhen Bay Park, exit A',
        hours: '24 hours, daily', indoor: false, tags: ['park', 'nature', 'morning'],
        note: 'Fifteen kilometres of coastline facing Hong Kong; bike hire is about ¥15 an hour.'
      },
      {
        name: 'Dafen oil painting village', area: 'Longgang', lat: 22.6180, lon: 114.1340,
        duration: 2, ticket: 0, transport: 'Metro Line 3 to Dafen, exit A',
        hours: '10:00-19:00, daily', indoor: false, tags: ['art', 'shopping'],
        note: 'Rows of studios copying old masters, plus a handful of painters doing their own work.'
      },
      {
        name: 'Sea World Shekou', area: 'Nanshan', lat: 22.4850, lon: 113.9170,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Sea World, exit A',
        hours: '11:00-23:00, daily', indoor: false, tags: ['food', 'evening'],
        note: 'Old docks turned bar strip; pick a fish and have it steamed at the table for about ¥160 each.'
      },
      {
        name: 'Nantou Ancient City', area: 'Nanshan', lat: 22.5390, lon: 113.9230,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Taoyuan, exit A',
        hours: '10:00-22:00, daily', indoor: false, tags: ['walk', 'food'],
        note: 'Rebuilt lanes on a 1,700-year-old site, now full of cheap snack stalls and small bars.'
      },
      {
        name: 'Ping An Finance Center deck', area: 'Futian', lat: 22.5370, lon: 114.0500,
        duration: 1.5, ticket: 200, transport: 'Metro Line 1 to Shopping Park, exit A',
        hours: '10:00-22:00, daily', indoor: true, tags: ['headline', 'view', 'evening'],
        note: 'The 116th floor free-standing deck; take the last daylight slot and watch the grid light up.'
      },
      {
        name: 'Talent Park', area: 'Nanshan', lat: 22.5180, lon: 113.9420,
        duration: 1, ticket: 0, transport: 'Metro Line 2 or 9 to Houhai, exit D',
        hours: '06:00-23:00, daily', indoor: false, tags: ['park', 'evening'],
        note: 'Waterfront lawns with the skyline across the bay and no entry fee at any hour.'
      },
      {
        name: 'He Xiangning Art Museum', area: 'Nanshan', lat: 22.5420, lon: 113.9720,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to OCT, exit C',
        hours: '09:30-17:00, closed Mon', indoor: true, tags: ['museum', 'art'],
        note: 'Free national art museum with a strong modern Chinese collection and a quiet courtyard.'
      },
      {
        name: 'Upper Hills', area: 'Futian', lat: 22.5350, lon: 114.0330,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Qiaoxiang, exit A',
        hours: '10:00-24:00, daily', indoor: false, tags: ['nightlife', 'evening', 'food'],
        note: 'Open-air bars on two levels looking over Futian; no cover charge, drinks from ¥60.'
      }
    ]
  },
  {
    name: 'Chengdu',
    lat: 30.5728,
    lon: 104.0668,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Tea houses, pandas and slow spice.',
    bestSeason: 'March to April, and September to November',
    avgHotel: 380,
    avgFood: 150,
    transitPerDay: 30,
    spots: [
      {
        name: 'Giant Panda Breeding Base', area: 'Chenghua', lat: 30.7330, lon: 104.1470,
        duration: 3, ticket: 55, transport: 'Metro Line 3 to Panda Avenue, exit D then shuttle D025',
        hours: '07:30-18:00, daily', indoor: false, tags: ['headline', 'morning', 'family'],
        note: 'Be inside by 8 am — the pandas eat and wrestle before the heat and then sleep all afternoon.'
      },
      {
        name: 'People\'s Park tea house', area: 'Qingyang', lat: 30.6570, lon: 104.0580,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to People\'s Park, exit D',
        hours: '06:30-22:00, daily', indoor: false, tags: ['food', 'morning', 'park'],
        note: 'A ¥30 bottomless jasmine tea, ear cleaning and mahjong tables under the trees.'
      },
      {
        name: 'Wenshu Monastery', area: 'Qingyang', lat: 30.6790, lon: 104.0740,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Wenshu Monastery, exit K',
        hours: '08:00-17:00, daily', indoor: false, tags: ['temple', 'morning'],
        note: 'Free entry, and the vegetarian lunch hall opens at 11:30 for about ¥15 a tray.'
      },
      {
        name: 'Kuanzhai Alley', area: 'Qingyang', lat: 30.6690, lon: 104.0530,
        duration: 2, ticket: 0, transport: 'Metro Line 4 to Kuanzhai Alley, exit B',
        hours: '09:00-23:00, daily', indoor: false, tags: ['walk', 'food', 'evening'],
        note: 'Three parallel Qing lanes: teahouses on the wide one, street snacks on the narrow ones.'
      },
      {
        name: 'Jinsha Site Museum', area: 'Qingyang', lat: 30.6840, lon: 104.0120,
        duration: 2, ticket: 70, transport: 'Metro Line 7 to Jinsha Museum, exit C',
        hours: '09:00-18:00, closed Mon', indoor: true, tags: ['museum', 'history'],
        note: 'The gold sun-bird disc and the Shu kingdom story, in the pit where they were found.'
      },
      {
        name: 'Wuhou Shrine and Jinli Street', area: 'Wuhou', lat: 30.6460, lon: 104.0460,
        duration: 2.5, ticket: 50, transport: 'Metro Line 3 to Gaoshengqiao, exit B',
        hours: '08:00-20:00, daily', indoor: false, tags: ['history', 'walk'],
        note: 'Three Kingdoms history first, then the Jinli snack lane on the way out.'
      },
      {
        name: 'Chengdu Museum', area: 'Qingyang', lat: 30.6600, lon: 104.0630,
        duration: 2, ticket: 0, transport: 'Metro Line 1 or 2 to Tianfu Square, exit H',
        hours: '09:00-20:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free, air-conditioned and open late — the right stop for a hot or wet afternoon.'
      },
      {
        name: 'Eastern Suburb Memory', area: 'Chenghua', lat: 30.6760, lon: 104.1240,
        duration: 2, ticket: 0, transport: 'Metro Line 6 to Shuangqiao Road, exit D',
        hours: '10:00-22:00, daily', indoor: false, tags: ['art', 'walk'],
        note: 'Factory chimneys, small galleries and a skate park in an old electronics plant.'
      },
      {
        name: 'Sichuan opera face-changing show', area: 'Qingyang', lat: 30.6700, lon: 104.0560,
        duration: 1.5, ticket: 180, transport: 'Metro Line 4 to Kuanzhai Alley, exit B',
        hours: '19:30-21:00, daily', indoor: true, tags: ['evening', 'art', 'family'],
        note: 'Ninety minutes of face changes, shadow puppets and tea pouring; front rows are worth the extra.'
      },
      {
        name: 'Yulin hotpot', area: 'Wuhou', lat: 30.6320, lon: 104.0520,
        duration: 2, ticket: 0, transport: 'Metro Line 3 to Yulin Road, exit C',
        hours: '11:00-02:00, daily', indoor: true, tags: ['food', 'evening'],
        note: 'Order "wei la", add tripe and expect about ¥110 per person with drinks.'
      },
      {
        name: 'Anshun Bridge', area: 'Jinjiang', lat: 30.6440, lon: 104.0900,
        duration: 1, ticket: 0, transport: 'Metro Line 2 to Dongmen Bridge, exit A',
        hours: '24 hours, daily', indoor: false, tags: ['evening', 'view'],
        note: 'The lit bridge over the Jin River is the city postcard; the riverside bars start behind it.'
      },
      {
        name: 'Qingcheng Mountain', area: 'Dujiangyan', lat: 30.9000, lon: 103.5700,
        duration: 4, ticket: 80, transport: 'High-speed train from Chengdu West to Qingchengshan, 40 min',
        hours: '08:00-17:00, daily', indoor: false, tags: ['hike', 'nature'],
        note: 'A Taoist mountain of stone steps and mist; the cable car saves an hour if the day is short.'
      }
    ]
  },
  {
    name: 'Hangzhou',
    lat: 30.2741,
    lon: 120.1551,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'West Lake mist and green hills.',
    bestSeason: 'Late March to May, and October to November',
    avgHotel: 520,
    avgFood: 180,
    transitPerDay: 30,
    spots: [
      {
        name: 'West Lake causeway', area: 'Xihu', lat: 30.2590, lon: 120.1490,
        duration: 2.5, ticket: 0, transport: 'Metro Line 1 to Longxiangqiao, exit B',
        hours: '24 hours, daily', indoor: false, tags: ['headline', 'morning', 'walk', 'park'],
        note: 'Start at Broken Bridge before 8 am for the mist and an empty Bai causeway.'
      },
      {
        name: 'Lingyin Temple and Feilai Peak', area: 'Xihu', lat: 30.2410, lon: 120.1010,
        duration: 2.5, ticket: 75, transport: 'Bus 7 to Lingyin',
        hours: '07:00-18:00, daily', indoor: false, tags: ['temple', 'morning'],
        note: 'The ticket covers the grottoes as well as the halls; the cliff carvings deserve an unhurried hour.'
      },
      {
        name: 'Longjing tea village', area: 'Xihu', lat: 30.2210, lon: 120.1160,
        duration: 2.5, ticket: 0, transport: 'Bus 27 to Longjing Village',
        hours: '08:00-18:00, daily', indoor: false, tags: ['nature', 'food', 'morning'],
        note: 'Tea terraces above the village; a farmhouse tasting of the spring pick costs about ¥50.'
      },
      {
        name: 'Leifeng Pagoda', area: 'Xihu', lat: 30.2320, lon: 120.1490,
        duration: 1.5, ticket: 40, transport: 'Bus 4 to Jingci Temple',
        hours: '08:00-20:00, daily', indoor: true, tags: ['view', 'history'],
        note: 'Escalators to the top and a balcony over the whole southern lake.'
      },
      {
        name: 'Hefang Street', area: 'Shangcheng', lat: 30.2390, lon: 120.1690,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Ding\'an Road, exit C',
        hours: '09:00-22:00, daily', indoor: false, tags: ['food', 'shopping', 'evening'],
        note: 'Silk, fans and osmanthus cakes in one covered arcade; snacks run ¥10-30 each.'
      },
      {
        name: 'China National Tea Museum', area: 'Xihu', lat: 30.2380, lon: 120.1160,
        duration: 1.5, ticket: 0, transport: 'Bus 27 to Shuangfeng',
        hours: '09:00-17:00, daily', indoor: true, tags: ['museum'],
        note: 'Free, quiet gardens and a tasting room that explains what you drank in Longjing.'
      },
      {
        name: 'Xixi Wetland Park', area: 'Xihu', lat: 30.2680, lon: 120.0690,
        duration: 3, ticket: 80, transport: 'Metro Line 5 to Xixi Wetland South, exit A',
        hours: '08:00-17:30, daily', indoor: false, tags: ['nature', 'park'],
        note: 'Boat through the reed channels in the late afternoon when the light softens.'
      },
      {
        name: 'Canal Grand View Park', area: 'Gongshu', lat: 30.3170, lon: 120.1420,
        duration: 2, ticket: 70, transport: 'Metro Line 5 to Canal Square, exit B',
        hours: '09:00-17:00, daily', indoor: false, tags: ['history', 'walk'],
        note: 'Warehouses and temples along the Grand Canal terminus, with a night cruise from the same quay.'
      },
      {
        name: 'Impression West Lake show', area: 'Xihu', lat: 30.2480, lon: 120.1350,
        duration: 1.5, ticket: 260, transport: 'Bus 7 to Yuehu',
        hours: '19:30-21:00, daily', indoor: false, tags: ['evening', 'art'],
        note: 'An outdoor stage on the lake itself; bring a layer because the water cools fast after dark.'
      },
      {
        name: 'Hubin lakeside dinner', area: 'Shangcheng', lat: 30.2510, lon: 120.1620,
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Longxiangqiao, exit C',
        hours: '11:00-22:00, daily', indoor: true, tags: ['food', 'evening'],
        note: 'Book a window table for the 7 pm fountain show; a full Hangzhou meal is about ¥150 each.'
      },
      {
        name: 'China National Silk Museum', area: 'Xihu', lat: 30.2320, lon: 120.1320,
        duration: 1.5, ticket: 0, transport: 'Bus 87 to Silk Museum',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free, with working looms and the best explanation of how the lake paid for itself.'
      },
      {
        name: 'Nine Creeks and Meijiawu', area: 'Xihu', lat: 30.2000, lon: 120.1100,
        duration: 2.5, ticket: 0, transport: 'Bus 4 to Jiuxi',
        hours: '07:00-17:00, daily', indoor: false, tags: ['nature', 'walk'],
        note: 'A shaded stream path under the tea hills, far quieter than the lake on a weekend.'
      }
    ]
  },
  {
    name: 'Xi\'an',
    lat: 34.3416,
    lon: 108.9398,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'City walls, terracotta soldiers and street food.',
    bestSeason: 'March to May, and September to October',
    avgHotel: 340,
    avgFood: 120,
    transitPerDay: 30,
    spots: [
      {
        name: 'Terracotta Army', area: 'Lintong', lat: 34.3850, lon: 109.2780,
        duration: 3.5, ticket: 120, transport: 'Bus 306 from Xi\'an Railway Station, 1 h',
        hours: '08:30-17:00, daily', indoor: true, tags: ['headline', 'museum', 'history', 'morning'],
        note: 'Leave at 7:30 am; Pit 1 is emptiest before 10 and the ticket queue eats an hour after that.'
      },
      {
        name: 'City Wall cycle', area: 'Beilin', lat: 34.2510, lon: 108.9470,
        duration: 2, ticket: 54, transport: 'Metro Line 2 to Yongningmen, exit A1',
        hours: '08:00-22:00, daily', indoor: false, tags: ['view', 'hike'],
        note: 'The full 14 km loop on a rented bike takes about 90 minutes and is the best way to read the city.'
      },
      {
        name: 'Shaanxi History Museum', area: 'Yanta', lat: 34.2220, lon: 108.9500,
        duration: 2.5, ticket: 0, transport: 'Metro Line 2 to Xiaozhai, exit D',
        hours: '09:00-17:30, closed Mon', indoor: true, tags: ['museum', 'morning'],
        note: 'Free tickets need an online booking a day ahead; the Tang gold and silver room is the highlight.'
      },
      {
        name: 'Muslim Quarter', area: 'Lianhu', lat: 34.2650, lon: 108.9430,
        duration: 1.5, ticket: 0, transport: 'Metro Line 2 to Bell Tower, exit C',
        hours: '10:00-22:00, daily', indoor: false, tags: ['food', 'morning', 'evening'],
        note: 'Follow locals into the alleys behind Beiyuanmen; a roujiamo and a bowl of noodles is about ¥30.'
      },
      {
        name: 'Giant Wild Goose Pagoda', area: 'Yanta', lat: 34.2190, lon: 108.9640,
        duration: 2, ticket: 50, transport: 'Metro Line 4 to Dayanta, exit B',
        hours: '08:00-18:00, daily', indoor: true, tags: ['history', 'view'],
        note: 'Climb at the end of the visit for the view straight down the Tang city axis.'
      },
      {
        name: 'Daming Palace ruins park', area: 'Xincheng', lat: 34.2960, lon: 108.9600,
        duration: 2, ticket: 0, transport: 'Metro Line 4 to Daming Palace, exit A',
        hours: '08:00-19:00, daily', indoor: false, tags: ['park', 'history'],
        note: 'Huge lawns over the Tang palace foundations, with a scale model of what stood here.'
      },
      {
        name: 'Xi\'an Museum', area: 'Beilin', lat: 34.2400, lon: 108.9490,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Nanshaomen, exit B',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Quieter than the Shaanxi museum, same free booking page, and the pagoda courtyard is lovely.'
      },
      {
        name: 'Yongxingfang food street', area: 'Beilin', lat: 34.2580, lon: 108.9760,
        duration: 1.5, ticket: 0, transport: 'Metro Line 4 to Wulukou, exit C',
        hours: '10:00-22:00, daily', indoor: false, tags: ['food', 'evening'],
        note: 'Craft snacks and a shadow-puppet stage; cheaper and calmer than the Muslim Quarter at night.'
      },
      {
        name: 'Bell Tower and Drum Tower', area: 'Lianhu', lat: 34.2610, lon: 108.9450,
        duration: 1.5, ticket: 50, transport: 'Metro Line 2 to Bell Tower, exit A',
        hours: '08:30-20:30, daily', indoor: true, tags: ['history', 'evening', 'view'],
        note: 'The joint ticket covers both towers; the lights come on at dusk and the square fills quickly.'
      },
      {
        name: 'Tang Paradise', area: 'Yanta', lat: 34.2110, lon: 108.9700,
        duration: 2, ticket: 120, transport: 'Metro Line 4 to Qujiang Pool, exit B',
        hours: '09:00-22:00, daily', indoor: false, tags: ['evening', 'art', 'family'],
        note: 'A rebuilt Tang garden with a lake show after dark; go for the evening performance, not the lawns.'
      },
      {
        name: 'Datang Everbright City', area: 'Yanta', lat: 34.2160, lon: 108.9660,
        duration: 2, ticket: 0, transport: 'Metro Line 4 to Dayanta, exit B',
        hours: '10:00-23:00, daily', indoor: false, tags: ['walk', 'evening'],
        note: '1.5 km of costumed performers and lit Tang-style buildings, free and best after 8 pm.'
      },
      {
        name: 'Hanyangling Tomb', area: 'Weiyang', lat: 34.4390, lon: 108.9410,
        duration: 3, ticket: 70, transport: 'Metro Line 2 to Weiyang Road, then bus 5',
        hours: '08:30-17:00, daily', indoor: true, tags: ['museum', 'history'],
        note: 'An emperor\'s tomb you walk over under a glass floor, with the figurines still in place.'
      }
    ]
  },
  {
    name: 'Chongqing',
    lat: 29.5630,
    lon: 106.5516,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Vertical streets, hotpot and river fog.',
    bestSeason: 'March to April, and October to November',
    avgHotel: 330,
    avgFood: 130,
    transitPerDay: 30,
    spots: [
      {
        name: 'Hongya Cave', area: 'Yuzhong', lat: 29.5650, lon: 106.5790,
        duration: 1.5, ticket: 0, transport: 'Metro Line 2 to Linjiangmen, exit D',
        hours: '11:00-23:00, daily', indoor: false, tags: ['headline', 'evening', 'view'],
        note: 'Stilted houses stacked eleven floors up the cliff; the view from Qiansimen Bridge is the photo.'
      },
      {
        name: 'Ciqikou old town', area: 'Shapingba', lat: 29.5800, lon: 106.4520,
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Ciqikou, exit D',
        hours: '09:00-22:00, daily', indoor: false, tags: ['walk', 'food', 'morning'],
        note: 'Go before 10 am; after that the lanes are shoulder to shoulder and the snack prices climb.'
      },
      {
        name: 'Three Gorges Museum', area: 'Yuzhong', lat: 29.5600, lon: 106.5520,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Zengjiayan, exit A',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free, and the reservoir exhibit explains the river better than any guidebook.'
      },
      {
        name: 'Eling Park', area: 'Yuzhong', lat: 29.5470, lon: 106.5620,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Jiaochangkou, exit A',
        hours: '06:00-22:00, daily', indoor: false, tags: ['park', 'view', 'morning'],
        note: 'A hilltop garden where the Jialing and Yangtze bend around the peninsula in one view.'
      },
      {
        name: 'Liziba monorail viewpoint', area: 'Yuzhong', lat: 29.5490, lon: 106.5390,
        duration: 1, ticket: 0, transport: 'Metro Line 2 to Liziba, exit B',
        hours: '24 hours, daily', indoor: false, tags: ['view'],
        note: 'Line 2 runs straight through a residential block; the viewing platform is at street level.'
      },
      {
        name: 'Yangtze River cableway', area: 'Yuzhong', lat: 29.5570, lon: 106.5890,
        duration: 1.5, ticket: 30, transport: 'Metro Line 1 to Xiaoshizi, exit 5',
        hours: '07:30-22:30, daily', indoor: false, tags: ['view', 'family'],
        note: 'Cross the river for the skyline, walk the south bank for twenty minutes, then ride back.'
      },
      {
        name: 'Raffles City skydeck', area: 'Chaotianmen', lat: 29.5670, lon: 106.5870,
        duration: 1, ticket: 100, transport: 'Metro Line 6 to Xiaoshizi, exit 4',
        hours: '10:00-22:00, daily', indoor: true, tags: ['view', 'evening'],
        note: 'A glass-floor walkway above the confluence of the two rivers, best at blue hour.'
      },
      {
        name: 'Huangjueping graffiti street', area: 'Jiulongpo', lat: 29.5240, lon: 106.5030,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Yangjiaping, then bus 403',
        hours: '24 hours, daily', indoor: false, tags: ['art'],
        note: 'Eight hundred metres of painted walls around the old art academy, with no entry fee.'
      },
      {
        name: 'Kuixinglou viewpoint', area: 'Yuzhong', lat: 29.5620, lon: 106.5790,
        duration: 1, ticket: 0, transport: 'Metro Line 1 to Xiaoshizi, exit 5',
        hours: '24 hours, daily', indoor: false, tags: ['view', 'evening'],
        note: 'Twenty-four floors of stairs from one street to another, and the classic Hongya Cave frame.'
      },
      {
        name: 'Liangjiang night cruise', area: 'Yuzhong', lat: 29.5680, lon: 106.5850,
        duration: 1.5, ticket: 160, transport: 'Metro Line 6 to Chaotianmen, exit 3',
        hours: '19:00-22:00, daily', indoor: false, tags: ['evening', 'view'],
        note: 'A loop between the two confluences with every bridge lit; the cheapest seats are outdoors.'
      },
      {
        name: 'Jiefangbei hotpot', area: 'Yuzhong', lat: 29.5580, lon: 106.5770,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Linjiangmen, exit A',
        hours: '11:00-02:00, daily', indoor: true, tags: ['food', 'evening'],
        note: 'Order the nine-grid pot, a plate of tripe and the sesame-oil dip; about ¥100 per person.'
      },
      {
        name: 'Nanshan Botanical Garden', area: 'Nan\'an', lat: 29.5100, lon: 106.6100,
        duration: 2.5, ticket: 30, transport: 'Bus 384 to Nanshan',
        hours: '08:00-18:00, daily', indoor: false, tags: ['nature', 'park'],
        note: 'Cool wooded slopes above the city, with the best night view over the peninsula from the road.'
      }
    ]
  },
  {
    name: 'Nanjing',
    lat: 32.0603,
    lon: 118.7969,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Ming walls and plane-tree boulevards.',
    bestSeason: 'Late March to May, and October to November',
    avgHotel: 400,
    avgFood: 150,
    transitPerDay: 28,
    spots: [
      {
        name: 'Sun Yat-sen Mausoleum', area: 'Xuanwu', lat: 32.0640, lon: 118.8480,
        duration: 2.5, ticket: 0, transport: 'Metro Line 2 to Muxuyuan, exit 1 then shuttle bus',
        hours: '08:30-17:00, closed Mon', indoor: false, tags: ['headline', 'history', 'morning'],
        note: 'Free, but the 392 steps are best before 9 am while the terrace is still cool and quiet.'
      },
      {
        name: 'Nanjing Museum', area: 'Xuanwu', lat: 32.0430, lon: 118.8290,
        duration: 2.5, ticket: 0, transport: 'Metro Line 2 to Minggugong, exit 1',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free with a booking; the reconstructed Republic-era street in the basement is unexpectedly fun.'
      },
      {
        name: 'Zhonghua Gate', area: 'Qinhuai', lat: 32.0090, lon: 118.7780,
        duration: 2, ticket: 50, transport: 'Metro Line 1 to Zhonghua Gate, exit 3',
        hours: '08:30-17:30, daily', indoor: false, tags: ['history', 'view'],
        note: 'The Ming city gate has four vaulted barbicans you can walk through and along the top.'
      },
      {
        name: 'Confucius Temple area', area: 'Qinhuai', lat: 32.0230, lon: 118.7880,
        duration: 2, ticket: 30, transport: 'Metro Line 3 to Fuzimiao, exit 2',
        hours: '09:00-22:00, daily', indoor: false, tags: ['history', 'evening', 'food'],
        note: 'Temple, lanes and canal boats in one block; the snack stalls are better than the restaurants.'
      },
      {
        name: 'Xuanwu Lake', area: 'Xuanwu', lat: 32.0740, lon: 118.7950,
        duration: 2.5, ticket: 0, transport: 'Metro Line 1 to Xuanwumen, exit 4',
        hours: '06:00-21:00, daily', indoor: false, tags: ['park', 'morning'],
        note: 'Free island park inside the old wall; rent a bike and loop the five islands in an hour.'
      },
      {
        name: 'Ming Xiaoling Mausoleum', area: 'Xuanwu', lat: 32.0580, lon: 118.8350,
        duration: 2.5, ticket: 70, transport: 'Metro Line 2 to Muxuyuan, exit 1',
        hours: '08:30-17:00, daily', indoor: false, tags: ['headline', 'history', 'walk'],
        note: 'The elephant road and the plum hill on the way down are the reason to come on foot.'
      },
      {
        name: 'Qinhuai River boat ride', area: 'Qinhuai', lat: 32.0220, lon: 118.7870,
        duration: 1, ticket: 80, transport: 'Metro Line 3 to Fuzimiao, exit 2',
        hours: '18:00-22:00, daily', indoor: false, tags: ['evening', 'view'],
        note: 'Lanterns and old bridges from the water; forty minutes covers the lit stretch.'
      },
      {
        name: '1912 block', area: 'Xuanwu', lat: 32.0450, lon: 118.7920,
        duration: 1.5, ticket: 0, transport: 'Metro Line 3 to Daxinggong, exit 5',
        hours: '11:00-24:00, daily', indoor: false, tags: ['nightlife', 'food', 'evening'],
        note: 'Brick buildings from the provisional government era, now bars and restaurants with no cover.'
      },
      {
        name: 'Jiangsu Grand Theatre riverside', area: 'Jianye', lat: 32.0130, lon: 118.7360,
        duration: 1.5, ticket: 0, transport: 'Metro Line 2 to Olympic East, exit 1',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'evening'],
        note: 'Lit concert halls along a quiet boardwalk on the river; a good hour after dinner.'
      },
      {
        name: 'Qingliangshan Park', area: 'Gulou', lat: 32.0560, lon: 118.7640,
        duration: 1.5, ticket: 0, transport: 'Metro Line 4 to Qingliangshan, exit 2',
        hours: '06:00-21:00, daily', indoor: false, tags: ['park', 'temple'],
        note: 'Tang-style gates and wooded paths on a hill, free and almost empty on weekdays.'
      },
      {
        name: 'Presidential Palace', area: 'Xuanwu', lat: 32.0450, lon: 118.7870,
        duration: 2, ticket: 35, transport: 'Metro Line 2 or 3 to Daxinggong, exit 5',
        hours: '08:30-17:00, closed Mon', indoor: true, tags: ['history', 'museum'],
        note: 'The 1940s government offices and a very good garden; thirty-five yuan for two hours indoors.'
      },
      {
        name: 'Laomendong', area: 'Qinhuai', lat: 32.0100, lon: 118.7820,
        duration: 1.5, ticket: 0, transport: 'Metro Line 3 to Wudingmen, exit 2',
        hours: '10:00-22:00, daily', indoor: false, tags: ['walk', 'food'],
        note: 'Rebuilt lanes inside the wall with craft shops and snack stalls, quieter than Fuzimiao.'
      }
    ]
  },
  {
    name: 'Suzhou',
    lat: 31.2989,
    lon: 120.5853,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Classical gardens and canal lanes.',
    bestSeason: 'April to May, and October to November',
    avgHotel: 420,
    avgFood: 160,
    transitPerDay: 25,
    spots: [
      {
        name: 'Humble Administrator\'s Garden', area: 'Gusu', lat: 31.3230, lon: 120.6290,
        duration: 2.5, ticket: 80, transport: 'Metro Line 4 to Beisita, exit 3',
        hours: '07:30-17:30, daily', indoor: false, tags: ['headline', 'garden', 'morning'],
        note: 'The largest classical garden; enter at opening because the corridors narrow fast after 9 am.'
      },
      {
        name: 'Suzhou Museum', area: 'Gusu', lat: 31.3250, lon: 120.6260,
        duration: 2, ticket: 0, transport: 'Metro Line 4 to Beisita, exit 4',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'I. M. Pei\'s last museum, free with an online booking; the light wells are worth the queue.'
      },
      {
        name: 'Pingjiang Road', area: 'Gusu', lat: 31.3220, lon: 120.6340,
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Lindun Road, exit 3',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'evening'],
        note: 'Canal lanes, silk shops and a tiny kunqu theatre; lanterns come on around 6 pm.'
      },
      {
        name: 'Tiger Hill', area: 'Huqiu', lat: 31.3390, lon: 120.5760,
        duration: 2, ticket: 70, transport: 'Bus 1 to Tiger Hill',
        hours: '07:30-17:30, daily', indoor: false, tags: ['history', 'park'],
        note: 'The leaning Thousand-Year Pagoda and a bonsai garden that is older than most cities.'
      },
      {
        name: 'Lion Grove Garden', area: 'Gusu', lat: 31.3280, lon: 120.6280,
        duration: 1.5, ticket: 40, transport: 'Metro Line 4 to Beisita, exit 3',
        hours: '07:30-17:30, daily', indoor: false, tags: ['garden'],
        note: 'A rockery maze built in 1342; forty minutes of climbing through it is plenty.'
      },
      {
        name: 'Shantang Street', area: 'Gusu', lat: 31.3250, lon: 120.5960,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Shantang Street, exit 3',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'evening', 'food'],
        note: 'A canal street towards Tiger Hill with a ¥55 boat ride and the best evening snack stalls.'
      },
      {
        name: 'Suzhou Silk Museum', area: 'Gusu', lat: 31.3290, lon: 120.6180,
        duration: 1.5, ticket: 0, transport: 'Metro Line 4 to Beisita, exit 5',
        hours: '09:00-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free, with working looms and a small shop that is cheaper than the scenic-area silk stalls.'
      },
      {
        name: 'Kunqu opera at the old stage', area: 'Gusu', lat: 31.3180, lon: 120.6320,
        duration: 1.5, ticket: 80, transport: 'Metro Line 1 to Lindun Road, exit 3',
        hours: '19:30-21:00, daily', indoor: true, tags: ['evening', 'art'],
        note: 'Short excerpts with an English synopsis; the subtitles make the 600-year-old form readable.'
      },
      {
        name: 'Jinji Lake', area: 'Suzhou Industrial Park', lat: 31.3170, lon: 120.7000,
        duration: 1, ticket: 0, transport: 'Metro Line 1 to Culture and Expo Centre, exit 3',
        hours: '19:30-20:30, daily', indoor: false, tags: ['evening', 'view'],
        note: 'Skyline and fountain show over the lake on the new side of town, free and never crowded.'
      },
      {
        name: 'Zhouzhuang water town', area: 'Kunshan', lat: 31.1140, lon: 120.8490,
        duration: 4, ticket: 100, transport: 'Bus from Suzhou South Station, 1 h',
        hours: '08:00-21:00, daily', indoor: false, tags: ['walk', 'history'],
        note: 'Calmer after 3 pm when the coach groups leave, and the canals are lit for the evening.'
      },
      {
        name: 'Guanqian Street', area: 'Gusu', lat: 31.3130, lon: 120.6180,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Leqiao, exit 4',
        hours: '09:00-22:00, daily', indoor: false, tags: ['food', 'shopping'],
        note: 'Sweet-and-sour squirrel fish and a bowl of Suzhou noodles for about ¥90 per person.'
      },
      {
        name: 'Panmen Gate', area: 'Gusu', lat: 31.2890, lon: 120.6040,
        duration: 1.5, ticket: 40, transport: 'Metro Line 4 to Tuanjieqiao, exit 3',
        hours: '08:00-21:00, daily', indoor: false, tags: ['history', 'view'],
        note: 'A water gate, land gate and pagoda in one corner of the old wall, open late.'
      }
    ]
  },
  {
    name: 'Qingdao',
    lat: 36.0671,
    lon: 120.3826,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Beaches and German-era brick streets.',
    bestSeason: 'June to early July, and September to October',
    avgHotel: 380,
    avgFood: 150,
    transitPerDay: 28,
    spots: [
      {
        name: 'Zhanqiao Pier', area: 'Shinan', lat: 36.0620, lon: 120.3180,
        duration: 1.5, ticket: 0, transport: 'Metro Line 3 to Qingdao Station, exit B',
        hours: '24 hours, daily', indoor: false, tags: ['headline', 'view', 'morning'],
        note: 'Walk the pier at sunrise when the octagonal pavilion has no queue at all.'
      },
      {
        name: 'Badaguan villas', area: 'Shinan', lat: 36.0520, lon: 120.3480,
        duration: 2, ticket: 20, transport: 'Metro Line 3 to Taipingjiao Park, exit A',
        hours: '08:00-18:00, daily', indoor: false, tags: ['walk', 'history', 'morning'],
        note: 'Eight streets of German-era villas under plane trees, with a small combined ticket for three houses.'
      },
      {
        name: 'St. Michael\'s Cathedral', area: 'Shinan', lat: 36.0640, lon: 120.3220,
        duration: 1, ticket: 10, transport: 'Metro Line 1 to Zhongshan Road, exit B',
        hours: '08:00-17:00, daily', indoor: true, tags: ['history'],
        note: 'Ten yuan to go in, and the square outside is the city\'s most photographed spot before 9 am.'
      },
      {
        name: 'Qingdao Beer Museum', area: 'Shibei', lat: 36.0790, lon: 120.3540,
        duration: 1.5, ticket: 60, transport: 'Metro Line 2 to Taidong, exit A',
        hours: '08:30-17:30, daily', indoor: true, tags: ['museum', 'food'],
        note: 'The 1903 brewhouse still runs; the ticket includes two small samples at the end.'
      },
      {
        name: 'No.1 Bathing Beach', area: 'Shinan', lat: 36.0560, lon: 120.3420,
        duration: 2.5, ticket: 0, transport: 'Metro Line 3 to Huiquan Square, exit A',
        hours: '24 hours, daily', indoor: false, tags: ['nature', 'park'],
        note: 'The calmest water is at the west end, and the changing rooms cost the same as anywhere else.'
      },
      {
        name: 'Signal Hill Park', area: 'Shinan', lat: 36.0670, lon: 120.3200,
        duration: 1, ticket: 15, transport: 'Metro Line 3 to Qingdao Station, exit A',
        hours: '07:00-19:00, daily', indoor: false, tags: ['view', 'morning'],
        note: 'Three red domes and the only 360-degree view over the whole old town.'
      },
      {
        name: 'Xiaoyushan Park', area: 'Shinan', lat: 36.0610, lon: 120.3360,
        duration: 1, ticket: 15, transport: 'Metro Line 3 to Renmin Huitang, exit B',
        hours: '07:00-18:30, daily', indoor: false, tags: ['view'],
        note: 'A short climb to the classic red-roof panorama over the bay and the old villas.'
      },
      {
        name: 'May Fourth Square', area: 'Shinan', lat: 36.0620, lon: 120.3840,
        duration: 1, ticket: 0, transport: 'Metro Line 2 or 3 to May Fourth Square, exit C',
        hours: '24 hours, daily', indoor: false, tags: ['evening', 'view'],
        note: 'The waterfront skyline show usually runs around 7:30 pm and the square never charges.'
      },
      {
        name: 'Olympic Sailing Centre', area: 'Shinan', lat: 36.0560, lon: 120.3920,
        duration: 1.5, ticket: 0, transport: 'Metro Line 2 to May Fourth Square, exit C then walk',
        hours: '24 hours, daily', indoor: false, tags: ['walk', 'evening'],
        note: 'Boats, bars and a steady sea breeze on the 2008 marina; bring a layer after sunset.'
      },
      {
        name: 'Taidong seafood and beer', area: 'Shibei', lat: 36.0780, lon: 120.3590,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Taidong, exit B',
        hours: '11:00-24:00, daily', indoor: true, tags: ['food', 'evening'],
        note: 'Clams, squid and a jug of the local brew for about ¥120 per person; draft beer in a bag is the tradition.'
      },
      {
        name: 'Shilaoren Beach', area: 'Laoshan', lat: 36.0930, lon: 120.4640,
        duration: 2.5, ticket: 0, transport: 'Metro Line 2 to Shilaoren, exit B',
        hours: '24 hours, daily', indoor: false, tags: ['nature'],
        note: 'Wide sand and fewer people than the city beaches, with a boardwalk along the top.'
      },
      {
        name: 'Laoshan and Taiqing Palace', area: 'Laoshan', lat: 36.1300, lon: 120.6400,
        duration: 4, ticket: 100, transport: 'Bus 304 from Qingdao Station, 1.5 h',
        hours: '07:00-17:30, daily', indoor: false, tags: ['hike', 'nature', 'temple'],
        note: 'A granite mountain with a Taoist temple at the foot of the sea cliff; the bus ride eats the morning.'
      }
    ]
  },
  {
    name: 'Xiamen',
    lat: 24.4798,
    lon: 118.0894,
    timezone: 'Asia/Shanghai',
    currency: 'CNY',
    tagline: 'Seaside lanes and slow bicycle rides.',
    bestSeason: 'March to June, and October to December',
    avgHotel: 400,
    avgFood: 150,
    transitPerDay: 28,
    spots: [
      {
        name: 'Gulangyu Island', area: 'Siming', lat: 24.4470, lon: 118.0670,
        duration: 4, ticket: 35, transport: 'Metro Line 1 to Zhenhai Road, then ferry from Xiamen ferry terminal',
        hours: '08:00-18:00, daily', indoor: false, tags: ['headline', 'walk', 'morning', 'history'],
        note: 'Book the ferry a day ahead with your passport; the 8 am boat is the quietest of the day.'
      },
      {
        name: 'Nanputuo Temple', area: 'Siming', lat: 24.4460, lon: 118.0890,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Zhongshan Park, exit 3 then walk',
        hours: '05:00-18:00, daily', indoor: false, tags: ['temple', 'morning'],
        note: 'Free, with a vegetarian lunch hall that opens at 11 am and a hill path behind the halls.'
      },
      {
        name: 'Huandao Road cycle', area: 'Siming', lat: 24.4350, lon: 118.1230,
        duration: 2.5, ticket: 0, transport: 'Metro Line 2 to Software Park, exit A',
        hours: '24 hours, daily', indoor: false, tags: ['nature', 'park'],
        note: 'A coastal path with beach stops and a steady sea breeze; bike hire is about ¥20 an hour.'
      },
      {
        name: 'Shapowei old harbour', area: 'Siming', lat: 24.4520, lon: 118.0800,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Zhenhai Road, exit A',
        hours: '10:00-22:00, daily', indoor: false, tags: ['walk', 'food', 'evening'],
        note: 'Fishing boats, coffee shops and a small art market on the old quay.'
      },
      {
        name: 'Xiamen University and Furong Tunnel', area: 'Siming', lat: 24.4380, lon: 118.0960,
        duration: 2, ticket: 0, transport: 'Metro Line 1 to Xiada, exit 1',
        hours: '08:00-18:00, daily', indoor: true, tags: ['walk', 'art'],
        note: 'Campus entry needs an online booking with your passport; the student-painted tunnel is free.'
      },
      {
        name: 'Jimei School Village', area: 'Jimei', lat: 24.5720, lon: 118.0980,
        duration: 2, ticket: 30, transport: 'Metro Line 1 to Jimei, exit 2',
        hours: '08:00-17:30, daily', indoor: false, tags: ['history', 'walk'],
        note: 'Tan Kah Kee\'s stone school buildings along the bay, with a memorial hall on the water.'
      },
      {
        name: 'Xiamen Botanical Garden', area: 'Siming', lat: 24.4570, lon: 118.1140,
        duration: 2.5, ticket: 40, transport: 'Metro Line 1 to Xiamen Railway Station, then bus 87',
        hours: '06:30-18:00, daily', indoor: false, tags: ['nature', 'park'],
        note: 'The rainforest mist hall is the reason to come; the hill trails behind it are almost empty.'
      },
      {
        name: 'Zhongshan Road', area: 'Siming', lat: 24.4540, lon: 118.0840,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Zhenhai Road, exit B',
        hours: '09:00-22:00, daily', indoor: false, tags: ['shopping', 'food', 'evening'],
        note: 'Arcaded shophouses with peanut soup and tea shops; walk one block off the main street for prices.'
      },
      {
        name: 'Zengcuoan art village', area: 'Siming', lat: 24.4300, lon: 118.1340,
        duration: 2, ticket: 0, transport: 'Metro Line 2 to Zengcuoan, exit B',
        hours: '10:00-23:00, daily', indoor: false, tags: ['food', 'evening', 'art'],
        note: 'Beachside lanes of small restaurants and studios; the seafood is cheaper than Shapowei.'
      },
      {
        name: 'Overseas Chinese Museum', area: 'Siming', lat: 24.4520, lon: 118.1010,
        duration: 1.5, ticket: 0, transport: 'Metro Line 1 to Zhongshan Park, exit 1',
        hours: '09:30-17:00, closed Mon', indoor: true, tags: ['museum'],
        note: 'Free, and the emigration story explains why half of Southeast Asia looks the way it does.'
      },
      {
        name: 'Wuyuanwan Wetland', area: 'Huli', lat: 24.5280, lon: 118.1720,
        duration: 1.5, ticket: 0, transport: 'Metro Line 2 to Wuyuanwan, exit 3',
        hours: '24 hours, daily', indoor: false, tags: ['park', 'evening'],
        note: 'Mangrove boardwalks and lit bridges over the bay; a good hour after dinner.'
      },
      {
        name: 'Tianzhu Mountain', area: 'Haicang', lat: 24.5090, lon: 118.0430,
        duration: 3, ticket: 25, transport: 'Metro Line 2 to Tianzhu Mountain, exit 1',
        hours: '07:00-18:00, daily', indoor: false, tags: ['hike', 'nature'],
        note: 'Forest trails and a lake above the city; the cable car saves an hour on a hot day.'
      }
    ]
  }
];

const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');

/** Look a city up by name, tolerating case, spacing and apostrophes ("Xi'an" / "xian"). */
export function findCity(name) {
  const key = normalize(name);
  if (!key) return null;
  return CITIES.find((city) => normalize(city.name) === key) || null;
}

/** All supported city names, in the order they are listed above. */
export function cityNames() {
  return CITIES.map((city) => city.name);
}
