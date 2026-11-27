export type Locale = 'zh' | 'en';

export function resolveLocale(globals?: Record<string, unknown>): Locale {
  return globals?.locale === 'en' ? 'en' : 'zh';
}

export const PREVIEW_TEXT = {
  zh: {
    play: '播放',
    pause: '暂停',
    speedTitle: '播放倍速',
    timePrefix: '时间 ',
    stage: {
      lines: [
        { show: '不带要求的请求，[1.01]倍的温柔，\n“这已经近于[祈祷]了。”', section: 'prayer' },
        { show: '放下心魔与强求，\n走向微亮的前路。', section: 'dawn' },
      ],
      source: {
        tag: '#limbo-kit#',
        title: 'Monorepo 五层舞台壳与字幕系统演示',
        url: 'https://github.com/limbo-kit/stage',
      },
      chapterTitles: {
        prayer: '01 · 不带要求的请求',
        dawn: '02 · 解开绞索的轻松',
      },
      labels: [
        ['ask', '不带要求的请求', 'em'],
        ['grace', '允许被说出 · 已是恩德', 'em lg'],
      ] as Array<[string, string, string]>,
    },
  },
  en: {
    play: 'Play',
    pause: 'Pause',
    speedTitle: 'Playback Speed',
    timePrefix: 't = ',
    stage: {
      lines: [
        {
          show: 'A quiet wish without demand, [1.01]x grace,\n“This is already close to [prayer].”',
          section: 'prayer',
        },
        {
          show: 'Let go of suspicion and force,\nstep into the gentle dawn ahead.',
          section: 'dawn',
        },
      ],
      source: {
        tag: '#limbo-kit#',
        title: 'Monorepo 5-Layer Stage & Subtitle System Demo',
        url: 'https://github.com/limbo-kit/stage',
      },
      chapterTitles: {
        prayer: '01 · A Wish Without Demand',
        dawn: '02 · Untying the Noose',
      },
      labels: [
        ['ask', 'A Wish Without Demand', 'em'],
        ['grace', 'Allowed to Be Spoken · Already Grace', 'em lg'],
      ] as Array<[string, string, string]>,
    },
  },
} as const;

/**
 * Bidirectional [English, Chinese] dictionary for Storybook Manager chrome,
 * sidebar groups, story titles, Controls categories, field names, and select options.
 */
export const MANAGER_DICT: ReadonlyArray<readonly [en: string, zh: string]> = [
  // Brand & title
  ['Limbo Kit Studio', 'Limbo Kit 资产预览台'],

  // Toolbar & Backgrounds
  ['Language', '语言'],
  ['Dark Limbo', '暗夜 Limbo'],
  ['Slate', '深灰青 Slate'],

  // Storybook Manager UI
  ['Canvas', '画布'],
  ['Docs', '文档'],
  ['Controls', '参数面板'],
  ['Actions', '事件日志'],
  ['Interactions', '交互测试'],
  ['Reset controls', '重置参数'],
  ['Name', '参数名'],
  ['Description', '说明'],
  ['Default', '默认值'],
  ['Control', '控制'],
  ['Set string', '输入文本'],
  ['Set number', '输入数值'],
  ['Set boolean', '切换开关'],
  ['Choose option...', '请选择...'],
  ['Find components', '搜索资产 / 故事'],
  ['Type to find...', '输入关键词搜索...'],
  ['Search for components', '搜索资产或故事'],
  ['No controls', '当前故事无参数'],
  ['Shortcuts', '快捷键'],
  ['Settings', '设置'],
  ['About your Storybook', '关于 Storybook'],
  ['Go full screen', '全屏预览'],
  ['Exit full screen', '退出全屏'],
  ['Zoom in', '放大画布'],
  ['Zoom out', '缩小画布'],
  ['Reset zoom', '重置缩放'],
  ['Open canvas in new tab', '在新标签页打开'],
  ['Copy canvas link', '复制画布链接'],
  ['Apply a background to the preview', '切换预览背景'],
  ['Change language', '切换语言'],
  ['Show addons', '显示插件面板'],
  ['Hide addons', '隐藏插件面板'],
  ['Change addons orientation', '切换插件面板方向'],
  ['Collapse all', '全部折叠'],
  ['Expand all', '全部展开'],

  // Sidebar top-level categories & subgroups
  ['Env', '环境'],
  ['Weather', '天气'],
  ['Characters', '角色'],
  ['Props', '道具'],
  ['Stage', '舞台'],
  ['Atmosphere & Terrain', '大气与地形'],
  ['Limbo Weather', '天气系统'],
  ['Limbo Cast', '角色阵容'],
  ['Hazards', '危机与机关'],
  ['Lights, Objects & FX', '光源、器物与特效'],
  ['Full Stage Demo', '完整舞台演示'],

  // Individual Story names
  ['History River & Dawn', '历史长河与暖晨'],
  ['Tyndall Boat on Lake', '丁达尔湖面孤舟'],
  ['Misty Sea & Cliff', '迷雾大海与悬崖'],
  ['Terrain & Ridge Presets', '地形与远山预设'],
  ['Tyndall Hanging Platform', '丁达尔悬空平台'],
  ['All Weather Playground', '全天气混合联调'],
  ['Rain & Thunderstorm', '暴雨与雷电'],
  ['Snow & Blizzard', '大雪与暴风雪'],
  ['Gale Wind', '强风与落叶'],
  ['Earthquake Tremor', '地震与裂隙'],
  ['Interactive Character', '交互式角色调参'],
  ['Little Girl', '小女孩'],
  ['Teen Boy', '大男孩'],
  ['Teen Girl', '大女孩'],
  ['Elder', '长辈 / 父亲'],
  ['Cast Lineup (5)', '全员五人阵容'],
  ['Hazards Gallery', '危机机关图鉴'],
  ['Lights & Hope', '光源与希望'],
  ['Objects & Metaphors', '器物与隐喻'],
  ['FX Showcase', '动态特效'],
  ['MotionHarness Stage', 'MotionHarness 五层舞台'],

  // Controls categories
  ['Atmosphere', '大气光影'],
  ['Tyndall Rays', '丁达尔体积光'],
  ['Terrain Presets', '地形预设'],
  ['Terrain & Water', '地形与水面'],
  ['Sea & Lake', '海洋与湖泊'],
  ['Precipitation', '雨雪降水'],
  ['Wind & Lightning', '刮风与闪电'],
  ['Earthquake', '地震特效'],
  ['Character & Outfit', '角色与外观'],
  ['Gait & Posture', '步态与姿态'],
  ['Eyes & Glow', '眼神与轮廓'],
  ['Attachments', '可插拔挂件'],
  ['Debug', '调试辅助'],
  ['Hazard Params', '危机机关参数'],

  // Controls fields: Env
  ['Warmth (warm)', '暖色调 (warm)'],
  ['Fog Density (fog)', '雾气浓度 (fog)'],
  ['Light Shafts (shafts)', '体积光束 (shafts)'],
  ['Built-in Rain (rain)', '内置细雨 (rain)'],
  ['Brightness (brightness)', '整体亮度 (brightness)'],
  ['Tree Pillars (trees)', '远景树柱 (trees)'],
  ['Backlight (backlight)', '中心逆光 (backlight)'],
  ['Foreground Silhouette (fgSilhouette)', '前景剪影 (fgSilhouette)'],
  ['Cool Cyan (coolCyan)', '冷青氛围 (coolCyan)'],
  ['Ground Grass (grass)', '地面草丛 (grass)'],
  ['Horizon Rim Light (rimLight)', '地平轮廓光 (rimLight)'],
  ['History River (showRiver)', '显示历史长河 (showRiver)'],
  ['Tyndall Intensity (intensity)', '丁达尔光强 (intensity)'],
  ['Tyndall Angle (angle)', '丁达尔角度 (angle)'],
  ['Beam Spread (spread)', '光束张角 (spread)'],
  ['Ray Count (rayCount)', '光柱层数 (rayCount)'],
  ['Shadow Contrast (shadowContrast)', '暗部压差 (shadowContrast)'],
  ['Terrain Preset (preset)', '地形预设 (preset)'],
  ['Ridge Layers (ridgeLayers)', '远山层数 (ridgeLayers)'],
  ['Water Mode (waterMode)', '水域模式 (waterMode)'],
  ['Lake Ripples (ripples)', '湖面波纹 (ripples)'],
  ['Sea Swell (swell)', '海浪起伏 (swell)'],
  ['Plain (plain)', '荒原平地 (plain)'],
  ['Hills (hills)', '连绵丘陵 (hills)'],
  ['Cliff (cliff)', '海岸悬崖 (cliff)'],
  ['Valley (valley)', '低洼山谷 (valley)'],
  ['Slope Up (slopeUp)', '上坡 (slopeUp)'],
  ['Slope Down (slopeDown)', '下坡 (slopeDown)'],
  ['None (none)', '无水域 (none)'],
  ['Lake (lake)', '静谧湖泊 (lake)'],
  ['Sea (sea)', '起伏大海 (sea)'],

  // Controls fields: Weather
  ['Rain Intensity (rain)', '降雨强度 (rain)'],
  ['Snow Intensity (snow)', '降雪强度 (snow)'],
  ['Blizzard Factor (blizzard)', '暴风雪程度 (blizzard)'],
  ['Snow Ground Rim (snowCover)', '地面积雪轮廓 (snowCover)'],
  ['Wind Strength (wind)', '风力强度 (wind)'],
  ['Wind Direction (windDir)', '风向 (windDir)'],
  ['Enable Lightning (lightning)', '开启闪电 (lightning)'],
  ['Lightning Interval (interval)', '闪电间隔秒数 (interval)'],
  ['Earthquake Intensity (earthquake)', '地震烈度 (earthquake)'],
  ['Ground Cracks (groundCracks)', '地面裂隙 (groundCracks)'],
  ['Ambient Warmth (warm)', '环境暖度 (warm)'],
  ['Blow Left (-1)', '向左吹 (-1)'],
  ['Blow Right (1)', '向右吹 (1)'],

  // Controls fields: Characters
  ['Character (character)', '角色选择 (character)'],
  ['Walking (walking)', '自动行走 (walking)'],
  ['Run Weight (run)', '奔跑权重 (run)'],
  ['Facing (dir)', '朝向 (dir)'],
  ['Lean Angle (lean)', '前倾角度 (lean)'],
  ['Head Bow (headBow)', '低头 (headBow)'],
  ['Look Up (lookUp)', '抬头仰望 (lookUp)'],
  ['Sit (sit)', '坐姿 (sit)'],
  ['Crouch (crouch)', '蹲伏 (crouch)'],
  ['Push Box (push)', '推箱子动作 (push)'],
  ['Jump (jump)', '跳跃滞空 (jump)'],
  ['Tired [Elder] (tired)', '疲惫佝偻 [长辈] (tired)'],
  ['Hair Style [Girl] (girlHairStyle)', '发型 [小女孩] (girlHairStyle)'],
  ['Headscarf [Girl] (headscarf)', '头巾 [小女孩] (headscarf)'],
  ['Hoodie Collar [TeenBoy] (hoodie)', '连帽领 [大男孩] (hoodie)'],
  ['Backpack [TeenBoy] (backpack)', '双肩包 [大男孩] (backpack)'],
  ['Hair Style [TeenGirl] (hairStyle)', '发型 [大女孩] (hairStyle)'],
  ['Scarf [TeenGirl] (scarf)', '围巾 [大女孩] (scarf)'],
  ['Hair Style [Elder] (elderHairStyle)', '发型 [长辈] (elderHairStyle)'],
  ['Beard [Elder] (beard)', '胡须 [长辈] (beard)'],
  ['Coat Collar [Elder] (coatCollar)', '风衣立领 [长辈] (coatCollar)'],
  ['Walking Cane [Elder] (cane)', '拐杖 [长辈] (cane)'],
  ['Eye Smile (eyeSmile)', '微笑弯眼 (eyeSmile)'],
  ['Eye Wide (eyeWide)', '惊愕睁大 (eyeWide)'],
  ['Eye Blink (eyeBlink)', '眨眼 (eyeBlink)'],
  ['Eye Dim (eyeDim)', '眼神黯淡 (eyeDim)'],
  ['Eye Beam (eyeBeam)', '目光光束 (eyeBeam)'],
  ['Eye Angry (eyeAngry)', '敌意斜眼 (eyeAngry)'],
  ['Head Rim Glow (rimGlow)', '头部逆光 (rimGlow)'],
  ['Outline Glow (outlineGlow)', '轮廓描边光 (outlineGlow)'],
  ['Arm Pose Override (armPose)', '手臂姿态覆盖 (armPose)'],
  ['Hand Attachment (hand)', '手持挂件 (hand)'],
  ['Head Attachment (headWear)', '头部穿戴 (headWear)'],
  ['Back Attachment (backAura)', '背部氛围 (backAura)'],
  ['Debug Anchors (debugAnchors)', '显示骨骼锚点 (debugAnchors)'],

  // Select option labels: Characters
  ['Boy', '小男孩 (Boy)'],
  ['Girl', '小女孩 (Girl)'],
  ['Teen Boy', '大男孩 (TeenBoy)'],
  ['Teen Girl', '大女孩 (TeenGirl)'],
  ['Elder / Father', '长辈 / 父亲 (Elder)'],
  ['Face Right (1)', '向右 (1)'],
  ['Face Left (-1)', '向左 (-1)'],
  ['Single Ponytail (ponytail)', '单马尾 (ponytail)'],
  ['Twin Tails (twintails)', '双马尾 (twintails)'],
  ['Modern Bob (bob)', '现代波波头 (bob)'],
  ['Long Hair (long)', '及腰长发 (long)'],
  ['Ponytail (ponytail)', '高马尾 (ponytail)'],
  ['Neat Short (short)', '沉稳短发 (short)'],
  ['Weathered Swept (swept)', '沧桑背头 (swept)'],
  ['Classic Hat (hat)', '经典礼帽 (hat)'],
  ['Auto (auto)', '自动推断 (auto)'],
  ['Swing (swing)', '自然摆臂 (swing)'],
  ['Push (push)', '推物体 (push)'],
  ['Crouch (crouch)', '抱膝蹲 (crouch)'],
  ['Jump (jump)', '跳跃举臂 (jump)'],
  ['Reach (reach)', '伸手够物 (reach)'],
  ['Open Hands (openHands)', '摊开双手 (openHands)'],
  ['Hold Front (holdFront)', '身前持物 (holdFront)'],
  ['Hold Low (holdLow)', '低垂拎物 (holdLow)'],
  ['Hold Up (holdUp)', '高举火把 (holdUp)'],
  ['Untie (untie)', '伸手解索 (untie)'],
  ['None (none)', '无 (none)'],
  ['Orb (orb)', '微光球 (orb)'],
  ['Torch (torch)', '火把 (torch)'],
  ['Knife (knife)', '利刃 (knife)'],
  ['Gold (gold)', '金块 (gold)'],
  ['Lantern Book (lanternBook)', '发光书 (lanternBook)'],
  ['Satchel (satchel)', '提包 (satchel)'],
  ['Chef Pan (chefPan)', '平底锅 (chefPan)'],
  ['Crown (crown)', '王冠 (crown)'],
  ['Parasite (parasite)', '脑虫 (parasite)'],
  ['Chef Hat (chefHat)', '厨师帽 (chefHat)'],
  ['Heavy Cloak (cloak)', '重披风 (cloak)'],
  ['Enemy Aura (enemyAura)', '敌意尖刺 (enemyAura)'],
  ['Shadow Demon (shadowDemon)', '心魔触手 (shadowDemon)'],

  // Controls fields: Hazards
  ['Untie Noose (untieP)', '解开绞索进度 (untieP)'],
  ['Bear Trap Open (trapOpen)', '捕兽夹张开度 (trapOpen)'],
  ['Iron Gate Close (gateCloseP)', '铁闸下落度 (gateCloseP)'],
  ['Tendril Grow (tendrilGrow)', '暗影触须生长 (tendrilGrow)'],
  ['Tendril Cleanse (tendrilCleanse)', '触须净化消散 (tendrilCleanse)'],
  ['Spike Rise (spikeRise)', '尖刺路障升起 (spikeRise)'],
  ['Bramble Tangle (brambleTangle)', '荆棘纠缠度 (brambleTangle)'],
  ['Predatory Eyes (predatoryEyes)', '监视眼敌意度 (predatoryEyes)'],
];

export interface Translator {
  translate(raw: string, locale: Locale): string | null;
}

export function createTranslator(
  dict: ReadonlyArray<readonly [en: string, zh: string]> = MANAGER_DICT,
): Translator {
  const enToZh = new Map<string, string>();
  const zhToEn = new Map<string, string>();
  for (const [en, zh] of dict) {
    enToZh.set(en, zh);
    zhToEn.set(zh, en);
  }

  return {
    translate(raw: string, locale: Locale): string | null {
      const trimmed = raw.trim();
      if (!trimmed) return null;
      const map = locale === 'zh' ? enToZh : zhToEn;
      const translated = map.get(trimmed);
      if (!translated || translated === trimmed) return null;
      const idx = raw.indexOf(trimmed);
      const lead = raw.slice(0, idx);
      const tail = raw.slice(idx + trimmed.length);
      return `${lead}${translated}${tail}`;
    },
  };
}
