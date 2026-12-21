(function(){
"use strict";
var SW_SRC=(document.currentScript||{}).src||"";
var TRACKS={
 signals:{name:"Signals &amp; Communications",ic:"📡",home:"signals.html",desc:"From the wave to identifying signals on the waterfall and building a receiving station",nav:[
 {part:"Part 1: Fundamentals",items:[["01","chapters/01-wave.html","Signals and waves"],["02","chapters/02-decibel.html","The decibel"],["03","chapters/03-fourier.html","Time and frequency: Fourier"],["04","chapters/04-spectrum.html","Reading the spectrum and the waterfall"],["05","chapters/05-noise.html","Noise and the signal-to-noise ratio"],["06","chapters/06-sampling.html","Sampling and aliasing"],["07","chapters/07-iq.html","Complex representation"],["08","chapters/08-mixing.html","Mixing and frequency conversion"],["09","chapters/09-filters.html","Filters"]]},
 {part:"Part 2: Propagation and antennas",items:[["10","chapters/10-radiation.html","How a wave is generated and radiated"],["11","chapters/11-propagation.html","Propagation and the link budget"],["12","chapters/12-antennas.html","Antennas"]]},
 {part:"Part 3: Modulation",items:[["13","chapters/13-carrier.html","The carrier and bandwidth"],["14","chapters/14-analog.html","Analog modulation"],["15","chapters/15-digital.html","Digital modulation"],["16","chapters/16-ofdm-spread.html","Multicarrier and spread spectrum"],["17","chapters/17-compare.html","Which modulation is strongest?"],["18","chapters/18-access.html","Sharing the channel"]]},
 {part:"Part 4: Coding and encryption",items:[["19","chapters/19-coding.html","Coding, error correction and encryption"]]},
 {part:"Part 5: The receive chain",items:[["20","chapters/20-chain.html","From the antenna to the image"]]},
 {part:"Part 6: Bands and detection",items:[["21","chapters/21-bands.html","The spectrum map and bands"],["22","chapters/22-detection.html","Detecting signals"],["23","chapters/23-df.html","Direction finding and location"],["24","chapters/24-doppler.html","The Doppler effect"],["25","chapters/25-sounds.html","The sounds of signals"]]},
 {part:"Part 7: Real systems",items:[["26","chapters/26-broadcast.html","FM, AM and aviation"],["27","chapters/27-pmr.html","Handheld radios: DMR and TETRA"],["28","chapters/28-wifi.html","Wi-Fi"],["29","chapters/29-bluetooth.html","Bluetooth"],["30","chapters/30-lora.html","LoRa and LoRaWAN"],["31","chapters/31-rc.html","Control links: ELRS and Crossfire"],["32","chapters/32-video.html","Drone video: FPV and DJI"],["33","chapters/33-antennas-field.html","Antennas in the field"]]},
 {part:"Part 8: Pro tools",items:[["34","chapters/34-sdr.html","SDR hardware and software"],["35","chapters/35-recording.html","Recording and analyzing a signal"],["36","chapters/36-radar.html","Radar"],["37","chapters/37-satellites.html","Satellites"],["38","chapters/38-interference.html","Interference and its sources"],["39","chapters/39-ml.html","Classification with AI"],["40","chapters/40-cases.html","Case studies"]]},
 {part:"Part 9: Receive hardware",items:[["41","chapters/41-lna.html","The low-noise amplifier"],["42","chapters/42-lnb.html","The dish feed (LNB) and frequency conversion"],["43","chapters/43-frontend.html","Filters and auxiliary hardware"],["44","chapters/44-cables.html","Cables and connectors"],["45","chapters/45-imd.html","Saturation and intermodulation"],["46","chapters/46-spurs.html","Real or spurious?"],["47","chapters/47-clock.html","Frequency accuracy and oscillators"],["48","chapters/48-station.html","Designing a receiving station"]]},
  {part:"Part 10: Modern systems and pro tools",items:[["49","chapters/49-5g.html","5G"],["50","chapters/50-adsb.html","Aircraft and ships: ADS-B and AIS"],["51","chapters/51-pager.html","The POCSAG pager"],["52","chapters/52-gnss.html","Detecting interference on positioning"],["53","chapters/53-flowgraph.html","GNU Radio flowgraph builder"],["54","chapters/54-horizon.html","Link planning: the horizon and Fresnel"]]},
  {part:"Part Eleven: Signal Processing in Code",items:[["55","chapters/55-python.html","Python notebook: IQ and the spectrum"],["56","chapters/56-dsp-filters.html","Filters and FM demodulation in code"],["57","chapters/57-dsp-digital.html","QPSK and pulse shaping in code"],["58","chapters/58-receiver.html","Build the receiver yourself"]]},
 {part:"Practice &amp; Review",items:[["A","atlas.html","Signal Identification Atlas"],["R","review.html","Review cards"],["G","glossary.html","Glossary"]]}
]},
 linux:{name:"Linux",ic:"🐧",home:"linux/index.html",desc:"29 chapters with guided lessons on a realistic terminal: from your first command to Docker, Git and hardening, plus an Emergency Room with real faults",nav:[
  {part:"Linux: Fundamentals",items:[["L01","linux/01-intro.html","What is Linux? Your first commands"],["L02","linux/02-fs.html","The filesystem and navigation"],["L03","linux/03-files.html","Managing files and folders"],["L04","linux/nano.html","Editing files with the nano editor"],["L05","linux/04-text.html","Reading and searching text"],["L06","linux/pipes.html","Pipes and redirection"],["L07","linux/find.html","Finding files and space"]]},
  {part:"Linux: System administration",items:[["L08","linux/05-perms.html","Permissions and ownership"],["L09","linux/users.html","Users, groups and sudo"],["L10","linux/processes.html","Processes and background jobs"],["L11","linux/06-services.html","Services and systemd"],["L12","linux/packages.html","Installing software with apt"]]},
  {part:"Linux: Networking, security and automation",items:[["L13","linux/07-network.html","Networking: addresses and diagnosis"],["L14","linux/ssh.html","SSH and keys"],["L15","linux/firewall.html","The firewall and security"],["L16","linux/disks.html","Disks and archiving"],["L17","linux/env.html","Variables and aliases"],["L18","linux/08-scripts.html","Writing bash scripts"],["L19","linux/cron.html","Scheduling with cron"],["L20","linux/capstone.html","Capstone project"]]},
  {part:"Linux: Professional",items:[["L21","linux/regex.html","Regular expressions"],["L22","linux/performance.html","Performance monitoring"],["L23","linux/logs.html","Logs and rotation"],["L24","linux/docker.html","Docker containers"],["L25","linux/git.html","Version control with Git"],["L26","linux/myservice.html","Write your own service"],["L27","linux/hardening.html","Hardening the server"],["L28","linux/raspberrypi.html","The Raspberry Pi from the terminal"]]},
  {part:"Linux: The Emergency Room",items:[["L29","linux/emergency.html","🚑 The Emergency Room: 8 real faults"]]},
  {part:"Linux: References",items:[["LX","linux/cheatsheet.html","Command reference"]]}]},
 mcu:{name:"Microcontrollers and embedded systems",ic:"🔌",home:"mcu/index.html",desc:"An interactive parts encyclopedia, a complete circuit-building lab, and 28 projects: robots, agriculture, security, and the smart home",nav:[
  {part:"Microcontrollers: Fundamentals",items:[["M01","mcu/01-boards.html","Which board for which job?"],["M02","mcu/02-electric.html","The electricity you need"],["M03","mcu/parts-basic.html","The basic parts"]]},
  {part:"Microcontrollers: Parts and components",items:[["M04","mcu/03-gpio.html","Buttons, switches and inputs"],["M05","mcu/sensors.html","Sensors"],["M06","mcu/outputs.html","LEDs, displays and sounds"],["M07","mcu/06-actuators.html","Motors and relays"],["M08","mcu/power.html","Power, batteries and protection"]]},
  {part:"Microcontrollers: Programming and communication",items:[["M09","mcu/04-analog.html","Analog and pulse-width modulation"],["M10","mcu/05-buses.html","Communication: UART, I2C and SPI"],["M11","mcu/07-boards2.html","ESP32, Raspberry Pi and Radxa"],["M12","mcu/08-plc.html","The industrial PLC"]]},
  {part:"Smart home projects",items:[["M13","mcu/circuit-lab.html","Circuit lab: how to build a circuit"],["M14","mcu/sh-light.html","Project: automatic lighting"],["M15","mcu/sh-alarm.html","Project: a motion alarm"],["M16","mcu/sh-climate.html","Project: smart cooling"],["M17","mcu/sh-door.html","Project: a smart door"],["M18","mcu/sh-gas.html","Project: a gas alarm"],["M19","mcu/sh-home.html","Project: the complete smart home"]]},
  {part:"Microcontrollers: Engineer's tools",items:[["M20","mcu/scope.html","Oscilloscope"],["M21","mcu/calc.html","Engineer's calculators"],["M22","mcu/interrupts.html","Interrupts and timing"],["M23","mcu/pid.html","PID automatic control"]]},
  {part:"The projects gallery",items:[["MP","mcu/projects.html","🗂 All projects"]]},
  {part:"Projects: Robots and motion",items:[["MP01", "mcu/p-linecar.html", "Line-following car"], ["MP02", "mcu/p-avoidcar.html", "Obstacle-avoiding car"], ["MP03", "mcu/p-parking.html", "Automatic parking barrier"]]},
  {part:"Projects: Agriculture and environment",items:[["MP04", "mcu/p-irrigation.html", "Smart automatic irrigation"], ["MP05", "mcu/p-greenhouse.html", "The greenhouse"], ["MP06", "mcu/p-tank.html", "The water tank"], ["MP07", "mcu/p-aquarium.html", "The aquarium"], ["MP08", "mcu/p-weather.html", "Weather station"], ["MP09", "mcu/p-streetlight.html", "Solar street light"]]},
  {part:"Projects: Security and access",items:[["MP10", "mcu/p-keylock.html", "Keypad lock"], ["MP11", "mcu/p-rfid.html", "Card access"], ["MP12", "mcu/p-parksensor.html", "Rear parking sensor"], ["MP13", "mcu/p-fire.html", "Fire suppression system"], ["MP14", "mcu/p-claplamp.html", "Clap-activated lamp"], ["MP15", "mcu/p-alarmclock.html", "Smart dawn alarm clock"]]},
  {part:"Projects: Station projects",items:[["MP16", "mcu/p-battery.html", "Station battery monitor"], ["MP17", "mcu/p-equiproom.html", "The equipment room"], ["MP18", "mcu/p-dishguard.html", "Dish wind protection"], ["MP19", "mcu/p-rotator.html", "Antenna rotator"], ["MP20", "mcu/p-powermon.html", "Load monitor"], ["MP21", "mcu/p-intrusion.html", "After-hours station alarm"], ["MP22", "mcu/p-charger.html", "The smart charger"]]},
  {part:"Microcontrollers: References",items:[["MX","mcu/parts.html","The encyclopedia of all the parts"]]}]},
 net:{name:"Networking",ic:"🌐",home:"net/index.html",desc:"From the cable and the switch to VLANs, routing, the internet and VoIP, with a network simulator where you build and test with ping",nav:[
  {part:"Networking: Fundamentals",items:[["N01","net/01-what.html","What is a network? The devices"],["N02","net/02-layers.html","Layers: how a message travels"],["N03","net/03-cables.html","Cables and connections"],["N04","net/04-mac.html","MAC addresses and the switch"]]},
  {part:"Networking: Addressing",items:[["N05","net/05-ip.html","IP addresses: public and private"],["N06","net/06-mask.html","The mask and subnets"],["N07","net/07-subnetting.html","Subnetting practice"],["N08","net/08-dhcp-dns.html","DHCP and DNS"],["N09","net/09-nat.html","The gateway, NAT and the internet"]]},
  {part:"Networking: Build your network",items:[["N10","net/10-first.html","The simulator: your first network"],["N11","net/11-dhcp-lab.html","Lab: automatic addressing"],["N12","net/12-routing.html","The router and routing"],["N13","net/13-internet.html","Lab: getting out to the internet"],["N14","net/14-vlan.html","VLANs: splitting the switch"],["N15","net/15-wan.html","Connecting remote branches"],["N16","net/16-wifi.html","Wireless networks"]]},
  {part:"Networking: Services and professional skills",items:[["N17","net/17-voip.html","Voice over IP (VoIP)"],["N18","net/18-security.html","Security and the firewall"],["N19","net/19-troubleshoot.html","Troubleshooting: fix the network"],["N20","net/20-office.html","Capstone: an office network"]]},
  {part:"Networking: Professional",items:[["N21","net/21-ipv6.html","IPv6: the new generation"],["N22","net/22-packets.html","Analyze packets like Wireshark"],["N23","net/23-cli.html","The router and switch CLI"],["N24","net/24-stp.html","Loops and STP"],["N25","net/25-ospf.html","Dynamic routing with OSPF"],["N26","net/26-vpn.html","WireGuard secure tunnels"],["N27","net/27-power.html","Port and power planning"]]},
  {part:"Networking: Reference",items:[["NX","net/simulator.html","The free simulator"]]}]},
 design:{name:"Design",ic:"🎨",home:"design/index.html",desc:"Principles of design, color and type, then workshops: a dashboard with automatic grading, the flaws game, and a brand identity generator",nav:[
  {part:"Design",items:[["D01","design/01-principles.html","Principles of visual design"],["D02","design/02-color.html","The colors"],["D03","design/03-contrast.html","Contrast and readability"],["D04","design/04-type.html","Fonts and Arabic typography"],["D05","design/05-grid.html","Spacing and grids"],["D06","design/06-ui.html","UI and user-experience design"]]},
  {part:"Design: Professional workshops",items:[["D07","design/07-dashboard.html","The dashboard workshop"],["D08","design/08-flaws.html","Game: spot the design mistakes"],["D09","design/09-brand.html","The visual identity generator"],["D10","design/10-accessibility.html","Design for everyone: color blindness"],["D11","design/11-charts.html","Choosing a chart"],["D12","design/12-motion.html","Motion and transitions"],["D13","design/13-responsive.html","Responsive interfaces"]]},
  {part:"Design: Capstone project",items:[["D14","design/14-capstone.html","A receiving-station interface"]]}]},
 db:{name:"Databases &amp; API",ic:"🗄",home:"db/index.html",desc:"SQL on a real database inside the browser, then HTTP, REST and JSON, ending with building a complete API",nav:[
  {part:"Databases: SQL",items:[["B01","db/01-intro.html","What is a database?"],["B02","db/02-select.html","Querying: SELECT and WHERE"],["B03","db/03-group.html","Sorting and grouping"],["B04","db/04-join.html","Joining tables with JOIN"],["B05","db/05-modify.html","Insert, update and delete"]]},
  {part:"Databases: Design and performance",items:[["B06","db/06-design.html","Table design and normalization"],["B07","db/07-index.html","Indexes and performance"]]},
  {part:"APIs",items:[["B08","db/08-http.html","HTTP and REST APIs"],["B09","db/09-json.html","JSON and API design"],["B10","db/10-security.html","Securing the database and API"],["B11","db/11-capstone.html","Capstone: a complete API"]]},
  {part:"Databases: Reference",items:[["BX","db/playground.html","The free SQL editor"]]}]},
 sec:{name:"Cybersecurity",ic:"🛡",home:"sec/index.html",desc:"Practical defensive security: passwords, encryption, certificates, the firewall, hunting attacks in logs, phishing, and configuration audits",nav:[
  {part:"Security: Fundamentals",items:[["S01","sec/01-basics.html","Security and risk fundamentals"],["S02","sec/02-passwords.html","Passwords and two-factor authentication"],["S03","sec/03-hashing.html","Hashing and salt"],["S04","sec/04-crypto.html","Encryption and keys"],["S05","sec/05-https.html","Certificates and HTTPS"]]},
  {part:"Security: Practical defense",items:[["S06","sec/06-firewall.html","Firewall rules"],["S07","sec/07-logs.html","Hunting attacks in logs"],["S08","sec/08-phishing.html","Phishing and social engineering"],["S09","sec/09-audit.html","🛡 The Audit Room: misconfigurations"],["S10","sec/10-incident.html","Incident response and backups"]]},
  {part:"Security: Capstone project",items:[["S11","sec/11-capstone.html","Harden the company on a limited budget"]]}]},
 ai:{name:"Artificial Intelligence",ic:"🤖",home:"ai/index.html",desc:"Machine learning with labs where models train before your eyes: regression, trees, neural networks, vision, language models, and RAG",nav:[
  {part:"AI: Fundamentals",items:[["I01","ai/01-what.html","What is machine learning?"],["I02","ai/02-regression.html","Regression and gradient descent"],["I03","ai/03-knn.html","Nearest-neighbor classification"],["I04","ai/04-tree.html","Decision trees"],["I05","ai/05-metrics.html","Evaluating a model"],["I06","ai/06-overfit.html","Overfitting"]]},
  {part:"AI: Deep learning",items:[["I07","ai/07-nn.html","Neural networks"],["I08","ai/08-kmeans.html","Unsupervised clustering"],["I09","ai/09-cnn.html","Computer vision and convolution"],["I10","ai/10-llm.html","Large language models"],["I11","ai/11-rag.html","RAG: an assistant built on your documents"]]},
  {part:"AI: Capstone project",items:[["I12","ai/12-project.html","From data to a model"]]}]},
 web:{name:"Web Development",ic:"🧩",home:"web/index.html",desc:"Backend with Node.js and TypeScript, frontend with Vue: real projects you write and run inside the browser, from the first route to a complete Full-Stack application",nav:[
  {part:"The web: fundamentals and TypeScript",items:[["W01","web/01-how.html","How does the web work?"],["W02","web/02-ts-basics.html","TypeScript: types and interfaces"],["W03","web/03-ts-advanced.html","Advanced TypeScript: generics and utilities"],["W04","web/04-node.html","Node.js: the event loop, async and npm"],["W05","web/05-requirements.html","Requirements analysis and project planning"]]},
  {part:"The backend: Express and APIs",items:[["W06","web/06-structure.html","The right Backend project structure"],["W07","web/07-express.html","Your first API with Express"],["W08","web/08-middleware.html","Middleware and error handling"],["W09","web/09-database.html","Connecting to the database"],["W10","web/10-validation.html","Input validation with Zod"],["W11","web/11-rest.html","Professional REST design"],["W12","web/12-orm.html","ORM: Prisma, TypeORM and Drizzle"],["W13","web/13-migrations.html","Migrations, seeds and transactions"]]},
  {part:"Identity and security",items:[["W14","web/14-auth.html","Authentication: passwords and sessions"],["W15","web/15-jwt.html","JWT and the refresh token"],["W16","web/16-cookies-cors.html","Cookies, CORS and CSRF"],["W17","web/17-authorization.html","Authorization: roles and ownership"],["W18","web/18-api-security.html","Hardening the API"]]},
  {part:"Frameworks, real time and quality",items:[["W19","web/19-websocket.html","WebSocket and Socket.IO"],["W20","web/20-fastify.html","Fastify"],["W21","web/21-nestjs.html","NestJS"],["W22","web/22-solid.html","SOLID and dependency injection"],["W23","web/23-testing.html","Automated testing"],["W24","web/24-cache.html","Caching and queues"],["W25","web/25-docs.html","Documenting the API: OpenAPI"],["W26","web/26-deploy.html","Deployment: Docker, PM2, Nginx and CI/CD"]]},
  {part:"The frontend: Vue.js",items:[["W27","web/27-vue-basics.html","Vue: reactivity and templates"],["W28","web/28-components.html","Components: props, events and slots"],["W29","web/29-composition.html","The Composition API and composables"],["W30","web/30-pinia.html","State management with Pinia"],["W31","web/31-router.html","Vue Router and guards"],["W32","web/32-api-client.html","Calling the API from the frontend"],["W33","web/33-frontend-structure.html","The frontend project structure"]]},
  {part:"Capstone project",items:[["W34","web/34-capstone.html","A Full-Stack maintenance ticket system"]]},
  {part:"Senior level",items:[["W35","web/35-clean-architecture.html","Clean and hexagonal architecture"],["W36","web/36-modular-ddd.html","DDD and the modular monolith"],["W37","web/37-idempotency.html","Safe-to-retry requests and concurrency"],["W38","web/38-resilience.html","Timeouts, retries and circuit breakers"],["W39","web/39-queues-outbox.html","Queues, events and Outbox"],["W40","web/40-observability.html","Observability: logs, metrics and tracing"],["W41","web/41-performance.html","Performance and scalability"],["W42","web/42-api-evolution.html","Evolving the API and zero-downtime migrations"],["W43","web/43-frontend-senior.html","Frontend: performance, testing and quality"],["W44","web/44-system-design.html","System design and team practices"]]}]},
 cpp:{name:"C++ Visualized",ic:"⚙",home:"cpp/index.html",desc:"C++ from the first variable to CMake: memory drawn in front of you step by step, the stack, the heap and pointer arrows, and a real clang compiler inside the browser",nav:[
  {part:"The basics",items:[["C01","cpp/01-how.html","How code becomes a program: g++ and clang"],["C02","cpp/02-first.html","Your first program: main, cout and cin"],["C03","cpp/03-variables.html","Variables, types and memory"],["C04","cpp/04-operators.html","Operators and type conversion"],["C05","cpp/05-conditions.html","Conditions: if and switch"],["C06","cpp/06-loops.html","Loops: for, while and do-while"]]},
  {part:"Functions and memory",items:[["C07","cpp/07-functions.html","Functions and the stack"],["C08","cpp/08-recursion.html","Recursion: a frame on top of a frame"],["C09","cpp/09-arrays.html","Arrays: contiguous memory"],["C10","cpp/10-strings.html","Strings: char[] and std::string"],["C11","cpp/11-pointers.html","Pointers: memory addresses"],["C12","cpp/12-references.html","References, const and passing to functions"],["C13","cpp/13-heap.html","Dynamic memory: new and delete"],["C14","cpp/14-vector.html","std::vector: an array that grows"]]},
  {part:"Types and objects",items:[["C15","cpp/15-struct.html","struct and its layout in memory"],["C16","cpp/16-classes.html","Classes: encapsulation, constructors and destructors"],["C17","cpp/17-raii.html","RAII and smart pointers"],["C18","cpp/18-inheritance.html","Inheritance"],["C19","cpp/19-virtual.html","Virtual functions and polymorphism"],["C20","cpp/20-templates-stl.html","Templates and the standard library (STL)"]]},
  {part:"Building projects",items:[["C21","cpp/21-multi-file.html","Splitting files: .h and .cpp"],["C22","cpp/22-cmake.html","CMake: the build system"],["C23","cpp/23-libraries.html","Libraries, linking and namespaces"],["C24","cpp/24-debugging.html","Debugging: GDB and warnings"],["C25","cpp/25-capstone.html","The final project: a device management system"]]},
  {part:"Modern C++ and concurrency",items:[["C26","cpp/26-move.html","Move semantics: std::move and move constructors"],["C27","cpp/27-threads.html","Threads: std::thread and data races"],["C28","cpp/28-mutex-atomic.html","mutex, lock_guard and atomic"],["C29","cpp/29-deadlock-cv.html","Deadlock and condition_variable"]]},
  {part:"C++ on microcontrollers",items:[["C30","cpp/30-mcu-cpp.html","C++ on Arduino and ESP32: registers and bits"],["C31","cpp/31-mcu-memory.html","Memory on a microcontroller: Flash, SRAM and no heap"],["C32","cpp/32-mcu-drivers.html","Classes for hardware: zero-cost drivers"]]},
  {part:"Modern C++ in depth",items:[["C33","cpp/33-smart-pointers.html","Smart pointers in depth: the control block and weak_ptr"],["C34","cpp/34-value-categories.html","Rvalue references and perfect forwarding"],["C35","cpp/35-lambdas.html","Lambda expressions: captures and closures"],["C36","cpp/36-atomics.html","Atomics, CAS and memory ordering"],["C37","cpp/37-multithreading.html","Multithreading in practice: jthread, pools and speedup"],["C38","cpp/38-async.html","Async programming: async, future and promise"],["C39","cpp/39-modern-stl.html","Modern STL: optional, variant, ranges and format"],["C40","cpp/40-coroutines.html","Coroutines: co_yield and co_await"]]},
  {part:"Autonomous vehicles: the shared foundation",items:[["C41","cpp/41-vehicle-anatomy.html","Anatomy of an autonomous vehicle: five parts"],["C42","cpp/42-boards.html","The brain: choosing the board"],["C43","cpp/43-control-loop.html","The fixed-rate loop"],["C44","cpp/44-sensors.html","Sensors: IMU, compass and GPS"],["C45","cpp/45-attitude.html","Estimating tilt: the complementary filter"],["C46","cpp/46-pid.html","The PID controller step by step"],["C47","cpp/47-motors.html","Motors: PWM, ESC and servos"],["C48","cpp/48-safety-link.html","Link, arming and safety"]]},
  {part:"Autonomous vehicles: the uncrewed boat",items:[["C49","cpp/49-boat-design.html","Boat design: buoyancy, propulsion and waterproofing"],["C50","cpp/50-heading.html","Steering by compass: angle wrap and mixing two motors"],["C51","cpp/51-gps-nav.html","GPS navigation: distance and bearing"],["C52","cpp/52-waypoints.html","Waypoints and fighting the current"],["C53","cpp/53-boat-project.html","Project: a complete autonomous boat"]]},
  {part:"Autonomous vehicles: the quadcopter",items:[["C54","cpp/54-quad-physics.html","Quadcopter physics: thrust, torques and the mixer"],["C55","cpp/55-cascaded-control.html","Two control loops: angle, then rotation rate"],["C56","cpp/56-sim-test.html","Simulation, filtering and testing before flight"],["C57","cpp/57-flight-phases.html","Flight phases, modes and safety"],["C58","cpp/58-quad-project.html","Project: a balanced quadcopter"]]}]},
 aws:{name:"AWS Cloud",ic:"☁",home:"aws/index.html",desc:"From zero to certification: IAM, S3, EC2, Lambda and messaging on a simulated account",nav:[
  {part:"Cloud and AWS fundamentals",items:[["A01","aws/01-cloud.html","What is cloud computing?"],["A02","aws/02-global.html","Global infrastructure: Regions, Availability Zones and the edge"],["A03","aws/03-account.html","The account, the root user and billing"],["A04","aws/04-shared.html","Shared responsibility and Well-Architected"],["A05","aws/05-iam-users.html","IAM: users, groups and permissions"],["A06","aws/06-iam-policies.html","IAM policies, roles and evaluation"]]},
  {part:"Storage",items:[["A07","aws/07-s3.html","Amazon S3: buckets and objects"],["A08","aws/08-s3-security.html","S3 security: public access, policies and temporary links"],["A09","aws/09-s3-lifecycle.html","Versioning, storage classes and lifecycle"],["A10","aws/10-s3-website.html","A static website on S3 and CloudFront"],["A11","aws/11-block-file.html","EBS, EFS, FSx and the rest of storage"]]},
  {part:"Compute",items:[["A12","aws/12-ec2.html","EC2: your first server, done right"],["A13","aws/13-ec2-pricing.html","Instance types and pricing models"],["A14","aws/14-elb-asg.html","Load balancing and Auto Scaling"],["A15","aws/15-lambda.html","Lambda: serverless computing"],["A16","aws/16-containers.html","Containers and other compute options"]]},
  {part:"Notifications, messaging and events",items:[["A17","aws/17-sns.html","SNS: notifications and publishing to many subscribers"],["A18","aws/18-sqs.html","SQS: queues and decoupling systems"],["A19","aws/19-events.html","Fan-out, EventBridge and events"]]},
  {part:"Networking",items:[["A20","aws/20-vpc.html","VPC: subnets, routing and gateways"],["A21","aws/21-vpc-security.html","Network security: Security groups, NACLs and Endpoints"],["A22","aws/22-hybrid.html","Connecting networks: Peering, Transit Gateway, VPN and Direct Connect"],["A23","aws/23-route53.html","Route 53: names and routing policies"],["A24","aws/24-cloudfront.html","CloudFront and Global Accelerator: the edge"]]},
  {part:"Databases and data",items:[["A25","aws/25-rds.html","RDS and Aurora: managed relational databases"],["A26","aws/26-dynamodb.html","DynamoDB: serverless NoSQL"],["A27","aws/27-purpose-db.html","Caching and purpose-built databases"],["A28","aws/28-analytics.html","Analytics and data pipelines"]]},
  {part:"Monitoring, security and governance",items:[["A29","aws/29-cloudwatch.html","CloudWatch and X-Ray: monitoring and alarms"],["A30","aws/30-governance.html","CloudTrail, Config and Organizations: governance"],["A31","aws/31-kms.html","KMS and Secrets Manager: encryption and secrets"],["A32","aws/32-threats.html","WAF, Shield, GuardDuty and threat detection tools"]]},
  {part:"Automation and modern applications",items:[["A33","aws/33-iac.html","Infrastructure as code: CloudFormation and CDK"],["A34","aws/34-cicd.html","CI/CD and deployment strategies"],["A35","aws/35-containers.html","Containers: ECS, Fargate and EKS"],["A36","aws/36-api-workflows.html","API Gateway and Step Functions: serverless patterns"]]},
  {part:"Advanced architectures",items:[["A37","aws/37-well-architected.html","Well-Architected and reliability patterns"],["A38","aws/38-dr.html","Disaster recovery: RTO and RPO"],["A39","aws/39-cost.html","Cost optimization"],["A40","aws/40-migration.html","Migration and multi-account environments"]]},
  {part:"Certifications and mock exams",items:[["A41","aws/41-cert-roadmap.html","The AWS certification map and how to study"],["A42","aws/42-exam-clf.html","Mock exam: Cloud Practitioner"],["A43","aws/43-exam-saa.html","Mock exam: Solutions Architect – Associate"],["A44","aws/44-exam-assoc.html","Mock exam: Developer and CloudOps"],["A45","aws/45-exam-pro.html","Mock exam: Professional level"]]}]},
 flutter:{name:"Flutter Apps",ic:"📱",home:"flutter/index.html",desc:"From installation to the store: Dart, Material 3, architecture, Riverpod, networking and release",nav:[
  {part:"Getting started and setting up",items:[["F01","flutter/01-what-is-flutter.html","What is Flutter, and how does it draw the UI?"],["F02","flutter/02-install.html","Installing Flutter step by step"],["F03","flutter/03-first-project.html","Your first project: creating, running and the file structure"],["F04","flutter/04-tools.html","Developer tools: the editor, analysis, formatting and debugging"]]},
  {part:"The Dart language",items:[["F05","flutter/05-dart-basics.html","Dart: variables, types and null safety"],["F06","flutter/06-dart-functions.html","Dart: functions and collections"],["F07","flutter/07-dart-oop.html","Dart: objects, inheritance, mixins and extensions"],["F08","flutter/08-dart-patterns.html","Dart: records, patterns and sealed classes"],["F09","flutter/09-dart-async.html","Dart: asynchronous programming with Future, Stream and Isolate"]]},
  {part:"Building interfaces",items:[["F10","flutter/10-widgets.html","Everything is a widget: the three trees and BuildContext"],["F11","flutter/11-stateful.html","StatefulWidget, its lifecycle and setState"],["F12","flutter/12-constraints.html","Layout and constraints: the rule that explains everything"],["F13","flutter/13-layout.html","Row, Column, Stack and Expanded"],["F14","flutter/14-lists.html","Lists, scrolling and slivers"],["F15","flutter/15-forms.html","Inputs, forms and validation"],["F16","flutter/16-m3-theme.html","Material 3: theme, colors, typography and dark mode"],["F17","flutter/17-m3-components.html","Material 3 components and building a tidy screen"],["F18","flutter/18-responsive.html","Responsive and adaptive design"],["F19","flutter/19-animation.html","Motion and animation"]]},
  {part:"Project architecture and state management",items:[["F20","flutter/20-architecture.html","A professional, scalable project architecture"],["F21","flutter/21-state.html","What is state, and why do we need state management?"],["F22","flutter/22-riverpod-basics.html","Riverpod (1): providers, Notifier and ref"],["F23","flutter/23-riverpod-async.html","Riverpod (2): asynchronous data and AsyncNotifier"],["F24","flutter/24-state-options.html","Other options: Provider, Bloc and ValueNotifier, and when to choose each"],["F25","flutter/25-navigation.html","Navigating between screens with go_router"]]},
  {part:"Data and networking",items:[["F26","flutter/26-networking.html","Networking: dio, JSON and generated models"],["F27","flutter/27-repository.html","Repositories and error handling"],["F28","flutter/28-storage.html","Local storage: settings, secrets and a database"],["F29","flutter/29-offline.html","Working offline and syncing"]]},
  {part:"Device features and quality",items:[["F30","flutter/30-l10n.html","Arabic, multiple languages and right-to-left layout"],["F31","flutter/31-device.html","Permissions, camera, location and notifications"],["F32","flutter/32-native.html","Talking to native code"],["F33","flutter/33-testing.html","Testing: unit, widget and integration"],["F34","flutter/34-performance.html","Performance and profiling tools"]]},
  {part:"Release and the final project",items:[["F35","flutter/35-flavors.html","Environments, flavors and configuration"],["F36","flutter/36-release.html","Publishing on Google Play and the App Store"],["F37","flutter/37-cicd.html","Automated delivery with CI/CD"],["F38","flutter/38-capstone.html","Capstone: a complete device-monitoring app"]]}]}
};
var TRACK_IDS=["signals","net","linux","mcu","design","db","sec","ai","web","cpp","aws","flutter"];
var NAV=TRACKS.signals.nav;
function isCh(id){return /^[LMDNBSIWCAF]?\d+$/.test(id||"");}
function trackOf(id){if(/^F\d/.test(id))return "flutter";if(/^W\d/.test(id))return "web";if(/^C\d/.test(id))return "cpp";if(/^A\d/.test(id))return "aws";if(/^B\d/.test(id))return "db";if(/^S\d/.test(id))return "sec";if(/^I\d/.test(id))return "ai";if(/^N\d/.test(id))return "net";if(/^L\d/.test(id))return "linux";if(/^M\d/.test(id))return "mcu";if(/^D\d/.test(id))return "design";return "signals";}
var ALL=[];TRACK_IDS.forEach(function(t){TRACKS[t].nav.forEach(function(p){p.items.forEach(function(i){ALL.push(i);});});});
var CHAPTERS=ALL.filter(function(i){return isCh(i[0]);});
function chOf(t){var r=[];TRACKS[t].nav.forEach(function(p){p.items.forEach(function(i){if(isCh(i[0]))r.push(i);});});return r;}
var LEVELS=[[0,"Beginner"],[150,"Explorer"],[400,"Trainee"],[800,"Practitioner"],[1400,"Analyst"],[2200,"Expert"],[3200,"Professional"],[4500,"Master"],[6500,"Academy Legend"]];
var GLOSS={"Center frequency":"The middle of the signal on the spectrum, i.e. where the carrier is.","Bandwidth":"The frequency space a signal occupies; set by how fast the information changes.","Noise floor":"The background noise level on the spectrum; anything above it is a possible signal.","The signal-to-noise ratio":"Signal power divided by noise power, in dB. The most important number in any link.","Wavelength":"The distance a wave travels in one cycle: speed of light ÷ frequency.","Phase":"The wave's position in its cycle, in degrees; flipping it by 180° inverts the wave.","Waterfall":"The spectrum drawn line after line over time, with color showing strength.","Carrier":"A fast, clean wave that carries the slow information.","Aliasing":"A frequency above half the sample rate appearing at a wrong frequency.","Nyquist limit":"Half the sample rate; the highest frequency that can be represented correctly.","Local oscillator":"The reference wave the signal is multiplied by in the mixer.","Intermediate frequency":"The difference between the signal and the oscillator after mixing, where processing happens.","The image frequency":"A frequency on the other side of the oscillator that gives the same intermediate frequency.","The constellation diagram":"Each symbol plotted as a point on the I/Q plane; noise turns them into clouds.","Polarization":"The direction the electric field oscillates: vertical, horizontal, or circular.","Beamwidth":"The angle within which the antenna's strength stays within 3 dB of its maximum.","Frequency hopping":"Continuously switching the transmit frequency following a pattern both ends know.","Spread spectrum":"Spreading the signal over a much wider band to resist noise and interference.","Error correction":"Extra computed bits that let the receiver fix errors.","The link budget":"A calculation in decibels from the transmitter's power to the receiver, to see whether the signal gets through.","Free-space path loss":"Signal weakening because its energy spreads over a sphere that grows with distance.","Noise figure":"How much noise the device adds by itself, in dB.","The ionosphere":"A charged layer high in the atmosphere that reflects shortwave below ~30 MHz.","Time division":"Sharing the same frequency between users in consecutive time slots.","Multicarrier":"Splitting data across many slow subcarriers (OFDM).","False alarm":"When noise crosses the threshold and is mistaken for a signal.","Carrier wave":"A fast, clean wave that carries the information.","The decibel":"A logarithmic unit for ratios: +3 dB is double, +10 dB is ten times.","Saturation":"A very strong signal driving the device non-linear so it creates fake signals.","The Doppler effect":"A change in the received frequency caused by the motion of the transmitter or receiver.","Radar":"A system that sends waves and measures their echo to find distance and speed.","Geostationary orbit":"An orbit at ~35,786 km where the satellite stays above a fixed point.","Low-noise amplifier":"The first amplifier after the antenna, designed to add as little noise as possible; its position sets the sensitivity of the whole station.","Dish LNB":"A unit at the dish focus that amplifies the signal and lowers its frequency to one the cable can carry (LNB).","Intercept point":"A measure of how well a device handles strong signals; the higher it is, the less intermodulation (IP3).","Dynamic range":"The gap between the weakest signal a device can see and the strongest it can take without distortion.","Phase noise":"Random jitter in the oscillator's phase that shows up as a skirt around strong signals.","Intermodulation distortion":"Fake signals created inside the device when two strong signals mix.","The terminal":"A text window where you type commands to the system directly.","Absolute path":"A path that starts at the root / and works from anywhere.","Permissions":"Who may read, write and execute a file.","Service":"A program that runs in the background, managed by systemd.","Pull-up resistor":"A resistor that holds an input at a known value when nobody presses the button.","Duty cycle":"The fraction of each cycle that is \"on\" in pulse-width modulation (PWM).","Relay":"An electrical switch where a small current opens or closes a large circuit.","The contrast ratio":"The ratio of text-color brightness to background brightness; it decides how easy text is to read."};
var BADGES=[
 ["first","📡","First signal","Finish your first chapter",function(s){return cnt(s.done)>=1;}],
 ["p1","🧱","Solid foundations","Finish Part 1",function(s){return partDone(s,0);}],
 ["p2","📶","Antenna master","Finish Part 2",function(s){return partDone(s,1);}],
 ["p3","🎛","The modulator","Finish the modulation part",function(s){return partDone(s,2);}],
 ["p6","🛰","The observer","Finish the bands and detection part",function(s){return partDone(s,5);}],
 ["p7","🚁","System hunter","Finish the real systems part",function(s){return partDone(s,6);}],
 ["p8","🧰","The pro","Finish the pro tools part",function(s){return partDone(s,7);}],
 ["p9","🔧","Receiver engineer","Finish the receive hardware part",function(s){return partDone(s,8);}],
 ["sig","📡","Spectrum master","Finish every chapter of the signals track",function(s){return trackDone(s,"signals");}],
 ["linux","🐧","Terminal master","Finish the Linux track",function(s){return trackDone(s,"linux");}],
 ["mcu","🔌","System maker","Finish the microcontrollers track",function(s){return trackDone(s,"mcu");}],
 ["design","🎨","Designer's eye","Finish the design track",function(s){return trackDone(s,"design");}],
 ["cmd50","⌨","Fast fingers","Run 50 commands in the terminal",function(s){return (s.cmds||0)>=50;}],
 ["spur","🪞","Ghost detector","Correctly spot 6 spurious signals",function(s){return (s.spurs||0)>=6;}],
 ["er","🚑","System doctor","Fix all eight Emergency Room faults",function(s){return cnt(s.er||{})>=8;}],
 ["docker","🐳","Container captain","Complete the Docker and Git chapters",function(s){return !!(s.done.L24&&s.done.L25);}],
 ["net","🌐","Network engineer","Finish the networking track",function(s){return trackDone(s,"net");}],
 ["netp","🛠","Network builder","Complete 6 projects in the network simulator",function(s){return cnt(s.netp||{})>=6;}],
 ["home","🏠","Smart home engineer","Complete the six smart home projects",function(s){return cnt(s.circ)>=6;}],
 ["inventor","🛠","The inventor","Complete 15 projects in the circuit lab",function(s){return cnt(s.circ)>=15;}],
 ["robot","🤖","Robot maker","Complete the line-following and obstacle-avoiding cars",function(s){return !!(s.circ&&s.circ.linecar&&s.circ.avoidcar);}],
 ["station","📡","Station engineer","Complete the seven station projects",function(s){var c=s.circ||{};return ["battery","equiproom","dishguard","rotator","powermon","intrusion","charger"].every(function(k){return c[k];});}],
 ["steps","🧭","Diligent student","Finish 100 steps in the guided lessons",function(s){return cnt(s.steps)>=100;}],
 ["perfect","💯","Perfect score","Answer every question in a chapter without a mistake",function(s){return !!s.perfect;}],
 ["m10","🎯","Mission runner","Complete 10 missions",function(s){return cnt(s.missions)>=10;}],
 ["m40","🏹","Mission sniper","Complete 40 missions",function(s){return cnt(s.missions)>=40;}],
 ["myst","🕵","The detective","Correctly guess 10 mystery signals",function(s){return s.myst.right>=10;}],
 ["mystStreak","🔥","Hawk eye","5 mystery signals correct in a row",function(s){return s.myst.best>=5;}],
 ["daily","☀","Signal of the day","Answer the signal of the day",function(s){return s.dailyCount>=1;}],
 ["streak3","📅","Consistent","3 days in a row",function(s){return s.streak.count>=3;}],
 ["streak7","🏆","A full week","7 days in a row",function(s){return s.streak.count>=7;}],
 ["cases","🔎","Field investigator","Finish the three case studies",function(s){return cnt(s.cases)>=3;}],
 ["cards","🃏","Strong memory","Review 30 cards",function(s){return s.cards>=30;}],
 ["db","🗄","Data master","Finish the Databases &amp; API track",function(s){return trackDone(s,"db");}],
 ["sec","🛡","Network guardian","Finish the cybersecurity track",function(s){return trackDone(s,"sec");}],
 ["ai","🤖","Model trainer","Finish the AI track",function(s){return trackDone(s,"ai");}],
 ["web","🧩","Full-Stack developer","Finish the Web Development track",function(s){return trackDone(s,"web");}],
 ["ide","🧪","Runs what they write","Complete every task in 5 project labs in the Web track",function(s){return (s.ideAll||0)>=5;}],
 ["audit","🔍","The auditor","Complete six cases in the security Audit Room",function(s){return cnt(s.audit||{})>=6;}],
 ["exam1","📝","Examinee","Pass your first final exam",function(s){return Object.keys(s.exams||{}).some(function(k){return s.exams[k]>=70;});}],
 ["exam4","🎓","Certificate holder","Pass four final exams",function(s){return Object.keys(s.exams||{}).filter(function(k){return s.exams[k]>=70;}).length>=4;}],
 ["all","👑","Academy Legend","Finish every chapter of every track",function(s){return CHAPTERS.every(function(i){return s.done[i[0]];});}]];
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
 el.querySelector(".lvl").textContent=LEVELS[li][1];el.querySelector(".bar i").style.width=pct+"%";el.querySelector(".pts").textContent=S.xp+" XP";var st=document.getElementById("streakPill");if(st)st.textContent="🔥 "+S.streak.count+" days";}
function addXP(n,why){if(n<=0)return;var before=level(S.xp);S.xp+=n;save();toast("<b><bdi>+"+n+" XP</bdi></b> — "+why);var after=level(S.xp);if(after>before){setTimeout(function(){toast("🎉 New level: <b>"+LEVELS[after][1]+"</b>",true);confetti();},500);}refreshTop();checkBadges();}
function checkBadges(){BADGES.forEach(function(b){if(!S.badges[b[0]]&&b[4](S)){S.badges[b[0]]=today();save();setTimeout(function(){toast(b[1]+" New badge: <b>"+b[2]+"</b>",true);},900);}});}
function markDone(id){if(S.done[id])return;S.done[id]=today();save();var a=document.querySelector('.side a[data-id="'+id+'"]');if(a){a.classList.add("isdone");a.querySelector(".done").textContent="✓";}addXP(50,"Chapter complete");confetti();}
function visit(){var t=today(),y=new Date();y.setDate(y.getDate()-1);if(S.streak.last===t)return;S.streak.count=(S.streak.last===today(y))?S.streak.count+1:1;S.streak.last=t;save();setTimeout(function(){addXP(5,"Daily visit ("+S.streak.count+" days in a row)");},1200);}

/* ---------- events from labs ---------- */
var LABSTATE={},READY=false;
var U={};
U.emit=function(name,obj){if(!name)return;var st=LABSTATE[name]=LABSTATE[name]||{};for(var k in obj)st[k]=obj[k];if(!READY)return;
 document.querySelectorAll('.missions[data-lab="'+name+'"]').forEach(function(box){(box._m||[]).forEach(function(m){if(S.missions[m.id])return;var ok=false;try{ok=!!m.fn(st);}catch(e){}if(ok){S.missions[m.id]=today();save();m.row.classList.add("ok");m.row.querySelector("i").textContent="✓";addXP(20,"Mission:"+m.t);}});});};
U.event=function(kind,val){if(kind==="mystery"){if(val){S.myst.right++;S.myst.run++;S.myst.best=Math.max(S.myst.best,S.myst.run);save();addXP(5,"Mystery signal correct"+(S.myst.run>1?" (streak"+S.myst.run+")":""));}else{S.myst.run=0;save();}checkBadges();}
 else if(kind==="daily"){var t=today();if(S.daily===t)return false;S.daily=t;S.dailyCount++;save();addXP(val?15:5,val?"Signal of the day correct":"Took part in the signal of the day");return true;}
 else if(kind==="case"){if(S.cases[val])return;S.cases[val]=today();save();addXP(30,"Finished a case study");confetti();}
 else if(kind==="er"){S.er=S.er||{};if(S.er[val])return;S.er[val]=today();save();addXP(30,"Fixed an Emergency Room fault");confetti();}
 else if(kind==="secaudit"){S.audit=S.audit||{};if(S.audit[val])return;S.audit[val]=today();save();addXP(30,"Completed a security audit case");confetti();}
 else if(kind==="exam"){if(val.pass){addXP(100,"Passed the final exam ("+val.pct+"%)");confetti();}else addXP(10,"Finished a practice exam");checkBadges();}
 else if(kind==="netproj"){S.netp=S.netp||{};if(S.netp[val])return;S.netp[val]=today();save();addXP(40,"Completed a network project");confetti();}
 else if(kind==="circuit"){if(S.circ[val])return;S.circ[val]=today();save();addXP(40,"Completed a circuit project");confetti();}
 else if(kind==="step"){if(S.steps[val])return;S.steps[val]=today();save();addXP(5,"Step in a guided lesson");}
 else if(kind==="cmd"){S.cmds++;save();if(S.cmds===50)checkBadges();}
 else if(kind==="spur"){if(val){S.spurs++;save();addXP(5,"Spotted a spurious signal");}}
 else if(kind==="cards"){S.cards+=val;save();if(S.cards%10===0)addXP(10,"Reviewed 10 cards");checkBadges();}};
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
 top.innerHTML='<button class="iconbtn" id="menuBtn" aria-label="Menu">☰</button><a class="brand" href="'+root+'index.html"><svg class="logo" viewBox="0 0 30 30"><path d="M2 15 Q6 4 10 15 T18 15 T26 15"/></svg><b>The Academy'+(T?' <span>'+T.name+'</span>':'')+'</b></a><div class="spacer"></div><a class="iconbtn" href="'+root+'search.html" title="Search all lessons" aria-label="Search">🔍</a><span class="streak" id="streakPill"></span><a class="xp" id="xpPill" href="'+root+'journey.html" title="My journey"><span class="lvl"></span><span class="bar"><i></i></span><span class="pts"></span></a><button class="iconbtn" id="themeBtn" aria-label="Dark or light mode">☾ / ☀</button>';
 var lay=document.createElement("div");lay.className="layout";var side=document.createElement("nav");side.className="side";
 var h='<a href="'+root+'index.html" data-id="portal"'+(page==="portal"?' class="cur"':'')+'><span class="num">⌂</span>Home: all tracks</a><a href="'+root+'journey.html" data-id="J"'+(page==="J"?' class="cur"':'')+'><span class="num">🏅</span>My journey and level</a><a href="'+root+'exam.html" data-id="EX"'+(page==="EX"?' class="cur"':'')+'><span class="num">📝</span>Final exams</a><a href="'+root+'certificate.html" data-id="CE"'+(page==="CE"?' class="cur"':'')+'><span class="num">🎓</span>Certificates</a><a href="'+root+'paths.html" data-id="PA"'+(page==="PA"?' class="cur"':'')+'><span class="num">🧭</span>Career learning paths</a>';
 h+='<div class="tracks">'+TRACK_IDS.map(function(t){var c=chOf(t),d=c.filter(function(i){return S.done[i[0]];}).length;return '<a href="'+root+TRACKS[t].home+'" class="'+(t===tr&&page!=="portal"&&page!=="J"?"on":"")+'" title="'+TRACKS[t].name+'"><b>'+TRACKS[t].ic+'</b><small>'+TRACKS[t].name.split(" ")[0]+'</small><i style="width:'+Math.round(d/c.length*100)+'%"></i></a>';}).join("")+'</div>';
 if(T&&page!=="portal"&&page!=="J"){h+='<a href="'+root+T.home+'" data-id="home-'+tr+'" class="'+(page==="home-"+tr?"cur":"")+'"><span class="num">'+T.ic+'</span>Track home</a>';
 T.nav.forEach(function(p){var nums=p.items.filter(function(i){return isCh(i[0]);}),dn=nums.filter(function(i){return S.done[i[0]];}).length;h+='<div class="part"><span>'+p.part+'</span>'+(nums.length?'<em>'+dn+'/'+nums.length+'</em>':'')+'</div>';
  p.items.forEach(function(i){var d=S.done[i[0]];h+='<a href="'+root+i[1]+'" data-id="'+i[0]+'" class="'+(i[0]===page?"cur ":"")+(d?"isdone":"")+'"><span class="num">'+i[0].replace(/^[LMDNBSI]0?/,"")+'</span><span>'+i[2]+'</span><span class="done">'+(d?"✓":"")+'</span></a>';});});}
 side.innerHTML=h;b.insertBefore(top,main);b.insertBefore(lay,main);lay.appendChild(side);lay.appendChild(main);
 var cur=side.querySelector(".cur");if(cur)setTimeout(function(){cur.scrollIntoView({block:"center"});},50);
 document.getElementById("themeBtn").onclick=function(){var t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;store("sa-theme",t);};
 document.getElementById("menuBtn").onclick=function(){b.classList.toggle("menu-open");};
 var FLAT=[];if(T&&page!=="J")T.nav.forEach(function(p){p.items.forEach(function(i){FLAT.push(i);});});
 var idx=-1;FLAT.forEach(function(i,k){if(i[0]===page)idx=k;});
 if(idx>=0){var pn=document.createElement("div");pn.className="pn";var s="";if(idx>0){var p=FLAT[idx-1];s+='<a href="'+root+p[1]+'"><small>Previous</small>'+p[2]+'</a>';}else s+="<span></span>";if(idx<FLAT.length-1){var n=FLAT[idx+1];s+='<a href="'+root+n[1]+'"><small>Next</small>'+n[2]+'</a>';}pn.innerHTML=s;main.appendChild(pn);}
 var f=document.createElement("footer");f.className="foot";f.textContent="The Academy — an interactive learning platform. Works fully offline. Your progress is saved in this browser.";main.appendChild(f);offlineUI(f);
 addEventListener("scroll",function(){var d=document.documentElement,p=d.scrollTop/(d.scrollHeight-d.clientHeight||1);pb.firstChild.style.width=(p*100)+"%";},{passive:true});
 refreshTop();}

function meta(){var page=document.body.dataset.page;if(!isCh(page))return;var k=document.querySelector("main .kicker");if(!k)return;
 var q=0;document.querySelectorAll(".quiz script").forEach(function(s){try{q+=JSON.parse(s.textContent).length;}catch(e){}});var m=0;document.querySelectorAll(".missions script").forEach(function(s){try{m+=JSON.parse(s.textContent).length;}catch(e){}});
 var words=(document.querySelector("main").innerText||"").split(/\s+/).length,labs=document.querySelectorAll("[data-lab]").length,mins=Math.max(5,Math.round(words/170+labs*3));
 k.insertAdjacentHTML("beforeend",'<span class="chip">⏱ ~'+mins+' min</span><span class="chip">🧪'+labs+' labs</span><span class="chip sig">⭐ up to'+(q*10+m*20+50)+' XP</span>'+(S.done[page]?'<span class="chip" style="color:var(--ok);border-color:var(--ok)">✓ Done</span>':''));}

function missions(){var page=document.body.dataset.page||"";document.querySelectorAll(".missions").forEach(function(box){var data;try{data=JSON.parse(box.querySelector("script").textContent);}catch(e){return;}var lab=box.dataset.lab;
 var h=document.createElement("h4");h.textContent="Lab missions";box.appendChild(h);box._m=[];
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
 var page=document.body.dataset.page,ans=0,right=0;U.el("h2",null,"Test yourself",el);var sc=U.el("div","score","",null);
 data.forEach(function(q,qi){var b=U.el("div","qq",null,el);U.el("div","qp",(qi+1)+". "+q.q,b);var ex=U.el("div","qe",q.e||"",null),done=false;
  q.o.forEach(function(o,oi){var btn=U.el("button","qo",o,b);btn.type="button";btn.onclick=function(){if(done)return;done=true;ans++;if(oi===q.a){right++;btn.classList.add("right");}else{btn.classList.add("wrong");b.querySelectorAll(".qo")[q.a].classList.add("right");}ex.style.display="block";
   if(ans===data.length){var pc=Math.round(right/data.length*100);sc.textContent="Your score:"+right+" of"+data.length+" ("+pc+"%)"+(pc>=70?" — excellent!":" — review the chapter and try again (reload the page)");
    if(page){var best=S.quiz[page]||0;if(right>best){S.quiz[page]=right;save();addXP((right-best)*10,"correct answers");}if(pc===100&&!S.perfect){S.perfect=page;save();checkBadges();}if(pc>=70)markDone(page);}}};});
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
 w.innerHTML='<button class="btn" type="button">⬇ Download the Academy to use offline</button><span class="offl-st">'+(st?"✓ Saved on this device":"")+'</span><div class="offl-p" hidden></div>';
 f.appendChild(w);var p=w.querySelector(".offl-p"),btn=w.querySelector("button");
 btn.onclick=function(){
  p.hidden=false;p.innerHTML='<div class="cap">⏳ …</div>';
  fetch(OFF.base+"offline.json",{cache:"no-cache"}).then(function(r){return r.json();}).then(function(M){
   var h='<div class="cap">Pages, lessons and labs: <b>'+M[OFF.lang+"_mb"]+' MB</b></div>';
   if(M.clang)h+='<label><input type="checkbox" data-v="clang" checked> The real C++ compiler, clang ('+M.clang_mb+' MB)</label>';
   if(M.pyodide)h+='<label><input type="checkbox" data-v="pyodide" checked> Python, Pyodide ('+M.pyodide_mb+' MB)</label>';
   h+='<button class="btn" type="button">Start download</button><div class="offl-bar"><i></i></div><div class="cap offl-msg"></div>';
   p.innerHTML=h;
   p.querySelector("button").onclick=function(){
    var go=this;go.disabled=true;
    var list=M[OFF.lang].slice();p.querySelectorAll("input[data-v]").forEach(function(c){if(c.checked)list=list.concat(M[c.dataset.v]);});
    list=list.map(function(x){return OFF.base+x;});
    navigator.serviceWorker.ready.then(function(reg){
     var ch=new MessageChannel(),bar=p.querySelector(".offl-bar i"),msg=p.querySelector(".offl-msg");
     ch.port1.onmessage=function(e){var d=e.data;bar.style.width=Math.round((d.done+d.fail)/d.total*100)+"%";msg.textContent=(d.done+d.fail)+" / "+d.total;
      if(d.end){go.disabled=false;if(!d.fail){store("sa-offline",M.v);w.querySelector(".offl-st").textContent="✓ Saved on this device";msg.textContent="✓ Done. The Academy now works offline in this browser.";}else msg.textContent="⚠ Failed to download "+d.fail+" files. Try again once you're connected.";}};
     reg.active.postMessage({type:"cacheAll",list:list},[ch.port2]);
    });
   };
  }).catch(function(){p.innerHTML='<div class="cap">⚠ Couldn\'t reach the server.</div>';});
 };
}

window.U=U;window.LABS=window.LABS||{};
document.addEventListener("DOMContentLoaded",function(){
 shell();missions();
 document.querySelectorAll("[data-lab]:not(.missions)").forEach(function(el){var n=el.dataset.lab,f=window.LABS[n];if(!f){el.textContent="(lab not found:"+n+")";return;}try{f(el);}catch(e){console.error("lab "+n,e);el.textContent="An error occurred in lab"+n;}});
 document.querySelectorAll(".quiz").forEach(quiz);
 meta();tooltips();reveal();visit();checkBadges();
 setTimeout(function(){READY=true;},1200);
});
})();
