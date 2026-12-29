(function(){
"use strict";
var SW_SRC=(document.currentScript||{}).src||"";
var TRACKS={
 signals:{name:"الإشارات والاتصالات",ic:"📡",home:"signals.html",desc:"من الموجة حتى تمييز الإشارة على الشلال وبناء محطة استقبال",nav:[
 {part:"القسم الأول: الأساسيات",items:[["01","chapters/01-wave.html","الإشارة والموجة"],["02","chapters/02-decibel.html","الديسيبل"],["03","chapters/03-fourier.html","الزمن والتردد: فورييه"],["04","chapters/04-spectrum.html","قراءة الطيف والشلال"],["05","chapters/05-noise.html","الضجيج ونسبة الإشارة للضجيج"],["06","chapters/06-sampling.html","أخذ العينات والانطواء"],["07","chapters/07-iq.html","التمثيل العقدي"],["08","chapters/08-mixing.html","الخلط وتحويل التردد"],["09","chapters/09-filters.html","الفلاتر"]]},
 {part:"القسم الثاني: الانتشار والهوائيات",items:[["10","chapters/10-radiation.html","كيف تتولد الموجة وتنبث"],["11","chapters/11-propagation.html","الانتشار وميزانية الوصلة"],["12","chapters/12-antennas.html","الهوائيات"]]},
 {part:"القسم الثالث: التعديل",items:[["13","chapters/13-carrier.html","الحامل وعرض الحزمة"],["14","chapters/14-analog.html","التعديل التماثلي"],["15","chapters/15-digital.html","التعديل الرقمي"],["16","chapters/16-ofdm-spread.html","تعدد الحوامل والطيف المنتشر"],["17","chapters/17-compare.html","أي تعديل أقوى؟"],["18","chapters/18-access.html","تقاسم القناة"]]},
 {part:"القسم الرابع: الترميز والتشفير",items:[["19","chapters/19-coding.html","الترميز وتصحيح الأخطاء والتشفير"]]},
 {part:"القسم الخامس: سلسلة الاستقبال",items:[["20","chapters/20-chain.html","من الهوائي إلى الصورة"]]},
 {part:"القسم السادس: الحزم والاكتشاف",items:[["21","chapters/21-bands.html","خريطة الطيف والحزم"],["22","chapters/22-detection.html","اكتشاف الإشارات"],["23","chapters/23-df.html","تحديد الاتجاه والموقع"],["24","chapters/24-doppler.html","أثر دوبلر"],["25","chapters/25-sounds.html","أصوات الإشارات"]]},
 {part:"القسم السابع: الأنظمة الحقيقية",items:[["26","chapters/26-broadcast.html","FM و AM والطيران"],["27","chapters/27-pmr.html","القبضات: DMR و TETRA"],["28","chapters/28-wifi.html","الواي فاي"],["29","chapters/29-bluetooth.html","البلوتوث"],["30","chapters/30-lora.html","LoRa و LoRaWAN"],["31","chapters/31-rc.html","روابط التحكم: ELRS و Crossfire"],["32","chapters/32-video.html","فيديو الدرونات: FPV و DJI"],["33","chapters/33-antennas-field.html","الهوائيات في الميدان"]]},
 {part:"القسم الثامن: أدوات المحترف",items:[["34","chapters/34-sdr.html","أجهزة وبرامج SDR"],["35","chapters/35-recording.html","تسجيل الإشارة وتحليلها"],["36","chapters/36-radar.html","الرادار"],["37","chapters/37-satellites.html","الأقمار الصناعية"],["38","chapters/38-interference.html","التداخل ومصادره"],["39","chapters/39-ml.html","التصنيف بالذكاء الاصطناعي"],["40","chapters/40-cases.html","حالات دراسية"]]},
 {part:"القسم التاسع: عتاد الاستقبال",items:[["41","chapters/41-lna.html","المضخّم منخفض الضجيج"],["42","chapters/42-lnb.html","رأس الصحن وتحويل التردد"],["43","chapters/43-frontend.html","الفلاتر والعتاد المساعد"],["44","chapters/44-cables.html","الكبلات والوصلات"],["45","chapters/45-imd.html","الإشباع والتشوّه البيني"],["46","chapters/46-spurs.html","حقيقية أم وهمية؟"],["47","chapters/47-clock.html","دقة التردد والمذبذبات"],["48","chapters/48-station.html","تصميم محطة استقبال"]]},
  {part:"القسم العاشر: أنظمة حديثة وأدوات المحترف",items:[["49","chapters/49-5g.html","الجيل الخامس 5G"],["50","chapters/50-adsb.html","الطائرات والسفن ADS-B و AIS"],["51","chapters/51-pager.html","البيجر POCSAG"],["52","chapters/52-gnss.html","كشف التداخل على المواقع"],["53","chapters/53-flowgraph.html","باني المخططات GNU Radio"],["54","chapters/54-horizon.html","تخطيط الوصلة: الأفق وفرينل"]]},
  {part:"القسم الحادي عشر: معالجة الإشارات بالكود",items:[["55","chapters/55-python.html","دفتر بايثون: IQ والطيف"],["56","chapters/56-dsp-filters.html","الفلاتر وفك FM بالكود"],["57","chapters/57-dsp-digital.html","QPSK وتشكيل النبضة بالكود"],["58","chapters/58-receiver.html","ابنِ المستقبِل بيدك"]]},
  {part:"القسم الثاني عشر: الاتصالات مرئياً",items:[["59","chapters/59-journey.html","رحلة الإشارة"],["60","chapters/60-antenna-inside.html","الهوائي من الداخل"],["61","chapters/61-air.html","الهواء من حولك"],["62","chapters/62-frequencies.html","الترددات بالصور"],["63","chapters/63-modulation-bw.html","البيانات والعرض"],["64","chapters/64-power-distance.html","الاستطاعة والمسافة"],["65","chapters/65-hf-ionosphere.html","HF والأيونوسفير"],["66","chapters/66-lna-reception.html","LNA وتحسين الاستقبال"],["67","chapters/67-filters-inside.html","الفلاتر من الداخل"],["68","chapters/68-hopping.html","قفز الترددات"]]},
  {part:"القسم الثالث عشر: الأطباق وتحديد الموقع",items:[["69","chapters/69-gnss.html","GNSS وتحديد الموقع"],["70","chapters/70-dish-pointing.html","توجيه الصحن"],["71","chapters/71-tdoa.html","تحديد الموقع TDOA"],["72","chapters/72-aoa.html","تحديد الاتجاه AOA"]]},
  {part:"القسم الرابع عشر: التدريب العملي على الإشارات",items:[["73","chapters/73-id-gym.html","صالة التدريب"],["74","chapters/74-unknown-signal.html","حلّل الإشارة المجهولة"],["75","chapters/75-decode-protocol.html","فك بروتوكول بيدك"]]},
  {part:"القسم الخامس عشر: تقنيات متقدمة",items:[["76","chapters/76-phased-array.html","مصفوفات الهوائيات"],["77","chapters/77-cellular.html","الشبكات الخلوية بعمق"],["78","chapters/78-sync.html","التزامن داخل المستقبل"],["79","chapters/79-fading.html","التلاشي و OFDM"],["80","chapters/80-fmcw.html","رادار FMCW"]]},
  {part:"القسم السادس عشر: الأقمار والمشاريع الميدانية",items:[["81","chapters/81-leo-weather.html","الأقمار المنخفضة وأقمار الطقس"],["82","chapters/82-dish-budget.html","ميزانية وصلة الصحن"],["83","chapters/83-remote-id.html","معرّف الدرونات Remote ID"],["84","chapters/84-station-project.html","مشروع محطة المراقبة"]]},
 {part:"التدريب والمراجعة",items:[["A","atlas.html","أطلس تمييز الإشارات"],["R","review.html","بطاقات المراجعة"],["G","glossary.html","المصطلحات"]]}
]},
 linux:{name:"لينكس",ic:"🐧",home:"linux/index.html",desc:"29 فصلاً بدروس موجّهة على طرفية حقيقية الإحساس: من أول أمر حتى Docker و Git والتحصين، وغرفة طوارئ بأعطال حقيقية",nav:[
  {part:"لينكس: الأساسيات",items:[["L01","linux/01-intro.html","ما هو لينكس؟ أول أوامرك"],["L02","linux/02-fs.html","نظام الملفات والتنقل"],["L03","linux/03-files.html","إدارة الملفات والمجلدات"],["L04","linux/nano.html","تعديل الملفات بمحرر nano"],["L05","linux/04-text.html","قراءة النصوص والبحث"],["L06","linux/pipes.html","الأنابيب والتحويل"],["L07","linux/find.html","البحث عن الملفات والمساحة"]]},
  {part:"لينكس: إدارة النظام",items:[["L08","linux/05-perms.html","الصلاحيات والملكية"],["L09","linux/users.html","المستخدمون والمجموعات و sudo"],["L10","linux/processes.html","العمليات والأعمال في الخلفية"],["L11","linux/06-services.html","الخدمات و systemd"],["L12","linux/packages.html","تثبيت البرامج بـ apt"]]},
  {part:"لينكس: الشبكة والأمان والأتمتة",items:[["L13","linux/07-network.html","الشبكة: العناوين والفحص"],["L14","linux/ssh.html","SSH والمفاتيح"],["L15","linux/firewall.html","الجدار الناري والأمان"],["L16","linux/disks.html","الأقراص والأرشفة"],["L17","linux/env.html","المتغيرات والاختصارات"],["L18","linux/08-scripts.html","كتابة سكربتات bash"],["L19","linux/cron.html","الجدولة بـ cron"],["L20","linux/capstone.html","مشروع التخرج"]]},
  {part:"لينكس: الاحتراف",items:[["L21","linux/regex.html","التعابير النمطية"],["L22","linux/performance.html","مراقبة الأداء"],["L23","linux/logs.html","السجلات وتدويرها"],["L24","linux/docker.html","الحاويات Docker"],["L25","linux/git.html","إدارة الإصدارات Git"],["L26","linux/myservice.html","اكتب خدمتك الخاصة"],["L27","linux/hardening.html","تحصين السيرفر"],["L28","linux/raspberrypi.html","راسبيري باي من الطرفية"]]},
  {part:"لينكس: غرفة الطوارئ",items:[["L29","linux/emergency.html","🚑 غرفة الطوارئ: 8 أعطال حقيقية"]]},
  {part:"لينكس: مراجع",items:[["LX","linux/cheatsheet.html","دليل الأوامر"]]}]},
 mcu:{name:"المتحكمات والأنظمة المدمجة",ic:"🔌",home:"mcu/index.html",desc:"موسوعة قطع تفاعلية، ومختبر بناء دارات كاملة، و 28 مشروعاً: روبوتات، زراعة، أمان، وبيت ذكي",nav:[
  {part:"المتحكمات: الأساسيات",items:[["M01","mcu/01-boards.html","أي لوحة لأي مهمة؟"],["M02","mcu/02-electric.html","الكهرباء التي تحتاجها"],["M03","mcu/parts-basic.html","القطع الأساسية"]]},
  {part:"المتحكمات: القطع والعناصر",items:[["M04","mcu/03-gpio.html","الأزرار والمفاتيح والمداخل"],["M05","mcu/sensors.html","الحساسات"],["M06","mcu/outputs.html","الليدات والشاشات والأصوات"],["M07","mcu/06-actuators.html","المحركات والمرحّلات"],["M08","mcu/power.html","الطاقة والبطاريات والحماية"]]},
  {part:"المتحكمات: البرمجة والاتصال",items:[["M09","mcu/04-analog.html","التماثلي والتعديل النبضي"],["M10","mcu/05-buses.html","الاتصال: UART و I2C و SPI"],["M11","mcu/07-boards2.html","ESP32 وراسبيري باي وراديكسا"],["M12","mcu/08-plc.html","المتحكم الصناعي PLC"]]},
  {part:"مشاريع البيت الذكي",items:[["M13","mcu/circuit-lab.html","مختبر الدارات: كيف تبني دارة"],["M14","mcu/sh-light.html","مشروع: إنارة تلقائية"],["M15","mcu/sh-alarm.html","مشروع: إنذار حركة"],["M16","mcu/sh-climate.html","مشروع: تكييف ذكي"],["M17","mcu/sh-door.html","مشروع: باب ذكي"],["M18","mcu/sh-gas.html","مشروع: إنذار الغاز"],["M19","mcu/sh-home.html","مشروع: البيت الذكي المتكامل"]]},
  {part:"المتحكمات: أدوات المهندس",items:[["M20","mcu/scope.html","راسم الإشارات"],["M21","mcu/calc.html","حاسبات المهندس"],["M22","mcu/interrupts.html","المقاطعات والوقت"],["M23","mcu/pid.html","التحكم الآلي PID"]]},
  {part:"معرض المشاريع",items:[["MP","mcu/projects.html","🗂 كل المشاريع"]]},
  {part:"مشاريع: الروبوتات والحركة",items:[["MP01", "mcu/p-linecar.html", "سيارة تتبع الخط"], ["MP02", "mcu/p-avoidcar.html", "سيارة تتفادى العوائق"], ["MP03", "mcu/p-parking.html", "حاجز موقف آلي"]]},
  {part:"مشاريع: الزراعة والبيئة",items:[["MP04", "mcu/p-irrigation.html", "ري تلقائي ذكي"], ["MP05", "mcu/p-greenhouse.html", "البيت البلاستيكي"], ["MP06", "mcu/p-tank.html", "خزان الماء"], ["MP07", "mcu/p-aquarium.html", "حوض السمك"], ["MP08", "mcu/p-weather.html", "محطة الطقس"], ["MP09", "mcu/p-streetlight.html", "إنارة شارع بالطاقة الشمسية"]]},
  {part:"مشاريع: الأمان والدخول",items:[["MP10", "mcu/p-keylock.html", "قفل بلوحة أرقام"], ["MP11", "mcu/p-rfid.html", "دخول بالبطاقات"], ["MP12", "mcu/p-parksensor.html", "حساس الركن الخلفي"], ["MP13", "mcu/p-fire.html", "نظام إطفاء الحريق"], ["MP14", "mcu/p-claplamp.html", "لمبة بالتصفيق"], ["MP15", "mcu/p-alarmclock.html", "منبّه الفجر الذكي"]]},
  {part:"مشاريع: مشاريع المحطة",items:[["MP16", "mcu/p-battery.html", "مراقب بطارية المحطة"], ["MP17", "mcu/p-equiproom.html", "غرفة الأجهزة"], ["MP18", "mcu/p-dishguard.html", "حماية الصحن من الرياح"], ["MP19", "mcu/p-rotator.html", "مدوّر الهوائي"], ["MP20", "mcu/p-powermon.html", "مراقب الأحمال"], ["MP21", "mcu/p-intrusion.html", "إنذار المحطة خارج الدوام"], ["MP22", "mcu/p-charger.html", "الشاحن الذكي"]]},
  {part:"المتحكمات: مراجع",items:[["MX","mcu/parts.html","موسوعة كل القطع"]]}]},
 net:{name:"الشبكات",ic:"🌐",home:"net/index.html",desc:"من الكبل والسويتش حتى VLAN والتوجيه والإنترنت و VoIP، بمحاكي شبكات تبني فيه وتختبر بـ ping",nav:[
  {part:"الشبكات: الأساسيات",items:[["N01","net/01-what.html","ما هي الشبكة؟ الأجهزة"],["N02","net/02-layers.html","الطبقات: كيف تسافر الرسالة"],["N03","net/03-cables.html","الكبلات والتوصيل"],["N04","net/04-mac.html","عنوان MAC والسويتش"]]},
  {part:"الشبكات: العناوين",items:[["N05","net/05-ip.html","عنوان IP: العام والخاص"],["N06","net/06-mask.html","القناع والشبكة الفرعية"],["N07","net/07-subnetting.html","تدريب التقسيم Subnetting"],["N08","net/08-dhcp-dns.html","DHCP و DNS"],["N09","net/09-nat.html","البوابة و NAT والإنترنت"]]},
  {part:"الشبكات: ابنِ شبكتك",items:[["N10","net/10-first.html","المحاكي: شبكتك الأولى"],["N11","net/11-dhcp-lab.html","مختبر: العناوين التلقائية"],["N12","net/12-routing.html","الراوتر والتوجيه"],["N13","net/13-internet.html","مختبر: الخروج إلى الإنترنت"],["N14","net/14-vlan.html","VLAN: تقسيم السويتش"],["N15","net/15-wan.html","ربط الفروع البعيدة"],["N16","net/16-wifi.html","الشبكات اللاسلكية"]]},
  {part:"الشبكات: الخدمات والاحتراف",items:[["N17","net/17-voip.html","الاتصالات الصوتية VoIP"],["N18","net/18-security.html","الأمان والجدار الناري"],["N19","net/19-troubleshoot.html","التشخيص: أصلح الشبكة"],["N20","net/20-office.html","مشروع التخرج: شبكة مكتب"]]},
  {part:"الشبكات: الاحتراف",items:[["N21","net/21-ipv6.html","IPv6: الجيل الجديد"],["N22","net/22-packets.html","حلّل الطرود مثل Wireshark"],["N23","net/23-cli.html","طرفية الراوتر والسويتش"],["N24","net/24-stp.html","الحلقات و STP"],["N25","net/25-ospf.html","التوجيه الديناميكي OSPF"],["N26","net/26-vpn.html","الأنفاق الآمنة WireGuard"],["N27","net/27-power.html","تخطيط المنافذ والطاقة"]]},
  {part:"الشبكات: مراجع",items:[["NX","net/simulator.html","المحاكي الحر"]]}]},
 design:{name:"التصميم",ic:"🎨",home:"design/index.html",desc:"مبادئ التصميم والألوان والخطوط، ثم ورش: لوحة مراقبة بتقييم آلي، لعبة الأخطاء، ومولّد هوية بصرية",nav:[
  {part:"التصميم",items:[["D01","design/01-principles.html","مبادئ التصميم البصري"],["D02","design/02-color.html","الألوان"],["D03","design/03-contrast.html","التباين وسهولة القراءة"],["D04","design/04-type.html","الخطوط والطباعة العربية"],["D05","design/05-grid.html","المسافات والشبكات"],["D06","design/06-ui.html","تصميم الواجهات وتجربة المستخدم"]]},
  {part:"التصميم: ورش احترافية",items:[["D07","design/07-dashboard.html","ورشة لوحة المراقبة"],["D08","design/08-flaws.html","لعبة: اكتشف أخطاء التصميم"],["D09","design/09-brand.html","مولّد الهوية البصرية"],["D10","design/10-accessibility.html","التصميم للجميع: عمى الألوان"],["D11","design/11-charts.html","اختيار الرسم البياني"],["D12","design/12-motion.html","الحركة والانتقالات"],["D13","design/13-responsive.html","الواجهات المتجاوبة"]]},
  {part:"التصميم: مشروع التخرج",items:[["D14","design/14-capstone.html","واجهة محطة الاستقبال"]]}]},
 db:{name:"قواعد البيانات و API",ic:"🗄",home:"db/index.html",desc:"SQL على قاعدة بيانات حقيقية داخل المتصفح، ثم HTTP و REST و JSON، وتنتهي ببناء API كامل",nav:[
  {part:"قواعد البيانات: SQL",items:[["B01","db/01-intro.html","ما هي قاعدة البيانات؟"],["B02","db/02-select.html","الاستعلام: SELECT و WHERE"],["B03","db/03-group.html","الترتيب والتجميع"],["B04","db/04-join.html","ربط الجداول JOIN"],["B05","db/05-modify.html","الإضافة والتعديل والحذف"]]},
  {part:"قواعد البيانات: التصميم والأداء",items:[["B06","db/06-design.html","تصميم الجداول والتطبيع"],["B07","db/07-index.html","الفهارس والأداء"]]},
  {part:"واجهات البرمجة API",items:[["B08","db/08-http.html","HTTP و REST API"],["B09","db/09-json.html","JSON وتصميم الـ API"],["B10","db/10-security.html","حماية القاعدة والـ API"],["B11","db/11-capstone.html","مشروع التخرج: API كامل"]]},
  {part:"قواعد البيانات: المعاملات والتزامن",items:[["B12","db/12-transactions.html","المعاملات بعمق"],["B13","db/13-isolation.html","مستويات العزل"],["B14","db/14-locks.html","الأقفال والجمود"],["B15","db/15-wallet.html","مختبر المحفظة"]]},
  {part:"قواعد البيانات: SQL متقدم",items:[["B16","db/16-subqueries-cte.html","الاستعلامات الفرعية و WITH"],["B17","db/17-window.html","دوال النوافذ"],["B18","db/18-views-triggers.html","العروض والقيود والمشغّلات"]]},
  {part:"قواعد البيانات: الأداء والتشغيل",items:[["B19","db/19-index-internals.html","الفهارس من الداخل"],["B20","db/20-orm-n1.html","ORM ومشكلة N+1"],["B21","db/21-migrations-backup.html","الترحيلات والنسخ الاحتياطي"],["B22","db/22-scaling.html","التوسع"]]},
  {part:"قواعد البيانات: أنواع أخرى",items:[["B23","db/23-nosql.html","ما بعد SQL"]]},
  {part:"قواعد البيانات: مراجع",items:[["BX","db/playground.html","محرر SQL الحر"]]}]},
 sec:{name:"الأمن السيبراني",ic:"🛡",home:"sec/index.html",desc:"أمن دفاعي عملي: كلمات السر، التشفير، الشهادات، الجدار الناري، صيد الهجمات في السجلات، التصيّد، وتدقيق الإعدادات",nav:[
  {part:"الأمن: الأساسيات",items:[["S01","sec/01-basics.html","أساسيات الأمن والمخاطر"],["S02","sec/02-passwords.html","كلمات السر والتحقق الثنائي"],["S03","sec/03-hashing.html","الهاش والملح"],["S04","sec/04-crypto.html","التشفير والمفاتيح"],["S05","sec/05-https.html","الشهادات و HTTPS"]]},
  {part:"الأمن: الدفاع العملي",items:[["S06","sec/06-firewall.html","قواعد الجدار الناري"],["S07","sec/07-logs.html","صيد الهجمات في السجلات"],["S08","sec/08-phishing.html","التصيّد والهندسة الاجتماعية"],["S09","sec/09-audit.html","🛡 غرفة التدقيق: ثغرات الإعداد"],["S10","sec/10-incident.html","الاستجابة للحوادث والنسخ الاحتياطي"]]},
  {part:"الأمن: مشروع التخرج",items:[["S11","sec/11-capstone.html","حصّن الشركة بميزانية محدودة"]]}]},
 ai:{name:"الذكاء الاصطناعي",ic:"🤖",home:"ai/index.html",desc:"التعلم الآلي بمختبرات تدرّب فيها النماذج أمام عينيك: الانحدار، الأشجار، الشبكات العصبية، الرؤية، النماذج اللغوية، و RAG",nav:[
  {part:"الذكاء الاصطناعي: الأساسيات",items:[["I01","ai/01-what.html","ما هو التعلم الآلي؟"],["I02","ai/02-regression.html","الانحدار والنزول بالتدرّج"],["I03","ai/03-knn.html","التصنيف بأقرب الجيران"],["I04","ai/04-tree.html","أشجار القرار"],["I05","ai/05-metrics.html","تقييم النموذج"],["I06","ai/06-overfit.html","الإفراط في التعلم"]]},
  {part:"الذكاء الاصطناعي: التعلم العميق",items:[["I07","ai/07-nn.html","الشبكات العصبية"],["I08","ai/08-kmeans.html","التجميع بلا معلّم"],["I09","ai/09-cnn.html","الرؤية الحاسوبية والالتفاف"],["I10","ai/10-llm.html","النماذج اللغوية الكبيرة"],["I11","ai/11-rag.html","RAG: مساعد من وثائقك"]]},
  {part:"الذكاء الاصطناعي: مشروع التخرج",items:[["I12","ai/12-project.html","من البيانات إلى نموذج"]]}]},
 web:{name:"تطوير الويب",ic:"🧩",home:"web/index.html",desc:"Backend بـ Node.js و TypeScript و Frontend بـ Vue: مشاريع حقيقية تكتبها وتشغلها داخل المتصفح، من أول مسار حتى تطبيق Full-Stack كامل",nav:[
  {part:"الويب: الأساسيات و TypeScript",items:[["W01","web/01-how.html","كيف يعمل الويب؟"],["W02","web/02-ts-basics.html","TypeScript: الأنواع والواجهات"],["W03","web/03-ts-advanced.html","TypeScript المتقدم: Generics والأدوات"],["W04","web/04-node.html","Node.js: حلقة الأحداث و async و npm"],["W05","web/05-requirements.html","تحليل المتطلبات وتخطيط المشروع"]]},
  {part:"الخلفية: Express و API",items:[["W06","web/06-structure.html","هيكلية مشروع Backend الصحيحة"],["W07","web/07-express.html","أول API بـ Express"],["W08","web/08-middleware.html","الوسطاء ومعالجة الأخطاء"],["W09","web/09-database.html","الاتصال بقاعدة البيانات"],["W10","web/10-validation.html","التحقق من المدخلات بـ Zod"],["W11","web/11-rest.html","تصميم REST احترافي"],["W12","web/12-orm.html","ORM: Prisma و TypeORM و Drizzle"],["W13","web/13-migrations.html","الترحيلات والبذور والمعاملات"]]},
  {part:"الهوية والأمان",items:[["W14","web/14-auth.html","المصادقة: كلمات السر والجلسات"],["W15","web/15-jwt.html","JWT ورمز التحديث"],["W16","web/16-cookies-cors.html","الكوكيز و CORS و CSRF"],["W17","web/17-authorization.html","الصلاحيات: الأدوار والملكية"],["W18","web/18-api-security.html","تحصين الـ API"]]},
  {part:"الأطر والوقت الحقيقي والجودة",items:[["W19","web/19-websocket.html","WebSocket و Socket.IO"],["W20","web/20-fastify.html","Fastify"],["W21","web/21-nestjs.html","NestJS"],["W22","web/22-solid.html","SOLID وحقن التبعيات"],["W23","web/23-testing.html","الاختبارات الآلية"],["W24","web/24-cache.html","التخزين المؤقت والطوابير"],["W25","web/25-docs.html","توثيق الـ API: OpenAPI"],["W26","web/26-deploy.html","النشر: Docker و PM2 و Nginx و CI/CD"]]},
  {part:"الواجهة: Vue.js",items:[["W27","web/27-vue-basics.html","Vue: التفاعلية والقوالب"],["W28","web/28-components.html","المكوّنات: props و events و slots"],["W29","web/29-composition.html","Composition API و composables"],["W30","web/30-pinia.html","إدارة الحالة بـ Pinia"],["W31","web/31-router.html","Vue Router والحراس"],["W32","web/32-api-client.html","الاتصال بالـ API من الواجهة"],["W33","web/33-frontend-structure.html","هيكلية مشروع الواجهة"]]},
  {part:"مشروع التخرج",items:[["W34","web/34-capstone.html","نظام بطاقات الأعطال Full-Stack"]]},
  {part:"مستوى Senior",items:[["W35","web/35-clean-architecture.html","المعمارية النظيفة والسداسية"],["W36","web/36-modular-ddd.html","DDD والـ Monolith المعياري"],["W37","web/37-idempotency.html","الطلبات الآمنة للتكرار والتزامن"],["W38","web/38-resilience.html","المهلة وإعادة المحاولة وقاطع الدارة"],["W39","web/39-queues-outbox.html","الطوابير والأحداث و Outbox"],["W40","web/40-observability.html","المراقبة: سجلات ومقاييس وتتبع"],["W41","web/41-performance.html","الأداء وقابلية التوسع"],["W42","web/42-api-evolution.html","تطوير الـ API والترحيل بلا توقف"],["W43","web/43-frontend-senior.html","الواجهة: الأداء والاختبار والجودة"],["W44","web/44-system-design.html","تصميم الأنظمة وممارسات الفريق"]]}]},
 cpp:{name:"C++ مرئياً",ic:"⚙",home:"cpp/index.html",desc:"C++ من أول متغير حتى CMake: الذاكرة مرسومة أمامك خطوة خطوة، المكدس والكومة وأسهم المؤشرات، ومترجم clang حقيقي داخل المتصفح",nav:[
  {part:"الأساسيات",items:[["C01","cpp/01-how.html","كيف يصبح الكود برنامجاً: g++ و clang"],["C02","cpp/02-first.html","أول برنامج: main و cout و cin"],["C03","cpp/03-variables.html","المتغيرات والأنواع والذاكرة"],["C04","cpp/04-operators.html","العمليات والتحويل بين الأنواع"],["C05","cpp/05-conditions.html","الشروط: if و switch"],["C06","cpp/06-loops.html","الحلقات: for و while و do-while"]]},
  {part:"الدوال والذاكرة",items:[["C07","cpp/07-functions.html","الدوال والمكدس"],["C08","cpp/08-recursion.html","العودية: إطار فوق إطار"],["C09","cpp/09-arrays.html","المصفوفات: ذاكرة متجاورة"],["C10","cpp/10-strings.html","النصوص: char[] و std::string"],["C11","cpp/11-pointers.html","المؤشرات: عناوين الذاكرة"],["C12","cpp/12-references.html","المراجع و const والتمرير للدوال"],["C13","cpp/13-heap.html","الذاكرة الديناميكية: new و delete"],["C14","cpp/14-vector.html","std::vector: مصفوفة تنمو"]]},
  {part:"الأنواع والكائنات",items:[["C15","cpp/15-struct.html","struct وتخطيطه في الذاكرة"],["C16","cpp/16-classes.html","الأصناف: التغليف والبانيات والهادمات"],["C17","cpp/17-raii.html","RAII والمؤشرات الذكية"],["C18","cpp/18-inheritance.html","الوراثة"],["C19","cpp/19-virtual.html","الدوال الافتراضية وتعدد الأشكال"],["C20","cpp/20-templates-stl.html","القوالب والمكتبة القياسية STL"]]},
  {part:"بناء المشاريع",items:[["C21","cpp/21-multi-file.html","فصل الملفات: ‎.h‎ و ‎.cpp‎"],["C22","cpp/22-cmake.html","CMake: نظام البناء"],["C23","cpp/23-libraries.html","المكتبات والربط و namespace"],["C24","cpp/24-debugging.html","التنقيح: GDB والتحذيرات"],["C25","cpp/25-capstone.html","المشروع الختامي: نظام إدارة الأجهزة"]]},
  {part:"C++ الحديثة والتزامن",items:[["C26","cpp/26-move.html","دلالات النقل: std::move وبانيات النقل"],["C27","cpp/27-threads.html","الخيوط: std::thread وسباق البيانات"],["C28","cpp/28-mutex-atomic.html","mutex و lock_guard و atomic"],["C29","cpp/29-deadlock-cv.html","الجمود و condition_variable"]]},
  {part:"C++ على المتحكمات",items:[["C30","cpp/30-mcu-cpp.html","C++ على Arduino و ESP32: السجلات والبتات"],["C31","cpp/31-mcu-memory.html","الذاكرة على المتحكم: Flash و SRAM وبلا كومة"],["C32","cpp/32-mcu-drivers.html","أصناف للعتاد: تعريفات بلا تكلفة"]]},
  {part:"C++ الحديثة بعمق",items:[["C33","cpp/33-smart-pointers.html","المؤشرات الذكية بعمق: كتلة التحكم و weak_ptr"],["C34","cpp/34-value-categories.html","Rvalue references والتمرير المثالي"],["C35","cpp/35-lambdas.html","تعبيرات لامدا: الالتقاط والإغلاقات"],["C36","cpp/36-atomics.html","الذرّيات و CAS وترتيب الذاكرة"],["C37","cpp/37-multithreading.html","تعدد الخيوط عملياً: jthread والتجمعات والتسريع"],["C38","cpp/38-async.html","البرمجة غير المتزامنة: async و future و promise"],["C39","cpp/39-modern-stl.html","STL الحديثة: optional و variant و ranges و format"],["C40","cpp/40-coroutines.html","الكوروتينات: co_yield و co_await"]]},
  {part:"المركبات الذاتية: الأساس المشترك",items:[["C41","cpp/41-vehicle-anatomy.html","تشريح المركبة الذاتية: خمسة أجزاء"],["C42","cpp/42-boards.html","العقل: اختيار اللوحة"],["C43","cpp/43-control-loop.html","الحلقة ذات التوقيت الثابت"],["C44","cpp/44-sensors.html","الحساسات: IMU والبوصلة و GPS"],["C45","cpp/45-attitude.html","تقدير الميل: المرشح التكاملي"],["C46","cpp/46-pid.html","المتحكم PID خطوة خطوة"],["C47","cpp/47-motors.html","المحركات: PWM و ESC والمؤازر"],["C48","cpp/48-safety-link.html","الاتصال والتسليح والأمان"]]},
  {part:"المركبات الذاتية: الزورق المسيّر",items:[["C49","cpp/49-boat-design.html","تصميم الزورق: الطفو والدفع والعزل"],["C50","cpp/50-heading.html","التوجيه بالبوصلة: التفاف الزاوية وخلط المحركين"],["C51","cpp/51-gps-nav.html","الملاحة بـ GPS: المسافة والاتجاه"],["C52","cpp/52-waypoints.html","نقاط الطريق ومقاومة التيار"],["C53","cpp/53-boat-project.html","المشروع: زورق ذاتي كامل"]]},
  {part:"المركبات الذاتية: الطائرة رباعية المراوح",items:[["C54","cpp/54-quad-physics.html","فيزياء الرباعي: الدفع والعزوم والخلاط"],["C55","cpp/55-cascaded-control.html","حلقتا التحكم: الزاوية ثم معدل الدوران"],["C56","cpp/56-sim-test.html","المحاكاة والترشيح والاختبار قبل الطيران"],["C57","cpp/57-flight-phases.html","مراحل الطيران وأنماطه والأمان"],["C58","cpp/58-quad-project.html","المشروع: طائرة رباعية متوازنة"]]}]},
 aws:{name:"AWS السحابية",ic:"☁",home:"aws/index.html",desc:"من الصفر إلى الشهادات: IAM و S3 و EC2 و Lambda والرسائل على حساب وهمي",nav:[
  {part:"أساسيات السحابة و AWS",items:[["A01","aws/01-cloud.html","ما هي الحوسبة السحابية؟"],["A02","aws/02-global.html","البنية العالمية: المناطق ومناطق التوفر والحافة"],["A03","aws/03-account.html","الحساب والمستخدم الجذر والفوترة"],["A04","aws/04-shared.html","المسؤولية المشتركة و Well-Architected"],["A05","aws/05-iam-users.html","IAM: المستخدمون والمجموعات والصلاحيات"],["A06","aws/06-iam-policies.html","سياسات IAM والأدوار والتقييم"]]},
  {part:"التخزين",items:[["A07","aws/07-s3.html","Amazon S3: الحاويات والكائنات"],["A08","aws/08-s3-security.html","أمان S3: الوصول العام والسياسات والروابط المؤقتة"],["A09","aws/09-s3-lifecycle.html","الإصدارات وأصناف التخزين ودورة الحياة"],["A10","aws/10-s3-website.html","موقع ثابت على S3 و CloudFront"],["A11","aws/11-block-file.html","EBS و EFS و FSx وبقية التخزين"]]},
  {part:"الحوسبة",items:[["A12","aws/12-ec2.html","EC2: أول خادم بشكل صحيح"],["A13","aws/13-ec2-pricing.html","أنواع الخوادم ونماذج التسعير"],["A14","aws/14-elb-asg.html","موازن الحمل و Auto Scaling"],["A15","aws/15-lambda.html","Lambda: الحوسبة بلا خوادم"],["A16","aws/16-containers.html","الحاويات وبقية خيارات الحوسبة"]]},
  {part:"الإشعارات والرسائل والأحداث",items:[["A17","aws/17-sns.html","SNS: الإشعارات والنشر لمشتركين كثيرين"],["A18","aws/18-sqs.html","SQS: الطوابير وفصل الأنظمة"],["A19","aws/19-events.html","Fan-out و EventBridge والأحداث"]]},
  {part:"الشبكات",items:[["A20","aws/20-vpc.html","VPC: الشبكات الفرعية والتوجيه والبوابات"],["A21","aws/21-vpc-security.html","أمن الشبكة: Security groups و NACL و Endpoints"],["A22","aws/22-hybrid.html","ربط الشبكات: Peering و Transit Gateway و VPN و Direct Connect"],["A23","aws/23-route53.html","Route 53: الأسماء وسياسات التوجيه"],["A24","aws/24-cloudfront.html","CloudFront و Global Accelerator: الحافة"]]},
  {part:"قواعد البيانات والبيانات",items:[["A25","aws/25-rds.html","RDS و Aurora: قواعد علائقية مُدارة"],["A26","aws/26-dynamodb.html","DynamoDB: NoSQL بلا خوادم"],["A27","aws/27-purpose-db.html","التخزين المؤقت وقواعد البيانات المتخصصة"],["A28","aws/28-analytics.html","التحليلات وخطوط البيانات"]]},
  {part:"المراقبة والأمن والحوكمة",items:[["A29","aws/29-cloudwatch.html","CloudWatch و X-Ray: المراقبة والإنذارات"],["A30","aws/30-governance.html","CloudTrail و Config و Organizations: الحوكمة"],["A31","aws/31-kms.html","KMS و Secrets Manager: التشفير والأسرار"],["A32","aws/32-threats.html","WAF و Shield و GuardDuty وأدوات كشف التهديدات"]]},
  {part:"الأتمتة والتطبيقات الحديثة",items:[["A33","aws/33-iac.html","البنية ككود: CloudFormation و CDK"],["A34","aws/34-cicd.html","CI/CD واستراتيجيات النشر"],["A35","aws/35-containers.html","الحاويات: ECS و Fargate و EKS"],["A36","aws/36-api-workflows.html","API Gateway و Step Functions: أنماط Serverless"]]},
  {part:"معماريات متقدمة",items:[["A37","aws/37-well-architected.html","Well-Architected وأنماط الموثوقية"],["A38","aws/38-dr.html","التعافي من الكوارث: RTO و RPO"],["A39","aws/39-cost.html","تحسين التكلفة"],["A40","aws/40-migration.html","الترحيل وبيئات الحسابات المتعددة"]]},
  {part:"الشهادات والامتحانات التجريبية",items:[["A41","aws/41-cert-roadmap.html","خريطة شهادات AWS وكيف تذاكر"],["A42","aws/42-exam-clf.html","امتحان تجريبي: Cloud Practitioner"],["A43","aws/43-exam-saa.html","امتحان تجريبي: Solutions Architect – Associate"],["A44","aws/44-exam-assoc.html","امتحان تجريبي: Developer و CloudOps"],["A45","aws/45-exam-pro.html","امتحان تجريبي: المستوى الاحترافي"]]}]},
 flutter:{name:"تطبيقات Flutter",ic:"📱",home:"flutter/index.html",desc:"من التثبيت إلى المتجر: Dart و Material 3 والهيكلية و Riverpod والشبكة والنشر",nav:[
  {part:"البداية وتجهيز البيئة",items:[["F01","flutter/01-what-is-flutter.html","ما هو Flutter وكيف يرسم الواجهة؟"],["F02","flutter/02-install.html","تثبيت Flutter خطوة بخطوة"],["F03","flutter/03-first-project.html","مشروعك الأول: الإنشاء والتشغيل وبنية الملفات"],["F04","flutter/04-tools.html","أدوات المطوّر: المحرر والتحليل والتنسيق وتتبع الأخطاء"]]},
  {part:"لغة Dart",items:[["F05","flutter/05-dart-basics.html","Dart: المتغيرات والأنواع والأمان من القيم الفارغة"],["F06","flutter/06-dart-functions.html","Dart: الدوال والمجموعات"],["F07","flutter/07-dart-oop.html","Dart: الكائنات والوراثة والـ Mixins والامتدادات"],["F08","flutter/08-dart-patterns.html","Dart: السجلات والأنماط والأصناف المختومة"],["F09","flutter/09-dart-async.html","Dart: البرمجة غير المتزامنة: Future و Stream و Isolate"]]},
  {part:"بناء الواجهات",items:[["F10","flutter/10-widgets.html","كل شيء Widget: الأشجار الثلاث و BuildContext"],["F11","flutter/11-stateful.html","StatefulWidget ودورة حياته و setState"],["F12","flutter/12-constraints.html","التخطيط والقيود: القاعدة التي تفسر كل شيء"],["F13","flutter/13-layout.html","Row و Column و Stack و Expanded"],["F14","flutter/14-lists.html","القوائم والتمرير و Slivers"],["F15","flutter/15-forms.html","المدخلات والنماذج والتحقق"],["F16","flutter/16-m3-theme.html","Material 3: الثيم والألوان والخطوط والوضع الليلي"],["F17","flutter/17-m3-components.html","مكونات Material 3 وبناء شاشة مرتبة"],["F18","flutter/18-responsive.html","التصميم المتجاوب والتكيّفي"],["F19","flutter/19-animation.html","الحركة والأنيميشن"]]},
  {part:"هيكلة المشروع وإدارة الحالة",items:[["F20","flutter/20-architecture.html","هيكلية مشروع احترافية قابلة للتوسع"],["F21","flutter/21-state.html","ما هي الحالة؟ ولماذا نحتاج إدارة حالة؟"],["F22","flutter/22-riverpod-basics.html","Riverpod (1): المزوّدات و Notifier و ref"],["F23","flutter/23-riverpod-async.html","Riverpod (2): البيانات غير المتزامنة و AsyncNotifier"],["F24","flutter/24-state-options.html","حلول أخرى: Provider و Bloc و ValueNotifier ومتى تختار كلاً منها"],["F25","flutter/25-navigation.html","التنقل بين الشاشات بـ go_router"]]},
  {part:"البيانات والشبكة",items:[["F26","flutter/26-networking.html","الشبكة: dio و JSON وتوليد النماذج"],["F27","flutter/27-repository.html","المستودعات ومعالجة الأخطاء"],["F28","flutter/28-storage.html","التخزين المحلي: الإعدادات والأسرار وقاعدة البيانات"],["F29","flutter/29-offline.html","العمل دون اتصال والمزامنة"]]},
  {part:"ميزات الجهاز والجودة",items:[["F30","flutter/30-l10n.html","العربية وتعدد اللغات والاتجاه من اليمين"],["F31","flutter/31-device.html","الصلاحيات والكاميرا والموقع والإشعارات"],["F32","flutter/32-native.html","التواصل مع الكود الأصلي"],["F33","flutter/33-testing.html","الاختبارات: الوحدة والواجهة والتكامل"],["F34","flutter/34-performance.html","الأداء وأدوات التتبع"]]},
  {part:"النشر والمشروع النهائي",items:[["F35","flutter/35-flavors.html","البيئات والنكهات والإعدادات"],["F36","flutter/36-release.html","النشر على Google Play و App Store"],["F37","flutter/37-cicd.html","النشر الآلي CI/CD"],["F38","flutter/38-capstone.html","مشروع التخرج: تطبيق مراقبة أجهزة متكامل"]]}]}
};
var TRACK_IDS=["signals","net","linux","mcu","design","db","sec","ai","web","cpp","aws","flutter"];
var NAV=TRACKS.signals.nav;
function isCh(id){return /^[LMDNBSIWCAF]?\d+$/.test(id||"");}
function trackOf(id){if(/^F\d/.test(id))return "flutter";if(/^W\d/.test(id))return "web";if(/^C\d/.test(id))return "cpp";if(/^A\d/.test(id))return "aws";if(/^B\d/.test(id))return "db";if(/^S\d/.test(id))return "sec";if(/^I\d/.test(id))return "ai";if(/^N\d/.test(id))return "net";if(/^L\d/.test(id))return "linux";if(/^M\d/.test(id))return "mcu";if(/^D\d/.test(id))return "design";return "signals";}
var ALL=[];TRACK_IDS.forEach(function(t){TRACKS[t].nav.forEach(function(p){p.items.forEach(function(i){ALL.push(i);});});});
var CHAPTERS=ALL.filter(function(i){return isCh(i[0]);});
function chOf(t){var r=[];TRACKS[t].nav.forEach(function(p){p.items.forEach(function(i){if(isCh(i[0]))r.push(i);});});return r;}
var LEVELS=[[0,"مبتدئ"],[150,"مستكشف"],[400,"متدرّب"],[800,"ممارس"],[1400,"محلل"],[2200,"خبير"],[3200,"محترف"],[4500,"أستاذ"],[6500,"أسطورة الأكاديمية"]];
var GLOSS={"التردد المركزي":"منتصف الإشارة على الطيف، أي مكان الحامل.","عرض الحزمة":"المساحة الترددية التي تحتلها الإشارة؛ يحددها معدل تغيّر المعلومات.","أرضية الضجيج":"مستوى الضجيج الخلفي على الطيف؛ أي شيء فوقه إشارة محتملة.","نسبة الإشارة للضجيج":"قدرة الإشارة مقسومة على قدرة الضجيج، بالـ dB. الرقم الأهم في أي اتصال.","طول الموجة":"المسافة التي تقطعها الموجة خلال دورة واحدة: سرعة الضوء ÷ التردد.","الطور":"موضع الموجة في دورتها بالدرجات؛ قلبه 180° يقلب الموجة.","الشلال":"الطيف مرسوماً سطراً تحت سطر مع الزمن، واللون يعبّر عن القوة.","الحامل":"موجة سريعة صافية تُحمَّل عليها المعلومة البطيئة.","الانطواء":"ظهور تردد أعلى من نصف سرعة العينات على تردد خاطئ.","حد نايكويست":"نصف سرعة أخذ العينات؛ أعلى تردد يمكن تمثيله بشكل صحيح.","المذبذب المحلي":"الموجة المرجعية التي يُضرب بها الإشارة في الخلاط.","التردد الوسيط":"الفرق بين الإشارة والمذبذب بعد الخلط، حيث تتم المعالجة.","التردد الصورة":"تردد على الجهة الأخرى من المذبذب يعطي نفس التردد الوسيط.","مخطط الكوكبة":"رسم كل رمز كنقطة على مستوى I/Q؛ الضجيج يحولها لغيوم.","الاستقطاب":"اتجاه اهتزاز الحقل الكهربائي: رأسي، أفقي، أو دائري.","عرض الشعاع":"الزاوية التي تبقى فيها قوة الهوائي ضمن 3 dB من أقصاها.","القفز الترددي":"تبديل تردد الإرسال باستمرار حسب نمط يعرفه الطرفان.","الطيف المنتشر":"نشر الإشارة على عرض أكبر بكثير لمقاومة الضجيج والتداخل.","تصحيح الأخطاء":"بتات إضافية محسوبة تسمح للمستقبل بإصلاح الأخطاء.","ميزانية الوصلة":"حساب بالديسيبل من قدرة المرسل حتى المستقبل لمعرفة هل تصل الإشارة.","خسارة الفضاء الحر":"ضعف الإشارة بسبب انتشار طاقتها على كرة تكبر مع المسافة.","رقم الضجيج":"كم يضيف الجهاز من ضجيج من عنده، بالـ dB.","الأيونوسفير":"طبقة مشحونة في أعلى الجو تعكس الموجات القصيرة تحت ~30 MHz.","التقسيم الزمني":"تقاسم نفس التردد بين مستخدمين بشرائح زمنية متتالية.","تعدد الحوامل":"تقسيم البيانات على حوامل فرعية كثيرة بطيئة (OFDM).","الإنذار الكاذب":"حالة يتجاوز فيها الضجيج العتبة فيُظن أنه إشارة.","الموجة الحاملة":"موجة سريعة صافية تُحمَّل عليها المعلومة.","الديسيبل":"وحدة لوغاريتمية للنسب: +3 dB ضعف، +10 dB عشرة أضعاف.","التشبع":"دخول إشارة قوية جداً تجعل الجهاز غير خطي فيصنع إشارات وهمية.","أثر دوبلر":"تغيّر التردد المستقبَل بسبب حركة المرسل أو المستقبل.","الرادار":"نظام يرسل موجات ويقيس صداها لمعرفة المسافة والسرعة.","المدار الثابت":"مدار على ارتفاع ~35,786 km يبقى فيه القمر فوق نقطة ثابتة.","المضخم منخفض الضجيج":"أول مضخّم بعد الهوائي، يُصمَّم ليضيف أقل ضجيج ممكن؛ مكانه يحدد حساسية المحطة كلها.","رأس الصحن":"وحدة في بؤرة الصحن تضخّم الإشارة وتنزل ترددها لتردد يحمله الكبل (LNB).","نقطة التقاطع":"مقياس لقدرة الجهاز على تحمل الإشارات القوية؛ كلما ارتفعت قل التشوّه البيني (IP3).","المدى الديناميكي":"الفرق بين أضعف إشارة يراها الجهاز وأقوى إشارة يتحملها دون تشوّه.","ضجيج الطور":"اهتزاز عشوائي في طور المذبذب يظهر كتنورة حول الإشارات القوية.","التشوه البيني":"إشارات وهمية تولد داخل الجهاز من اختلاط إشارتين قويتين.","الطرفية":"نافذة نصية تكتب فيها الأوامر للنظام مباشرة.","المسار المطلق":"مسار يبدأ من الجذر / ويصلح من أي مكان.","الصلاحيات":"من يحق له القراءة والكتابة والتنفيذ على ملف.","الخدمة":"برنامج يعمل في الخلفية ويديره systemd.","المقاومة السحبية":"مقاومة تثبّت المدخل على قيمة معروفة عندما لا يضغط أحد الزر.","دورة العمل":"نسبة زمن التشغيل من الدورة الكاملة في التعديل النبضي PWM.","المرحّل":"مفتاح كهربائي يتحكم فيه تيار صغير ليفتح أو يغلق دارة كبيرة.","نسبة التباين":"نسبة سطوع لون النص إلى لون الخلفية؛ تحدد سهولة القراءة."};
var BADGES=[
 ["first","📡","أول إشارة","أنهِ أول فصل",function(s){return cnt(s.done)>=1;}],
 ["p1","🧱","الأساسات متينة","أنهِ القسم الأول",function(s){return partDone(s,0);}],
 ["p2","📶","سيد الهوائيات","أنهِ القسم الثاني",function(s){return partDone(s,1);}],
 ["p3","🎛","المعدِّل","أنهِ قسم التعديل",function(s){return partDone(s,2);}],
 ["p6","🛰","الراصد","أنهِ قسم الحزم والاكتشاف",function(s){return partDone(s,5);}],
 ["p7","🚁","صياد الأنظمة","أنهِ قسم الأنظمة الحقيقية",function(s){return partDone(s,6);}],
 ["p8","🧰","المحترف","أنهِ قسم أدوات المحترف",function(s){return partDone(s,7);}],
 ["p9","🔧","مهندس الاستقبال","أنهِ قسم عتاد الاستقبال",function(s){return partDone(s,8);}],
 ["sig","📡","أستاذ الطيف","أنهِ كل فصول مسار الإشارات",function(s){return trackDone(s,"signals");}],
 ["linux","🐧","سيد الطرفية","أنهِ مسار لينكس",function(s){return trackDone(s,"linux");}],
 ["mcu","🔌","صانع الأنظمة","أنهِ مسار المتحكمات",function(s){return trackDone(s,"mcu");}],
 ["design","🎨","عين المصمم","أنهِ مسار التصميم",function(s){return trackDone(s,"design");}],
 ["cmd50","⌨","أصابع سريعة","نفّذ 50 أمراً في الطرفية",function(s){return (s.cmds||0)>=50;}],
 ["spur","🪞","كاشف الأشباح","ميّز 6 إشارات وهمية صحيحاً",function(s){return (s.spurs||0)>=6;}],
 ["er","🚑","طبيب الأنظمة","أصلح أعطال غرفة الطوارئ الثمانية",function(s){return cnt(s.er||{})>=8;}],
 ["docker","🐳","ربّان الحاويات","أنجز فصلي Docker و Git",function(s){return !!(s.done.L24&&s.done.L25);}],
 ["net","🌐","مهندس الشبكات","أنهِ مسار الشبكات",function(s){return trackDone(s,"net");}],
 ["netp","🛠","مركّب الشبكات","أنجز 6 مشاريع في محاكي الشبكات",function(s){return cnt(s.netp||{})>=6;}],
 ["home","🏠","مهندس البيت الذكي","أنجز مشاريع البيت الذكي الستة",function(s){return cnt(s.circ)>=6;}],
 ["inventor","🛠","المخترع","أنجز 15 مشروعاً في مختبر الدارات",function(s){return cnt(s.circ)>=15;}],
 ["robot","🤖","صانع الروبوتات","أنجز سيارتي تتبع الخط وتفادي العوائق",function(s){return !!(s.circ&&s.circ.linecar&&s.circ.avoidcar);}],
 ["station","📡","مهندس المحطة","أنجز مشاريع المحطة السبعة",function(s){var c=s.circ||{};return ["battery","equiproom","dishguard","rotator","powermon","intrusion","charger"].every(function(k){return c[k];});}],
 ["steps","🧭","تلميذ مجتهد","أنهِ 100 خطوة في الدروس الموجّهة",function(s){return cnt(s.steps)>=100;}],
 ["perfect","💯","علامة كاملة","أجب كل أسئلة فصل بلا خطأ",function(s){return !!s.perfect;}],
 ["m10","🎯","منفّذ المهمات","أنجز 10 مهمات",function(s){return cnt(s.missions)>=10;}],
 ["m40","🏹","قنّاص المهمات","أنجز 40 مهمة",function(s){return cnt(s.missions)>=40;}],
 ["myst","🕵","المحقق","خمّن 10 إشارات مجهولة صحيحاً",function(s){return s.myst.right>=10;}],
 ["mystStreak","🔥","عين الصقر","5 إشارات مجهولة صحيحة متتالية",function(s){return s.myst.best>=5;}],
 ["daily","☀","إشارة اليوم","أجب على إشارة اليوم",function(s){return s.dailyCount>=1;}],
 ["streak3","📅","مواظب","3 أيام متتالية",function(s){return s.streak.count>=3;}],
 ["streak7","🏆","أسبوع كامل","7 أيام متتالية",function(s){return s.streak.count>=7;}],
 ["cases","🔎","محقق ميداني","أنهِ الحالات الدراسية الثلاث",function(s){return cnt(s.cases)>=3;}],
 ["cards","🃏","ذاكرة قوية","راجع 30 بطاقة",function(s){return s.cards>=30;}],
 ["db","🗄","سيد البيانات","أنهِ مسار قواعد البيانات و API",function(s){return trackDone(s,"db");}],
 ["sec","🛡","حارس الشبكة","أنهِ مسار الأمن السيبراني",function(s){return trackDone(s,"sec");}],
 ["ai","🤖","مدرّب النماذج","أنهِ مسار الذكاء الاصطناعي",function(s){return trackDone(s,"ai");}],
 ["web","🧩","مطوّر Full-Stack","أنهِ مسار تطوير الويب",function(s){return trackDone(s,"web");}],
 ["ide","🧪","يشغّل ما يكتب","أنجز كل مهام 5 مختبرات مشاريع في مسار الويب",function(s){return (s.ideAll||0)>=5;}],
 ["audit","🔍","المدقق","أكمل ست حالات في غرفة التدقيق الأمني",function(s){return cnt(s.audit||{})>=6;}],
 ["exam1","📝","الممتحَن","انجح في أول اختبار نهائي",function(s){return Object.keys(s.exams||{}).some(function(k){return s.exams[k]>=70;});}],
 ["exam4","🎓","حامل الشهادات","انجح في أربعة اختبارات نهائية",function(s){return Object.keys(s.exams||{}).filter(function(k){return s.exams[k]>=70;}).length>=4;}],
 ["all","👑","أسطورة الأكاديمية","أنهِ كل فصول كل المسارات",function(s){return CHAPTERS.every(function(i){return s.done[i[0]];});}]];
function cnt(o){return Object.keys(o||{}).length;}
function trackDone(s,t){return chOf(t).every(function(i){return s.done[i[0]];});}
function partDone(s,pi){return NAV[pi].items.every(function(i){return s.done[i[0]];});}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
var S=(function(){var s=null;try{s=JSON.parse(store("sa-state")||"null");}catch(e){}s=s||{};
 s.xp=s.xp||0;s.done=s.done||{};s.quiz=s.quiz||{};s.missions=s.missions||{};s.badges=s.badges||{};s.streak=s.streak||{last:"",count:0};s.myst=s.myst||{right:0,run:0,best:0};s.cases=s.cases||{};s.cards=s.cards||0;s.dailyCount=s.dailyCount||0;s.daily=s.daily||"";s.cmds=s.cmds||0;s.steps=s.steps||{};s.circ=s.circ||{};s.spurs=s.spurs||0;s.exams=s.exams||{};s.audit=s.audit||{};
 try{var old=JSON.parse(store("sa-done")||"{}");for(var k in old)s.done[k]=1;}catch(e){}return s;})();
function save(){store("sa-state",JSON.stringify(S));}
function today(d){d=d||new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
function level(xp){var i=0;for(var k=0;k<LEVELS.length;k++)if(xp>=LEVELS[k][0])i=k;return i;}

(function(){var t=store("sa-theme");if(!t)t="dark";document.documentElement.dataset.theme=t;})();

/* ---------- toasts & confetti ---------- */
var toastBox=null;
function toast(html,big){if(!toastBox){toastBox=document.createElement("div");toastBox.className="toasts";document.body.appendChild(toastBox);}var t=document.createElement("div");t.className="toast"+(big?" big":"");t.innerHTML=html;toastBox.appendChild(t);setTimeout(function(){t.remove();},3700);}
function confetti(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var c=document.createElement("canvas");c.className="confetti";c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);var x=c.getContext("2d"),P=[],cols=["#ffb02e","#4ee39b","#5cc8ff","#ff8a80","#b7a8ff"];
 for(var i=0;i<140;i++)P.push({x:innerWidth/2,y:innerHeight*0.35,vx:(Math.random()-.5)*14,vy:Math.random()*-12-4,c:cols[i%5],r:Math.random()*6+3,a:Math.random()*6});
 var t0=performance.now();(function f(t){var dt=t-t0;x.clearRect(0,0,c.width,c.height);P.forEach(function(p){p.vy+=0.35;p.x+=p.vx;p.y+=p.vy;p.a+=0.2;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/2,p.r,p.r*0.6);x.restore();});if(dt<1800)requestAnimationFrame(f);else c.remove();})(t0);}

/* ---------- XP & badges ---------- */
function refreshTop(){var el=document.getElementById("xpPill");if(!el)return;var li=level(S.xp),cur=LEVELS[li][0],nxt=LEVELS[li+1]?LEVELS[li+1][0]:cur+1000,pct=Math.min(100,(S.xp-cur)/(nxt-cur)*100);
 el.querySelector(".lvl").textContent=LEVELS[li][1];el.querySelector(".bar i").style.width=pct+"%";el.querySelector(".pts").textContent=S.xp+" XP";var st=document.getElementById("streakPill");if(st)st.textContent="🔥 "+S.streak.count+" يوم";}
function addXP(n,why){if(n<=0)return;var before=level(S.xp);S.xp+=n;save();toast("<b><bdi>+"+n+" XP</bdi></b> — "+why);var after=level(S.xp);if(after>before){setTimeout(function(){toast("🎉 مستوى جديد: <b>"+LEVELS[after][1]+"</b>",true);confetti();},500);}refreshTop();checkBadges();}
function checkBadges(){BADGES.forEach(function(b){if(!S.badges[b[0]]&&b[4](S)){S.badges[b[0]]=today();save();setTimeout(function(){toast(b[1]+" شارة جديدة: <b>"+b[2]+"</b>",true);},900);}});}
function markDone(id){if(S.done[id])return;S.done[id]=today();save();var a=document.querySelector('.side a[data-id="'+id+'"]');if(a){a.classList.add("isdone");a.querySelector(".done").textContent="✓";}addXP(50,"أنهيت الفصل");confetti();}
function visit(){var t=today(),y=new Date();y.setDate(y.getDate()-1);if(S.streak.last===t)return;S.streak.count=(S.streak.last===today(y))?S.streak.count+1:1;S.streak.last=t;save();setTimeout(function(){addXP(5,"زيارة اليوم ("+S.streak.count+" يوم متتالي)");},1200);}

/* ---------- events from labs ---------- */
var LABSTATE={},READY=false;
var U={};
U.emit=function(name,obj){if(!name)return;var st=LABSTATE[name]=LABSTATE[name]||{};for(var k in obj)st[k]=obj[k];if(!READY)return;
 document.querySelectorAll('.missions[data-lab="'+name+'"]').forEach(function(box){(box._m||[]).forEach(function(m){if(S.missions[m.id])return;var ok=false;try{ok=!!m.fn(st);}catch(e){}if(ok){S.missions[m.id]=today();save();m.row.classList.add("ok");m.row.querySelector("i").textContent="✓";addXP(20,"مهمة: "+m.t);}});});};
U.event=function(kind,val){if(kind==="mystery"){if(val){S.myst.right++;S.myst.run++;S.myst.best=Math.max(S.myst.best,S.myst.run);save();addXP(5,"إشارة مجهولة صحيحة"+(S.myst.run>1?" (سلسلة "+S.myst.run+")":""));}else{S.myst.run=0;save();}checkBadges();}
 else if(kind==="daily"){var t=today();if(S.daily===t)return false;S.daily=t;S.dailyCount++;save();addXP(val?15:5,val?"إشارة اليوم صحيحة":"شاركت في إشارة اليوم");return true;}
 else if(kind==="case"){if(S.cases[val])return;S.cases[val]=today();save();addXP(30,"أنهيت حالة دراسية");confetti();}
 else if(kind==="er"){S.er=S.er||{};if(S.er[val])return;S.er[val]=today();save();addXP(30,"أصلحت عطلاً في غرفة الطوارئ");confetti();}
 else if(kind==="secaudit"){S.audit=S.audit||{};if(S.audit[val])return;S.audit[val]=today();save();addXP(30,"أكملت حالة تدقيق أمني");confetti();}
 else if(kind==="exam"){if(val.pass){addXP(100,"نجحت في الاختبار النهائي ("+val.pct+"%)");confetti();}else addXP(10,"أنهيت اختباراً تجريبياً");checkBadges();}
 else if(kind==="netproj"){S.netp=S.netp||{};if(S.netp[val])return;S.netp[val]=today();save();addXP(40,"أنجزت مشروع شبكة");confetti();}
 else if(kind==="circuit"){if(S.circ[val])return;S.circ[val]=today();save();addXP(40,"أنجزت مشروع دارة");confetti();}
 else if(kind==="step"){if(S.steps[val])return;S.steps[val]=today();save();addXP(5,"خطوة في الدرس الموجّه");}
 else if(kind==="cmd"){S.cmds++;save();if(S.cmds===50)checkBadges();}
 else if(kind==="spur"){if(val){S.spurs++;save();addXP(5,"ميّزت إشارة وهمية");}}
 else if(kind==="cards"){S.cards+=val;save();if(S.cards%10===0)addXP(10,"راجعت 10 بطاقات");checkBadges();}};
U.dailyDone=function(){return S.daily===today();};
U.G={state:function(){return S;},levels:LEVELS,badges:BADGES,nav:NAV,chapters:CHAPTERS,tracks:TRACKS,trackIds:TRACK_IDS,chOf:chOf,isCh:isCh,trackOf:trackOf,level:level,save:save,gloss:GLOSS,
 exportCode:function(){return btoa(unescape(encodeURIComponent(JSON.stringify(S))));},
 importCode:function(c){try{var o=JSON.parse(decodeURIComponent(escape(atob(c.trim()))));if(typeof o.xp!=="number")return false;for(var k in o)S[k]=o[k];save();return true;}catch(e){return false;}}};

/* ---------- shell ---------- */
function curTrack(){var b=document.body,t=b.dataset.track;if(t)return t;var p=b.dataset.page||"";return isCh(p)?trackOf(p):"signals";}
function shell(){
 var b=document.body,root=b.dataset.root||"",page=b.dataset.page||"",main=document.querySelector("main"),tr=curTrack(),T=TRACKS[tr];if(!main)return;
 if(isCh(page)){S.last={id:page,href:location.pathname.split("/").slice(-2).join("/"),t:(document.querySelector("main h1")||{}).textContent||page};var it=ALL.filter(function(i){return i[0]===page;})[0];if(it)S.last.href=it[1];save();}
 var pb=document.createElement("div");pb.className="progressbar";pb.innerHTML="<i></i>";b.appendChild(pb);
 var top=document.createElement("div");top.className="topbar";
 top.innerHTML='<button class="iconbtn" id="menuBtn" aria-label="القائمة">☰</button><a class="brand" href="'+root+'index.html"><svg class="logo" viewBox="0 0 30 30"><path d="M2 15 Q6 4 10 15 T18 15 T26 15"/></svg><b>الأكاديمية'+(T?' <span>'+T.name+'</span>':'')+'</b></a><div class="spacer"></div><a class="iconbtn" href="'+root+'search.html" title="البحث في كل الدروس" aria-label="بحث">🔍</a><span class="streak" id="streakPill"></span><a class="xp" id="xpPill" href="'+root+'journey.html" title="رحلتي"><span class="lvl"></span><span class="bar"><i></i></span><span class="pts"></span></a><button class="iconbtn" id="themeBtn" aria-label="الوضع الليلي أو النهاري">☾ / ☀</button>';
 var lay=document.createElement("div");lay.className="layout";var side=document.createElement("nav");side.className="side";
 var h='<a href="'+root+'index.html" data-id="portal"'+(page==="portal"?' class="cur"':'')+'><span class="num">⌂</span>البوابة: كل المسارات</a><a href="'+root+'journey.html" data-id="J"'+(page==="J"?' class="cur"':'')+'><span class="num">🏅</span>رحلتي ومستواي</a><a href="'+root+'exam.html" data-id="EX"'+(page==="EX"?' class="cur"':'')+'><span class="num">📝</span>الاختبارات النهائية</a><a href="'+root+'certificate.html" data-id="CE"'+(page==="CE"?' class="cur"':'')+'><span class="num">🎓</span>الشهادات</a><a href="'+root+'paths.html" data-id="PA"'+(page==="PA"?' class="cur"':'')+'><span class="num">🧭</span>مسارات التعلم المهنية</a>';
 h+='<div class="tracks">'+TRACK_IDS.map(function(t){var c=chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length;return '<a href="'+root+TRACKS[t].home+'" class="'+(t===tr&&page!=="portal"&&page!=="J"?"on":"")+'" title="'+TRACKS[t].name+'"><b>'+TRACKS[t].ic+'</b><small>'+TRACKS[t].name.split(" ")[0]+'</small><i style="width:'+Math.round(d/c.length*100)+'%"></i></a>';}).join("")+'</div>';
 if(T&&page!=="portal"&&page!=="J"){h+='<a href="'+root+T.home+'" data-id="home-'+tr+'" class="'+(page==="home-"+tr?"cur":"")+'"><span class="num">'+T.ic+'</span>صفحة المسار</a>';
 T.nav.forEach(function(p){var nums=p.items.filter(function(i){return isCh(i[0]);}),dn=nums.filter(function(i){return S.done[i[0]];}).length;h+='<div class="part"><span>'+p.part+'</span>'+(nums.length?'<em>'+dn+'/'+nums.length+'</em>':'')+'</div>';
  p.items.forEach(function(i){var d=S.done[i[0]];h+='<a href="'+root+i[1]+'" data-id="'+i[0]+'" class="'+(i[0]===page?"cur ":"")+(d?"isdone":"")+'"><span class="num">'+i[0].replace(/^[LMDNBSI]0?/,"")+'</span><span>'+i[2]+'</span><span class="done">'+(d?"✓":"")+'</span></a>';});});}
 side.innerHTML=h;b.insertBefore(top,main);b.insertBefore(lay,main);lay.appendChild(side);lay.appendChild(main);
 var cur=side.querySelector(".cur");if(cur)setTimeout(function(){cur.scrollIntoView({block:"center"});},50);
 document.getElementById("themeBtn").onclick=function(){var t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;store("sa-theme",t);};
 document.getElementById("menuBtn").onclick=function(){b.classList.toggle("menu-open");};
 var FLAT=[];if(T&&page!=="J")T.nav.forEach(function(p){p.items.forEach(function(i){FLAT.push(i);});});
 var idx=-1;FLAT.forEach(function(i,k){if(i[0]===page)idx=k;});
 if(idx>=0){var pn=document.createElement("div");pn.className="pn";var s="";if(idx>0){var p=FLAT[idx-1];s+='<a href="'+root+p[1]+'"><small>السابق</small>'+p[2]+'</a>';}else s+="<span></span>";if(idx<FLAT.length-1){var n=FLAT[idx+1];s+='<a href="'+root+n[1]+'"><small>التالي</small>'+n[2]+'</a>';}pn.innerHTML=s;main.appendChild(pn);}
 var f=document.createElement("footer");f.className="foot";f.textContent="الأكاديمية — منصة تعلم تفاعلية. تعمل بالكامل بدون اتصال بالإنترنت. تقدّمك محفوظ على هذا المتصفح.";main.appendChild(f);offlineUI(f);
 addEventListener("scroll",function(){var d=document.documentElement,p=d.scrollTop/(d.scrollHeight-d.clientHeight||1);pb.firstChild.style.width=(p*100)+"%";},{passive:true});
 refreshTop();}

function meta(){var page=document.body.dataset.page;if(!isCh(page))return;var k=document.querySelector("main .kicker");if(!k)return;
 var q=0;document.querySelectorAll(".quiz script").forEach(function(s){try{q+=JSON.parse(s.textContent).length;}catch(e){}});var m=0;document.querySelectorAll(".missions script").forEach(function(s){try{m+=JSON.parse(s.textContent).length;}catch(e){}});
 var words=(document.querySelector("main").innerText||"").split(/\s+/).length,labs=document.querySelectorAll("[data-lab]").length,mins=Math.max(5,Math.round(words/170+labs*3));
 k.insertAdjacentHTML("beforeend",'<span class="chip">⏱ ~'+mins+' دقيقة</span><span class="chip">🧪 '+labs+' مختبر</span><span class="chip sig">⭐ حتى '+(q*10+m*20+50)+' XP</span>'+(S.done[page]?'<span class="chip" style="color:var(--ok);border-color:var(--ok)">✓ منجز</span>':''));}

function missions(){var page=document.body.dataset.page||"";document.querySelectorAll(".missions").forEach(function(box){var data;try{data=JSON.parse(box.querySelector("script").textContent);}catch(e){return;}var lab=box.dataset.lab;
 var h=document.createElement("h4");h.textContent="مهمات المختبر";box.appendChild(h);box._m=[];
 data.forEach(function(d,i){var id=page+"-"+lab+"-"+i,row=document.createElement("div");row.className="mission"+(S.missions[id]?" ok":"");row.innerHTML="<i>"+(S.missions[id]?"✓":"")+"</i><span></span><small>+20 XP</small>";row.querySelector("span").innerHTML=d.t;box.appendChild(row);
  var fn=null;try{fn=new Function("s","return ("+d.c+");");}catch(e){}if(fn)box._m.push({id:id,t:row.querySelector("span").textContent,fn:fn,row:row});});});}

function tooltips(){var main=document.querySelector("main");if(!main)return;var terms=Object.keys(GLOSS).sort(function(a,b){return b.length-a.length;}),used={};
 var skip=function(n){for(var p=n.parentNode;p&&p!==main;p=p.parentNode){if(p.nodeType!==1)continue;var t=p.tagName;if(/^(SCRIPT|STYLE|H1|H2|H3|H4|A|CODE|BDI|BUTTON|LABEL|OUTPUT|TH)$/.test(t)||p.classList.contains("lab")||p.classList.contains("quiz")||p.classList.contains("tip")||p.classList.contains("missions")||p.classList.contains("kicker"))return true;}return false;};
 var walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,null),nodes=[],n;while((n=walker.nextNode()))if(n.nodeValue.trim()&&!skip(n))nodes.push(n);
 nodes.forEach(function(node){terms.forEach(function(term){if(used[term]||!node.parentNode)return;var i=node.nodeValue.indexOf(term);if(i<0)return;used[term]=1;var mid=node.splitText(i);var rest=mid.splitText(term.length);var sp=document.createElement("span");sp.className="tip";sp.tabIndex=0;sp.setAttribute("data-tip",GLOSS[term]);sp.textContent=mid.nodeValue;mid.parentNode.replaceChild(sp,mid);sp.onclick=function(){sp.classList.toggle("show");};node=rest;});});}

function reveal(){if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});},{rootMargin:"0px 0px -40px 0px"});
 document.querySelectorAll("main > h2, main > p, main > .box, main > .lab, main > table, main > ul, main > ol, main > .missions, main > .grid-parts, main > .stats").forEach(function(e){e.classList.add("rv");io.observe(e);});}

/* ---------- helpers ---------- */
U.C={amber:"#EF9F27",purple:"#7F77DD",gray:"#888780",red:"#E24B4A",blue:"#378ADD",green:"#639922",teal:"#1D9E75",coral:"#D85A30"};
U.el=function(tag,cls,html,parent){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(parent)parent.appendChild(e);return e;};
U.clamp=function(v,a,b){return Math.max(a,Math.min(b,v));};
U.log10=function(x){return Math.log(x)/Math.LN10;};
U.path=function(pts){var s="";for(var i=0;i<pts.length;i++){s+=(i?"L":"M")+pts[i][0].toFixed(1)+" "+pts[i][1].toFixed(1);}return s;};
U.randn=function(){var u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};
U.fft=function(re,im){var n=re.length,i,j,bit,len,k,t;for(i=1,j=0;i<n;i++){bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(len=2;len<=n;len<<=1){var ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);for(i=0;i<n;i+=len){var cr=1,ci=0;for(k=0;k<len/2;k++){var a=i+k,b=a+len/2,vr=re[b]*cr-im[b]*ci,vi=re[b]*ci+im[b]*cr;re[b]=re[a]-vr;im[b]=im[a]-vi;re[a]+=vr;im[a]+=vi;t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}};
U.erfc=function(x){var z=Math.abs(x),t=1/(1+0.5*z),r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));return x>=0?r:2-r;};
U.Q=function(x){return 0.5*U.erfc(x/Math.SQRT2);};
U.besselJ=function(n,x){var s=0,f=function(k){var r=1;for(var i=2;i<=k;i++)r*=i;return r;};for(var k=0;k<40;k++){var term=Math.pow(-1,k)*Math.pow(x/2,2*k+n)/(f(k)*f(k+n));s+=term;if(Math.abs(term)<1e-12&&k>n)break;}return s;};
U.fmtHz=function(f){var a=Math.abs(f);if(a>=1e9)return (f/1e9).toFixed(a>=1e10?1:2)+" GHz";if(a>=1e6)return (f/1e6).toFixed(a>=1e8?0:(a>=1e7?1:2))+" MHz";if(a>=1e3)return (f/1e3).toFixed(a>=1e5?0:1)+" kHz";return f.toFixed(0)+" Hz";};
U.fmtLen=function(m){if(m>=1000)return (m/1000).toLocaleString("en",{maximumFractionDigits:m>=1e5?0:1})+" km";if(m>=1)return m.toFixed(m>=10?0:2)+" m";if(m>=0.01)return (m*100).toFixed(m>=0.1?0:1)+" cm";return (m*1000).toFixed(1)+" mm";};
U.fmtW=function(mw){var w=mw/1000,u=[[1,"W"],[1e-3,"mW"],[1e-6,"µW"],[1e-9,"nW"],[1e-12,"pW"],[1e-15,"fW"],[1e-18,"aW"]];for(var i=0;i<u.length;i++){if(w>=u[i][0])return (w/u[i][0]).toPrecision(3)+" "+u[i][1];}return (w/1e-18).toPrecision(3)+" aW";};
U.fmtDb=function(v){return (v>0?"+":"")+v.toFixed(Math.abs(v)<10?1:0)+" dB";};
U.wfColor=function(v){v=U.clamp(v,0,1);var s=[[8,12,35],[30,70,170],[235,150,40],[255,240,200]],p=v*3,i=Math.min(2,Math.floor(p)),u=p-i,a=s[i],b=s[i+1];return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];};
function labOf(node){var l=node&&node.closest?node.closest("[data-lab]"):null;return l?l.dataset.lab:null;}
U.lab=function(el,title){el.classList.add("lab");if(title)U.el("div","labtitle",title,el);return el;};
U.controls=function(parent,defs,cb){var g=U.el("div","ctl",null,parent),api={};
 defs.forEach(function(d){U.el("label",null,d.label,g);var i=document.createElement("input");i.type="range";i.min=d.min;i.max=d.max;i.step=d.step||1;i.value=d.value;i.setAttribute("aria-label",d.label);g.appendChild(i);var o=U.el("output",null,"",g);
  var upd=function(){o.textContent=d.fmt?d.fmt(+i.value):i.value;};upd();i.addEventListener("input",function(){upd();if(cb)cb();var x={};x[d.id]=+i.value;U.emit(labOf(g),x);});api[d.id]=i;api["_o_"+d.id]=upd;});
 api.v=function(id){return +api[id].value;};api.set=function(id,v){api[id].value=v;api["_o_"+id]();};return api;};
U.seg=function(parent,opts,value,cb,key){var w=U.el("div","seg",null,parent),bs={},api={value:value};key=key||"seg";
 opts.forEach(function(o){var b=U.el("button",null,o[1],w);b.type="button";bs[o[0]]=b;b.onclick=function(){api.set(o[0]);if(cb)cb(o[0]);var x={};x[key]=o[0];U.emit(labOf(w),x);};});
 api.set=function(v){api.value=v;for(var k in bs)bs[k].classList.toggle("on",k===v);};api.set(value);return api;};
U.checks=function(parent,defs,cb){var w=U.el("div","chk",null,parent),api={};defs.forEach(function(d){var l=U.el("label",null,"",w);var i=document.createElement("input");i.type="checkbox";i.checked=!!d.value;l.appendChild(i);l.appendChild(document.createTextNode(" "+d.label));i.onchange=function(){if(cb)cb();var x={};x[d.id]=i.checked;U.emit(labOf(w),x);};api[d.id]=i;});api.v=function(id){return api[id].checked;};return api;};
U.cards=function(parent,defs){var w=U.el("div","cards",null,parent),api={};defs.forEach(function(d){var c=U.el("div","card",'<div class="cl">'+d[1]+'</div><div class="cv"></div>',w);api[d[0]]=c.querySelector(".cv");});
 api.set=function(id,t,color){api[id].textContent=t;api[id].style.color=color||"";};return api;};
U.svg=function(parent,w,h){var d=U.el("div",null,null,parent);d.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg"></svg>';return d.firstChild;};
U.canvas=function(parent,w,h){var c=document.createElement("canvas");c.width=w;c.height=h;parent.appendChild(c);return c;};
U.txt=function(x,y,t,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+(o.size||12)+'" text-anchor="'+(o.anchor||"start")+'" fill="'+(o.fill||"currentColor")+'"'+(o.weight?' font-weight="'+o.weight+'"':'')+(o.dom?' dominant-baseline="central"':'')+' font-family="Plex Ar,Segoe UI,Tahoma,Arial,sans-serif">'+t+'</text>';};
U.visible=function(el){var st={v:true};if("IntersectionObserver" in window){st.v=false;new IntersectionObserver(function(e){st.v=e[0].isIntersecting;}).observe(el);}return st;};
U.every=function(el,ms,fn){var vis=U.visible(el);setInterval(function(){if(vis.v&&!document.hidden)fn();},ms);};
U.anim=function(el,fn){var vis=U.visible(el),last=null;function f(ts){if(last===null)last=ts;var dt=Math.min(0.1,(ts-last)/1000);last=ts;if(vis.v&&!document.hidden)fn(dt);requestAnimationFrame(f);}requestAnimationFrame(f);};
U.Waterfall=function(canvas){this.c=canvas;this.x=canvas.getContext("2d");this.clear();};
U.Waterfall.prototype.clear=function(){this.x.fillStyle="rgb(8,12,35)";this.x.fillRect(0,0,this.c.width,this.c.height);};
U.Waterfall.prototype.push=function(vals){var W=this.c.width,H=this.c.height,img=this.x.createImageData(W,1);for(var i=0;i<W;i++){var k=Math.floor(i/W*vals.length),c=U.wfColor(vals[k]);img.data[4*i]=c[0];img.data[4*i+1]=c[1];img.data[4*i+2]=c[2];img.data[4*i+3]=255;}
 this.x.drawImage(this.c,0,0,W,H-1,0,1,W,H-1);this.x.putImageData(img,0,0);};
U.frame=function(W,H,x0,x1,y0,y1){return '<rect x="'+x0+'" y="'+y0+'" width="'+(x1-x0)+'" height="'+(y1-y0)+'" fill="none" stroke="currentColor" stroke-opacity=".25"/>';};

/* ---------- quiz ---------- */
function quiz(el){var data;try{data=JSON.parse(el.querySelector("script").textContent);}catch(e){return;}
 var page=document.body.dataset.page,ans=0,right=0;U.el("h2",null,"اختبر نفسك",el);var sc=U.el("div","score","",null);
 data.forEach(function(q,qi){var b=U.el("div","qq",null,el);U.el("div","qp",(qi+1)+". "+q.q,b);var ex=U.el("div","qe",q.e||"",null),done=false;
  q.o.forEach(function(o,oi){var btn=U.el("button","qo",o,b);btn.type="button";btn.onclick=function(){if(done)return;done=true;ans++;if(oi===q.a){right++;btn.classList.add("right");}else{btn.classList.add("wrong");b.querySelectorAll(".qo")[q.a].classList.add("right");}ex.style.display="block";
   if(ans===data.length){var pc=Math.round(right/data.length*100);sc.textContent="نتيجتك: "+right+" من "+data.length+" ("+pc+"%)"+(pc>=70?" — ممتاز!":" — راجع الفصل وجرّب مرة ثانية (أعد تحميل الصفحة)");
    if(page){var best=S.quiz[page]||0;if(right>best){S.quiz[page]=right;save();addXP((right-best)*10,"إجابات صحيحة");}if(pc===100&&!S.perfect){S.perfect=page;save();checkBadges();}if(pc>=70)markDone(page);}}};});
  b.appendChild(ex);});el.appendChild(sc);}

/* ---------- offline (service worker) ---------- */
var OFF=(function(){
 if(!SW_SRC||!("serviceWorker" in navigator)||!/^https?:$/.test(location.protocol))return null;
 var base=SW_SRC.replace(/(en\/)?assets\/js\/core\.js.*$/,"");
 navigator.serviceWorker.register(base+"sw.js").catch(function(){});
 return {base:base,lang:/\/en\/assets\/js\/core\.js/.test(SW_SRC)?"en":"ar"};
})();
function offlineUI(f){
 if(!OFF)return;
 var w=document.createElement("div");w.className="offl";var st=store("sa-offline");
 w.innerHTML='<button class="btn" type="button">⬇ نزّل الأكاديمية للعمل بدون إنترنت</button><span class="offl-st">'+(st?"✓ محمّلة على هذا الجهاز":"")+'</span><div class="offl-p" hidden></div>';
 f.appendChild(w);var p=w.querySelector(".offl-p"),btn=w.querySelector("button");
 btn.onclick=function(){
  p.hidden=false;p.innerHTML='<div class="cap">⏳ …</div>';
  fetch(OFF.base+"offline.json",{cache:"no-cache"}).then(function(r){return r.json();}).then(function(M){
   var h='<div class="cap">الصفحات والدروس والمختبرات: <b>'+M[OFF.lang+"_mb"]+' MB</b></div>';
   if(M.clang)h+='<label><input type="checkbox" data-v="clang" checked> مترجم C++ الحقيقي clang ('+M.clang_mb+' MB)</label>';
   if(M.pyodide)h+='<label><input type="checkbox" data-v="pyodide" checked> بايثون Pyodide ('+M.pyodide_mb+' MB)</label>';
   h+='<button class="btn" type="button">ابدأ التنزيل</button><div class="offl-bar"><i></i></div><div class="cap offl-msg"></div>';
   p.innerHTML=h;
   p.querySelector("button").onclick=function(){
    var go=this;go.disabled=true;
    var list=M[OFF.lang].slice();p.querySelectorAll("input[data-v]").forEach(function(c){if(c.checked)list=list.concat(M[c.dataset.v]);});
    list=list.map(function(x){return OFF.base+x;});
    navigator.serviceWorker.ready.then(function(reg){
     var ch=new MessageChannel(),bar=p.querySelector(".offl-bar i"),msg=p.querySelector(".offl-msg");
     ch.port1.onmessage=function(e){var d=e.data;bar.style.width=Math.round((d.done+d.fail)/d.total*100)+"%";msg.textContent=(d.done+d.fail)+" / "+d.total;
      if(d.end){go.disabled=false;if(!d.fail){store("sa-offline",M.v);w.querySelector(".offl-st").textContent="✓ محمّلة على هذا الجهاز";msg.textContent="✓ تم. الأكاديمية تعمل الآن بدون إنترنت على هذا المتصفح.";}else msg.textContent="⚠ فشل تنزيل "+d.fail+" ملفاً. أعد المحاولة بعد التأكد من الاتصال.";}};
     reg.active.postMessage({type:"cacheAll",list:list},[ch.port2]);
    });
   };
  }).catch(function(){p.innerHTML='<div class="cap">⚠ تعذّر الوصول للخادم.</div>';});
 };
}

window.U=U;window.LABS=window.LABS||{};
document.addEventListener("DOMContentLoaded",function(){
 shell();missions();
 document.querySelectorAll("[data-lab]:not(.missions)").forEach(function(el){var n=el.dataset.lab,f=window.LABS[n];if(!f){el.textContent="(مختبر غير موجود: "+n+")";return;}try{f(el);}catch(e){console.error("lab "+n,e);el.textContent="حدث خطأ في المختبر "+n;}});
 document.querySelectorAll(".quiz").forEach(quiz);
 meta();tooltips();reveal();visit();checkBadges();
 setTimeout(function(){READY=true;},1200);
});
})();
