/**
 * products.js
 * Central data store for all products.
 * Products are generated programmatically for scalability.
 */

// ─── Helper: generate review arrays ───────────────────────────────────────────
const reviewPool = [
  { name: "Sarah M.", comment: "Absolutely love this! Exceeded my expectations.", rating: 5 },
  { name: "James K.", comment: "Great quality for the price. Would buy again.", rating: 4 },
  { name: "Linda T.", comment: "Decent product. Shipping was fast.", rating: 4 },
  { name: "Omar H.", comment: "Works perfectly. Very happy with the purchase.", rating: 5 },
  { name: "Priya S.", comment: "Good but packaging could be better.", rating: 3 },
  { name: "Chris L.", comment: "Highly recommend! Great value.", rating: 5 },
  { name: "Aisha B.", comment: "Exactly as described. No complaints.", rating: 4 },
  { name: "Tom W.", comment: "Quality is top notch. Fast delivery too.", rating: 5 },
  { name: "Emma R.", comment: "Satisfied with the purchase overall.", rating: 4 },
  { name: "David N.", comment: "Could be improved but does the job.", rating: 3 },
  { name: "Fatima Z.", comment: "Beautiful product. My whole family loves it.", rating: 5 },
  { name: "Ben O.", comment: "Not bad. Expected a bit more for the price.", rating: 3 },
  { name: "Nina P.", comment: "Perfect gift! Arrived on time.", rating: 5 },
  { name: "Raj V.", comment: "Solid build. Will last a long time.", rating: 4 },
  { name: "Chloe F.", comment: "Very stylish and functional.", rating: 5 },
];

const getReviews = (count = 3) => {
  const shuffled = [...reviewPool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// ─── Helper: placeholder images per category 
const categoryImages = {
  Electronics: [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
    "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600",
    "https://images.unsplash.com/photo-1585770536735-27993a080af7?w=600",
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600",
    "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=600",
  ],
  Clothes: [
    "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600",
    "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600",
    "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600",
    "https://images.unsplash.com/photo-1516762689617-e1cffcef479d?w=600",
  ],
  Shoes: [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600",
    "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600",
    "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600",
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600",
  ],
  "Home Appliances": [
    "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600",
    "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600",
    "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=600",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600",
    "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",
  ],
  Toys: [
    "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600",
    "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600",
    "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600",
    "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600",
    "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=600",
  ],
  Accessories: [
    "https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?w=600",
    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600",
    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
    "https://images.unsplash.com/photo-1505022610485-0249ba5b3675?w=600",
    "https://images.unsplash.com/photo-1573408301185-9519f94816ca?w=600",
  ],
  Beauty: [
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600",
    "https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=600",
    "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600",
    "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=600",
    "https://images.unsplash.com/photo-1607748862156-7c548e7e98f4?w=600",
  ],
  Others: [
    "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
    "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=600",
    "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=600",
    "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600",
  ],
};

// ─── Product seeds per category ───────────────────────────────────────────────
const productSeeds = {
  Electronics: [
    { name: "Wireless Noise-Cancelling Headphones", price: 125.00, description: "Premium over-ear headphones with 30h battery life, ANC, and hi-fi audio quality." },
    { name: "Bluetooth Speaker Pro", price: 59.99, description: "360° surround sound, IPX7 waterproof, 20h playtime." },
    { name: "4K Smart LED TV 55\"", price: 499.00, description: "Ultra HD display with HDR10, built-in streaming apps, and voice control." },
    { name: "Mechanical Gaming Keyboard", price: 89.99, description: "RGB backlit keys, tactile switches, anti-ghosting for serious gamers." },
    { name: "Wireless Gaming Mouse", price: 69.99, description: "16000 DPI sensor, 6 programmable buttons, ergonomic design." },
    { name: "27\" QHD Monitor", price: 329.00, description: "2560×1440 resolution, 144Hz refresh, IPS panel with HDR support." },
    { name: "USB-C Hub 7-in-1", price: 45.00, description: "4K HDMI, 3×USB-A, SD card reader, 100W PD charging." },
    { name: "Portable SSD 1TB", price: 99.99, description: "Read up to 1050MB/s, drop-resistant, USB 3.2 Gen 2." },
    { name: "Smartwatch Series X", price: 249.00, description: "Health tracking, GPS, SpO2 monitor, 7-day battery life." },
    { name: "True Wireless Earbuds", price: 79.99, description: "ANC, 8h playback + 24h case, IPX4 splash-proof." },
    { name: "Action Camera 4K", price: 159.00, description: "4K/60fps video, waterproof to 10m, built-in stabilization." },
    { name: "Laptop Stand Aluminum", price: 35.99, description: "Adjustable height, foldable, supports up to 17\" laptops." },
    { name: "Ring Light 18\"", price: 55.00, description: "3 color modes, dimmable, perfect for streaming and photography." },
    { name: "Portable Charger 20000mAh", price: 39.99, description: "Dual USB-A + USB-C, fast charge, LED battery indicator." },
    { name: "Smart Home Hub", price: 119.00, description: "Controls all your smart devices, compatible with Alexa & Google Home." },
    { name: "Webcam 1080p HD", price: 49.99, description: "Built-in mic, plug-and-play USB, wide-angle lens for video calls." },
    { name: "Gaming Headset 7.1", price: 75.00, description: "Surround sound, noise-cancelling mic, memory foam cushions." },
    { name: "Wireless Charging Pad", price: 25.99, description: "15W fast wireless charging, Qi compatible, slim design." },
    { name: "Mini Projector 4K", price: 289.00, description: "150\" projection, built-in speakers, HDMI/USB/BT." },
    { name: "Drone with 4K Camera", price: 379.00, description: "30-min flight time, 3-axis gimbal, obstacle avoidance." },
    { name: "Electric Toothbrush Pro", price: 69.99, description: "Sonic cleaning, 5 modes, 2-min smart timer, 30-day battery." },
    { name: "Smart Doorbell Camera", price: 99.00, description: "1080p HD, motion detection, two-way audio, night vision." },
    { name: "LED Desk Lamp Smart", price: 45.00, description: "App-controlled, adjustable color temp, USB charging port." },
    { name: "Noise-Cancelling Earphones", price: 95.00, description: "Hybrid ANC, 10h battery, premium metal build." },
    { name: "Portable Bluetooth Keyboard", price: 39.99, description: "Foldable design, rechargeable, works with tablets and phones." },
  ],
  Clothes: [
    { name: "Men's Classic Oxford Shirt", price: 45.00, description: "100% cotton, slim fit, available in multiple colors." },
    { name: "Women's Floral Maxi Dress", price: 59.99, description: "Lightweight chiffon, flowy silhouette, summer-ready." },
    { name: "Unisex Hooded Sweatshirt", price: 49.99, description: "Fleece-lined, kangaroo pocket, relaxed fit." },
    { name: "Men's Slim Fit Chinos", price: 55.00, description: "Stretch fabric, tapered leg, machine washable." },
    { name: "Women's Yoga Leggings", price: 39.99, description: "High-waist, 4-way stretch, moisture-wicking fabric." },
    { name: "Men's Puffer Jacket", price: 89.99, description: "Water-resistant, lightweight down, packable design." },
    { name: "Women's Trench Coat", price: 119.00, description: "Double-breasted, belted, timeless silhouette." },
    { name: "Men's Graphic Tee", price: 24.99, description: "100% cotton, vintage-inspired print, crew neck." },
    { name: "Women's Knit Sweater", price: 65.00, description: "Cozy ribbed knit, oversized fit, autumn palette." },
    { name: "Men's Denim Jacket", price: 79.99, description: "Classic indigo wash, button-front, chest pockets." },
    { name: "Women's Button-Down Blouse", price: 42.00, description: "Breathable linen blend, relaxed fit, multiple colors." },
    { name: "Men's Athletic Shorts", price: 29.99, description: "Quick-dry fabric, built-in liner, side pockets." },
    { name: "Women's Wrap Dress", price: 55.00, description: "V-neck, adjustable tie waist, versatile styling." },
    { name: "Men's Formal Blazer", price: 139.00, description: "Structured shoulders, slim lapel, fully lined." },
    { name: "Women's Denim Shorts", price: 34.99, description: "High-waist, frayed hem, stretch denim." },
    { name: "Men's Thermal Undershirt", price: 22.00, description: "Moisture-wicking, seamless design, base layer." },
    { name: "Women's Cargo Pants", price: 59.99, description: "Multi-pocket, relaxed fit, utility style." },
    { name: "Men's Polo Shirt", price: 38.00, description: "Piqué cotton, classic fit, ribbed collar." },
    { name: "Women's Sports Bra", price: 29.99, description: "Medium support, moisture-wicking, racerback design." },
    { name: "Men's Linen Trousers", price: 65.00, description: "Breathable linen, wide leg, summer essential." },
    { name: "Women's Midi Skirt", price: 45.00, description: "Pleated satin, elastic waist, elegant drape." },
    { name: "Men's Turtleneck Sweater", price: 69.00, description: "Fine merino wool, ribbed cuffs, slim profile." },
    { name: "Women's Puffer Vest", price: 55.00, description: "Lightweight insulation, zip pockets, versatile layer." },
    { name: "Men's Board Shorts", price: 34.99, description: "Quick-dry, elastic waist, tropical print." },
    { name: "Women's Blazer Jacket", price: 95.00, description: "Tailored fit, notch lapel, stretch fabric." },
  ],
  Shoes: [
    { name: "Men's Running Sneakers", price: 89.99, description: "Lightweight mesh upper, responsive foam sole, breathable." },
    { name: "Women's Heeled Sandals", price: 69.99, description: "Block heel, adjustable ankle strap, faux leather." },
    { name: "Men's Leather Oxford Shoes", price: 129.00, description: "Genuine leather, Goodyear-welted sole, classic brogue detailing." },
    { name: "Women's White Sneakers", price: 75.00, description: "Clean minimal design, memory foam insole, vegan leather." },
    { name: "Men's Hiking Boots", price: 149.00, description: "Waterproof Gore-Tex, Vibram sole, ankle support." },
    { name: "Women's Ballet Flats", price: 45.00, description: "Soft leather lining, cushioned footbed, pointed toe." },
    { name: "Men's Chelsea Boots", price: 119.00, description: "Elastic side panels, pull-tab, stacked heel." },
    { name: "Women's Platform Boots", price: 99.00, description: "Chunky platform, lace-up front, synthetic upper." },
    { name: "Men's Slip-On Loafers", price: 79.99, description: "Suede upper, rubber sole, metal horsebit detail." },
    { name: "Women's Running Shoes", price: 95.00, description: "Energy-return foam, breathable knit, wide toe box." },
    { name: "Men's Casual Canvas Shoes", price: 39.99, description: "Classic canvas upper, rubber sole, unisex style." },
    { name: "Women's Ankle Boots", price: 89.00, description: "Block heel, side zip, faux suede finish." },
    { name: "Men's Trail Running Shoes", price: 109.00, description: "Aggressive outsole, rock plate, waterproof lining." },
    { name: "Women's Espadrille Wedges", price: 55.00, description: "Jute-wrapped wedge, canvas upper, summer style." },
    { name: "Men's Moccasin Slippers", price: 35.00, description: "Sherpa lining, leather sole, indoor/outdoor use." },
    { name: "Women's Strappy Heels", price: 79.00, description: "Slim heel, toe strap, faux suede in seasonal colors." },
    { name: "Men's Boat Shoes", price: 85.00, description: "Non-marking sole, hand-stitched moccasin, nautical detail." },
    { name: "Women's Cowboy Boots", price: 129.00, description: "Genuine leather, decorative stitching, square toe." },
    { name: "Men's Dress Shoes", price: 139.00, description: "Patent leather, cap toe, cushioned leather insole." },
    { name: "Women's Slide Sandals", price: 29.99, description: "Cushioned footbed, adjustable strap, pool-to-street." },
    { name: "Men's Skate Shoes", price: 65.00, description: "Vulcanized sole, reinforced toe cap, classic colorways." },
    { name: "Women's Mule Heels", price: 69.00, description: "Open back, kitten heel, suede upper." },
    { name: "Men's Sandals Sport", price: 49.99, description: "Adjustable straps, contoured footbed, all-day comfort." },
    { name: "Women's Loafer Flats", price: 65.00, description: "Penny slot detail, cushioned insole, polished finish." },
    { name: "Men's Winter Snow Boots", price: 119.00, description: "Waterproof shell, fleece lining, anti-slip sole." },
  ],
  "Home Appliances": [
    { name: "Air Fryer 5.5L", price: 79.99, description: "Rapid air technology, 8 presets, dishwasher-safe basket." },
    { name: "Robot Vacuum Cleaner", price: 249.00, description: "Auto mapping, 120min runtime, works with Alexa/Google." },
    { name: "Instant Pot 7-in-1", price: 99.00, description: "Pressure cooker, slow cooker, rice cooker, and more." },
    { name: "Stand Mixer 5Qt", price: 199.00, description: "10-speed motor, includes dough hook, whisk, and beater." },
    { name: "French Press Coffee Maker", price: 34.99, description: "Borosilicate glass, stainless steel plunger, 1L capacity." },
    { name: "Cordless Vacuum Cleaner", price: 179.00, description: "Powerful suction, 45min battery, lightweight design." },
    { name: "Electric Kettle 1.7L", price: 45.00, description: "Temperature control, keep-warm function, BPA-free." },
    { name: "Toaster Oven Air Fryer", price: 139.00, description: "12-in-1 functions, large capacity, digital controls." },
    { name: "Handheld Garment Steamer", price: 49.99, description: "Fast heat-up, travel-friendly, removes wrinkles in minutes." },
    { name: "Espresso Machine", price: 299.00, description: "15-bar pressure, built-in grinder, milk frother wand." },
    { name: "Smart Refrigerator", price: 899.00, description: "Family Hub screen, FlexZone drawer, ice/water dispenser." },
    { name: "Dishwasher Compact", price: 349.00, description: "6 wash programs, energy efficient, quiet operation." },
    { name: "Washing Machine 8kg", price: 499.00, description: "15 programs, 1400 RPM spin, steam function." },
    { name: "Tumble Dryer 8kg", price: 399.00, description: "Sensor drying, 14 programs, A++ energy rated." },
    { name: "Air Purifier HEPA", price: 149.00, description: "True HEPA filter, covers 500 sq ft, whisper-quiet." },
    { name: "Electric Blanket Double", price: 59.99, description: "10 heat settings, machine washable, auto shut-off." },
    { name: "Dehumidifier 20L/Day", price: 129.00, description: "Auto humidity control, 2.5L tank, energy efficient." },
    { name: "Blender 2000W", price: 89.99, description: "8 speeds + pulse, self-cleaning, BPA-free jar." },
    { name: "Food Processor 10-Cup", price: 119.00, description: "Multiple blades, large feed tube, dishwasher-safe parts." },
    { name: "Rice Cooker 1.8L", price: 55.00, description: "Fuzzy logic, keep-warm, brown/white/sushi modes." },
    { name: "Electric Grill Indoor", price: 79.99, description: "Non-stick surface, adjustable temp, removable plates." },
    { name: "Bread Maker 1kg", price: 89.00, description: "19 programs, 3 crust settings, fruit & nut dispenser." },
    { name: "Hand Mixer 5-Speed", price: 35.00, description: "Turbo function, 2 beaters + 2 dough hooks included." },
    { name: "Slow Cooker 6.5Qt", price: 49.99, description: "3 heat settings, digital timer, dishwasher-safe insert." },
    { name: "Induction Cooktop", price: 69.99, description: "9 power levels, boost mode, child lock safety." },
  ],
  Toys: [
    { name: "LEGO City Police Station", price: 79.99, description: "743 pieces, includes 5 minifigures, police vehicles." },
    { name: "Remote Control Car 4WD", price: 49.99, description: "2.4GHz control, 30 km/h, off-road capable." },
    { name: "Plush Unicorn Large", price: 24.99, description: "Super-soft, 50cm tall, machine washable." },
    { name: "Educational Science Kit", price: 39.99, description: "30+ experiments, includes all materials, ages 8+." },
    { name: "Wooden Puzzle 200pcs", price: 19.99, description: "Laser-cut pieces, nature theme, develops problem-solving." },
    { name: "Baby Activity Gym", price: 55.00, description: "5 stimulating toys, detachable mat, folds for storage." },
    { name: "Foam Dart Blaster Set", price: 34.99, description: "Includes 2 blasters, 40 darts, safety-tested." },
    { name: "Art & Craft Mega Kit", price: 45.00, description: "200+ pieces: paints, crayons, brushes, clay, stickers." },
    { name: "Building Blocks 150pcs", price: 29.99, description: "BPA-free plastic, large pieces safe for ages 1+." },
    { name: "Magnetic Drawing Board", price: 22.99, description: "Mess-free drawing, dual-color screen, carry handle." },
    { name: "Interactive Globe", price: 69.99, description: "Touch-sensitive, 20,000+ facts, quizzes, and maps." },
    { name: "Beginner Guitar 3/4", price: 89.00, description: "Steel strings, spruce top, includes picks & tuner." },
    { name: "Kids' Telescope", price: 55.00, description: "70mm aperture, 2 eyepieces, sturdy tripod." },
    { name: "Dinosaur Figure Set 12pcs", price: 29.99, description: "Hand-painted, realistic details, durable PVC material." },
    { name: "Roller Skates Kids", price: 45.00, description: "Adjustable size 4 ways, LED wheels, protective gear included." },
    { name: "Dollhouse Wooden 4-Room", price: 119.00, description: "Pre-assembled, includes furniture & 3 dolls." },
    { name: "Kinetic Sand 2kg", price: 24.99, description: "Non-toxic, never dries out, includes molds." },
    { name: "Coding Robot for Kids", price: 79.99, description: "Learn programming basics, 40+ missions, app-connected." },
    { name: "Water Gun XL", price: 19.99, description: "3L tank, pump-action, range up to 10m." },
    { name: "Karaoke Machine Kids", price: 49.99, description: "Bluetooth, echo effect, LED lights, 2 mics." },
    { name: "Slime Kit 20 Colors", price: 29.99, description: "Non-toxic, glitter & glow-in-dark options included." },
    { name: "Electric Train Set", price: 89.99, description: "Figure-8 track, sound & light effects, remote control." },
    { name: "Board Game Strategy", price: 34.99, description: "2-6 players, ages 8+, 60-90 min playtime." },
    { name: "Bubbles Machine Automatic", price: 22.99, description: "Continuous bubble output, includes 3 refills." },
    { name: "Toy Kitchen Playset", price: 65.00, description: "Realistic sounds, includes 30+ accessories, lights up." },
  ],
  Accessories: [
    { name: "Leather Bifold Wallet", price: 39.99, description: "Full-grain leather, RFID blocking, 8 card slots." },
    { name: "Canvas Backpack 30L", price: 55.00, description: "Laptop compartment, adjustable straps, water-resistant." },
    { name: "Aviator Sunglasses", price: 49.99, description: "UV400 protection, metal frame, polarized lenses." },
    { name: "Leather Belt Men's", price: 34.99, description: "Genuine leather, antique brass buckle, 3.5cm width." },
    { name: "Silk Scarf Women's", price: 45.00, description: "100% silk, hand-rolled edges, versatile styling." },
    { name: "Fanny Pack Streetwear", price: 29.99, description: "Adjustable strap, multiple zips, nylon material." },
    { name: "Straw Sun Hat", price: 24.99, description: "Wide brim, adjustable inner band, packable." },
    { name: "Leather Gloves Driving", price: 55.00, description: "Perforated leather, cashmere lining, touch-screen tips." },
    { name: "Statement Necklace Gold", price: 35.00, description: "18k gold-plated, chunky chain, adjustable length." },
    { name: "Sterling Silver Earrings", price: 29.99, description: "925 silver, hypoallergenic, geometric design." },
    { name: "Wool Beanie Hat", price: 22.00, description: "100% merino wool, ribbed cuff, one size fits all." },
    { name: "Sports Gym Bag", price: 45.00, description: "Separate shoe compartment, water bottle holder, 40L." },
    { name: "Crossbody Mini Bag", price: 55.00, description: "Vegan leather, adjustable chain strap, multiple pockets." },
    { name: "Tie Silk Business", price: 39.99, description: "100% silk, classic patterns, 8cm width." },
    { name: "Bucket Hat Canvas", price: 19.99, description: "Reversible design, packable, UPF 50+ protection." },
    { name: "Braided Leather Bracelet", price: 18.00, description: "Genuine leather, magnetic clasp, unisex design." },
    { name: "Watch Strap 22mm Leather", price: 25.99, description: "Genuine leather, quick-release pins, multiple colors." },
    { name: "Card Holder Slim", price: 22.00, description: "RFID blocking, aluminum case, holds 6 cards." },
    { name: "Travel Umbrella Compact", price: 29.99, description: "Auto open/close, windproof frame, Teflon-coated canopy." },
    { name: "Hair Clip Set 10pcs", price: 15.99, description: "Assorted sizes, cellulose acetate, strong hold." },
    { name: "Laptop Bag 15.6\"", price: 49.99, description: "Water-resistant, padded compartment, shoulder & handle carry." },
    { name: "Passport Holder Travel", price: 18.99, description: "RFID blocking, PU leather, card slots & pen loop." },
    { name: "Cufflinks Silver Set", price: 34.99, description: "Rhodium-plated, geometric design, gift box included." },
    { name: "Chain Belt Chunky", price: 25.00, description: "Gold-tone metal, adjustable, fashion statement piece." },
    { name: "Wristlet Clutch Bag", price: 35.00, description: "PU leather, zip closure, detachable wrist strap." },
  ],
  Beauty: [
    { name: "Vitamin C Face Serum", price: 34.99, description: "20% vitamin C, hyaluronic acid, brightening formula." },
    { name: "Retinol Night Cream", price: 45.00, description: "0.3% retinol, peptides, reduces fine lines overnight." },
    { name: "SPF 50 Sunscreen Fluid", price: 22.99, description: "Lightweight, non-greasy, suitable for all skin types." },
    { name: "Hyaluronic Acid Toner", price: 19.99, description: "3-weight HA, plumps skin, fragrance-free formula." },
    { name: "Lip Gloss Set 6 Colors", price: 18.99, description: "Non-sticky, high shine, enriched with vitamin E." },
    { name: "Matte Foundation 40 Shades", price: 39.99, description: "Full coverage, 24-hour wear, SPF 15 protection." },
    { name: "Eyeshadow Palette 18 Shades", price: 29.99, description: "Matte & shimmer mix, highly pigmented, blendable." },
    { name: "Argan Oil Hair Serum", price: 24.99, description: "Frizz control, heat protection, adds shine." },
    { name: "Perfume Floral 50ml", price: 65.00, description: "Rose, jasmine & peach notes, 8-hour longevity." },
    { name: "Moisturizing Lip Balm 3-Pack", price: 12.99, description: "Shea butter, vanilla scent, SPF 15." },
    { name: "Beard Grooming Kit", price: 45.00, description: "Beard oil, balm, brush, comb — all natural ingredients." },
    { name: "Micellar Cleansing Water", price: 16.99, description: "Removes makeup & impurities, no rinsing needed." },
    { name: "Sheet Mask Box 20pcs", price: 24.99, description: "Variety pack, K-beauty formulas, hydrating & brightening." },
    { name: "Curl Defining Cream", price: 22.00, description: "Defines curls, reduces frizz, no crunch formula." },
    { name: "Facial Roller Jade", price: 19.99, description: "100% natural jade, reduces puffiness, improves circulation." },
    { name: "Body Scrub Coffee", price: 18.99, description: "Arabica coffee grounds, coconut oil, exfoliates & softens." },
    { name: "Collagen Eye Patches 30 Pairs", price: 29.99, description: "Reduces dark circles, depuffs under-eye area." },
    { name: "Volumizing Mascara", price: 22.99, description: "Buildable formula, long-wearing, smudge-proof." },
    { name: "Brow Pencil Micro", price: 16.99, description: "Ultra-fine tip, 3 shades, up to 36-hour wear." },
    { name: "Setting Spray 100ml", price: 19.99, description: "Locks makeup for 16 hours, matte or dewy finish." },
    { name: "Brightening Niacinamide Serum", price: 28.99, description: "10% niacinamide + zinc, minimizes pores." },
    { name: "Shower Gel Luxury 400ml", price: 14.99, description: "Shea butter enriched, tropical scent, sulfate-free." },
    { name: "Lash Growth Serum", price: 39.99, description: "Peptide complex, makes lashes longer & fuller in 4 weeks." },
    { name: "Self-Tanning Mousse", price: 24.99, description: "Natural-looking tan, 1-hour express formula." },
    { name: "Teeth Whitening Strips 14-Day", price: 29.99, description: "ADA-accepted, removes stains, enamel-safe formula." },
  ],
  Others: [
    { name: "Yoga Mat 6mm", price: 34.99, description: "Non-slip texture, alignment lines, carries strap included." },
    { name: "Fitness Resistance Bands Set", price: 24.99, description: "5 resistance levels, latex-free, door anchor included." },
    { name: "Water Bottle 1L Insulated", price: 29.99, description: "24h cold / 12h hot, leakproof lid, BPA-free." },
    { name: "Desk Organizer Bamboo", price: 22.00, description: "5 compartments, eco-friendly bamboo, modern design." },
    { name: "Scented Candle Set 3pcs", price: 35.00, description: "Soy wax, cotton wick, 40h burn time each." },
    { name: "Journal Hardcover A5", price: 18.99, description: "Dotted pages, lay-flat binding, ribbon bookmark." },
    { name: "Meditation Cushion", price: 45.00, description: "Buckwheat fill, removable cover, ergonomic support." },
    { name: "Travel Pillow Memory Foam", price: 29.99, description: "360° neck support, machine-washable cover." },
    { name: "Reusable Grocery Bags 5-Pack", price: 16.99, description: "Foldable, machine washable, 22kg capacity each." },
    { name: "Bike Helmet Urban", price: 59.99, description: "CPSC certified, dial fit, 14 air vents." },
    { name: "Jump Rope Speed", price: 19.99, description: "Adjustable length, ball bearing system, foam handles." },
    { name: "Electric Foot Massager", price: 79.99, description: "Shiatsu nodes, heat function, 3 intensity levels." },
    { name: "Camping Lantern Solar", price: 24.99, description: "USB charging, 3 light modes, collapsible design." },
    { name: "Herb Grow Kit 6 Plants", price: 29.99, description: "Includes seeds, pots, soil discs, grow guide." },
    { name: "Playing Cards Luxury", price: 15.99, description: "100% plastic, waterproof, casino grade quality." },
    { name: "Foam Roller 33cm", price: 22.00, description: "High-density EVA foam, textured surface, full body." },
    { name: "Puzzle 1000pcs Landscape", price: 22.99, description: "Premium cardboard, artist-designed image, anti-glare." },
    { name: "Digital Food Scale", price: 19.99, description: "0.1g precision, tare function, backlit LCD." },
    { name: "Bamboo Cutting Board XL", price: 29.99, description: "Antibacterial surface, juice groove, non-slip feet." },
    { name: "Aromatherapy Diffuser", price: 35.00, description: "Ultrasonic, 500ml, 7 LED colors, timer function." },
    { name: "Book Stand Adjustable", price: 24.99, description: "6 angles, foldable, fits books & tablets." },
    { name: "Shoe Rack 5-Tier", price: 39.99, description: "Steel frame, holds 15 pairs, easy assembly." },
    { name: "Pet Food Bowl Set", price: 18.99, description: "Stainless steel, non-slip base, dishwasher safe." },
    { name: "Succulent Plant Trio", price: 22.00, description: "Low-maintenance, hand-potted, includes care card." },
    { name: "Sewing Kit Deluxe", price: 19.99, description: "50+ pieces: needles, threads, scissors, thimbles." },
  ],
};

// ─── Build the product array 
let idCounter = 1;
const allProductsRaw = [];

Object.entries(productSeeds).forEach(([category, seeds]) => {
  seeds.forEach((seed) => {
    const imgs = categoryImages[category];
    // Cycle through 5 images, shuffling for variety
    const shuffledImgs = [...imgs].sort(() => 0.5 - Math.random());

    allProductsRaw.push({
      id: idCounter++,
      name: seed.name,
      price: seed.price,
      originalPrice: parseFloat((seed.price * (1 + (Math.random() * 0.4 + 0.05))).toFixed(2)),
      category,
      description: seed.description,
      images: [
        `${shuffledImgs[0]}&sig=${idCounter}`,
        `${shuffledImgs[1]}&sig=${idCounter + 1}`,
        `${shuffledImgs[2]}&sig=${idCounter + 2}`,
        `${shuffledImgs[3]}&sig=${idCounter + 3}`,
        `${shuffledImgs[4] || shuffledImgs[0]}&sig=${idCounter + 4}`,
      ],
      rating: parseFloat((3.5 + Math.random() * 1.5).toFixed(1)),
      reviewCount: Math.floor(50 + Math.random() * 4500),
      badge: Math.random() > 0.7 ? (Math.random() > 0.5 ? "Best Seller" : "New") : null,
      deliveryInfo: `Ships within ${Math.random() > 0.5 ? "1-2" : "2-3"} business days. Free delivery on orders over $35.`,
      relatedProducts: [], // filled below
      reviews: getReviews(Math.floor(2 + Math.random() * 4)),
      inStock: Math.random() > 0.1,
    });
  });
});

// ─── Assign relatedProducts (same category, random 4) 
allProductsRaw.forEach((product) => {
  const sameCategory = allProductsRaw
    .filter((p) => p.category === product.category && p.id !== product.id)
    .map((p) => p.id);
  const shuffled = sameCategory.sort(() => 0.5 - Math.random());
  product.relatedProducts = shuffled.slice(0, 4);
});

// ─── Export 
const productList = allProductsRaw;

// All unique categories
const categoryList = [...new Set(productList.map((p) => p.category))];

// Get products by category
const getProductsByCategory = (category) =>
  productList.filter((p) => p.category === category);

// Get product by ID
const getProductById = (id) =>
  productList.find((p) => p.id === parseInt(id));

// Get featured products (first 10)
const getFeaturedProducts = () => productList.slice(0, 10);

// Get top sellers (rating >= 4.5, first 10)
const getTopSellers = () =>
  productList.filter((p) => p.rating >= 4.5).slice(0, 10);

// Search products by name
const searchProducts = (query) => {
  const q = query.toLowerCase();
  return productList.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
  );
};