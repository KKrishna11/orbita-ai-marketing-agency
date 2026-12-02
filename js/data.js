/* Orbita AI - static data. Edit prices here. */
window.ORBITA = {
  brand: 'Orbita',
  currency: '$',
  yearlyDiscount: 0.15,      // extra off when billed yearly
  bundleDiscount: 0.05,      // 5% off when 3 or more plans are selected
  bundleMin: 3,
  plans: [
    { id:'seo',   letter:'A', name:'SEO, GEO & AEO Suite', price:10, live:true,  icon:'search',  tag:'Selected by default',
      short:'Real website audit: tags, alt text, speed, tracking, DNS, schema, AI-search readiness.',
      features:['Unlimited page crawl and audit','Meta tag, heading and alt tag checker','Google tag, Meta pixel and TikTok pixel detection','Speed check and image compression tool','GEO and AEO readiness score','DNS, SPF, DMARC lookup','Keyword analysis and fix list'] },
    { id:'leads', letter:'B', name:'Lead Ads (Meta + Google)', price:20, live:false, icon:'target', tag:'',
      short:'Run lead ads on Meta and Google from one place.',
      features:['Meta and Google lead campaigns','Ad account ID and Meta pixel connect','Lead form builder','Daily budget controls'] },
    { id:'msg',   letter:'C', name:'WhatsApp, RCS & SMS Broadcast', price:25, live:false, icon:'chat', tag:'Price assumed',
      short:'Template approval, segments, campaigns with RCS and SMS fallback.',
      features:['WhatsApp template builder with approval flow','RCS preview and retry','SMS sender ID','Target segments and campaign retry'] },
    { id:'ads',   letter:'D', name:'Ads Manager', price:30, live:false, icon:'chart', tag:'',
      short:'Track spend per platform, ROAS and your own tracking links.',
      features:['Spend tracking for Meta, Google, TikTok','ROAS per platform','UTM builder and pixel snippets','Own ad tracking system'] },
    { id:'video', letter:'E', name:'AI Video Maker', price:30, live:false, icon:'video', tag:'',
      short:'Generate short video ads from a prompt.',
      features:['Prompt to storyboard','Aspect ratios for Reels, Shorts, Feed','Voice and style options'] },
    { id:'image', letter:'F', name:'AI Image Maker', price:40, live:false, icon:'image', tag:'',
      short:'Generate ad creatives and product images.',
      features:['Prompt to image','Size presets for each ad platform','Style presets'] },
    { id:'kiosk', letter:'G', name:'Kiosk Management', price:40, live:true, icon:'kiosk', tag:'Working logic',
      short:'Register devices and lock or unlock them with a PIN.',
      features:['Device name, device ID and account ID','Lock and unlock with PIN','Lock schedule and activity log'] }
  ],
  support: { id:'support', name:'Customer Support', note:'Included with every plan' },
  types: [
    {id:'ecom',name:'Ecommerce product',icon:'bag',hint:'Online store, D2C brand'},
    {id:'service',name:'Service product',icon:'wrench',hint:'Salons, clinics, repair, local services'},
    {id:'software',name:'Custom software',icon:'code',hint:'Agencies, SaaS, dev shops'},
    {id:'edu',name:'Education',icon:'cap',hint:'Schools, academies, coaching'},
    {id:'enterprise',name:'Enterprise',icon:'building',hint:'B2B, large teams'},
    {id:'travel',name:'Travel',icon:'plane',hint:'Tours, hotels, visas'},
    {id:'agency',name:'Marketing agency',icon:'megaphone',hint:'Resellers and white label'},
    {id:'finance',name:'Finance',icon:'coin',hint:'Loans, insurance, wealth'},
    {id:'health',name:'Healthcare and wellness',icon:'heart',hint:'Clinics, gyms, spas'},
    {id:'real',name:'Real estate',icon:'home',hint:'Brokers, builders, rentals'},
    {id:'food',name:'Restaurants and food',icon:'food',hint:'Cafes, cloud kitchens'},
    {id:'nonprofit',name:'Non-profit',icon:'leaf',hint:'NGOs, communities'},
    {id:'other',name:'Something else',icon:'dots',hint:'Tell us in the next step'}
  ],
  goals: ['Get more leads','Sell more online','Rank higher on Google','Show up in AI answers (ChatGPT, Gemini)','Grow Instagram and social','Bring walk-ins to my store','Re-engage old customers','Launch a new product'],
  channels: [
    {id:'instagram',label:'Instagram handle',ph:'@yourbrand'},
    {id:'website',label:'Website',ph:'https://yourbusiness.com'},
    {id:'facebook',label:'Facebook page',ph:'facebook.com/yourpage'},
    {id:'linkedin',label:'LinkedIn page',ph:'linkedin.com/company/yourco'},
    {id:'tiktok',label:'TikTok handle',ph:'@yourbrand'},
    {id:'youtube',label:'YouTube channel',ph:'youtube.com/@yourchannel'},
    {id:'x',label:'X (Twitter) handle',ph:'@yourbrand'}
  ]
};
