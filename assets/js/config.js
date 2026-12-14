/* Estate3D Studio — PROPERTY CONFIGURATION (edit this file to re-skin the template).
   Add a house / condo / apartment / villa by adding one object to PROPERTIES.
   Photos live in assets/images/ — replace the files, keep the filenames, or update the paths here.
   NOTE: the condo sample reuses the house photos (same image files) — that is intentional in the
   sample data. Give the condo its own photos by adding new files and pointing its rooms at them.
   Room x,z = metres from the back-left corner of the footprint; w = width, d = length.
   Areas and dimension lines are computed from w x d, never hardcoded. */

"use strict";
window.addEventListener("error",function(e){var b=document.getElementById("errBox");if(b){b.style.display="block";b.textContent="3D viewer notice: "+(e.message||"failed to load");}});
var REDUCED=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============================================================
   PROPERTY CONFIGURATION — the reusable template core.
   Add a house / condo / apartment / villa by adding one object.
   Room x,z = metres from the back-left corner of the footprint;
   w = width (left-right), d = length (front-back).
   Areas and dimension lines are computed, never hardcoded.
   ============================================================ */
var PROPERTIES=[
{
  id:"casa-mandalagan", name:"Casa Mandalagan", type:"House for sale",
  tagline:"A two-storey family house behind Robinsons Place — explore every room in 3D.",
  location:"Tapulanga Street, Brgy. Mandalagan, Bacolod City 6100",
  coords:{lat:10.68920,lng:122.96106},
  landmarks:[
    {name:"Robinsons Place Bacolod",cat:"Mall & supermarket",note:"Mall, supermarket, cinemas and dining on Lacson Street, behind the house.",lat:10.69130,lng:122.95824,dir:"north-west",driveKm:1.71,driveMin:6,walkMin:20},
    {name:"Lopue's Mandalagan",cat:"Market & grocery",note:"Department store and grocery on Lacson Street — the nearest everyday market run.",lat:10.69639,lng:122.96094,dir:"north",driveKm:2.04,driveMin:6,walkMin:29},
    {name:"St. Scholastica's Academy",cat:"School",note:"Private school on La Salle Avenue, the nearest school to the house.",lat:10.68401,lng:122.96604,dir:"south-east",driveKm:2.19,driveMin:6,walkMin:20},
    {name:"University of St. La Salle",cat:"University",note:"One of Bacolod's major universities, straight down La Salle Avenue.",lat:10.67868,lng:122.96256,dir:"south",driveKm:2.21,driveMin:7,walkMin:26},
    {name:"Riverside Medical Center",cat:"Hospital",note:"The nearest hospital, for emergencies and everyday care.",lat:10.68308,lng:122.95774,dir:"south-west",driveKm:1.73,driveMin:6,walkMin:24},
    {name:"Capitol Park & Lagoon",cat:"Park",note:"The provincial capitol grounds — jogging loop, lagoon and weekend food stalls.",lat:10.67588,lng:122.95278,dir:"south-west",driveKm:2.41,driveMin:7,walkMin:35},
    {name:"SM City Bacolod",cat:"Mall",note:"The city's biggest mall, by the port and reclamation area.",lat:10.67079,lng:122.94265,dir:"south-west",driveKm:4.21,driveMin:13,walkMin:61}
  ],
  price:8450000, rent:45000, currency:"PHP", lotArea:240,
  bedrooms:3, bathrooms:3, parking:2,
  footprint:{w:10,d:8},
  exteriorPhoto:"assets/images/casa-exterior.jpg",
  description:"A 160 m² two-storey house on a 240 m² lot in Mandalagan, Bacolod City — three bedrooms, three bathrooms, an open living and kitchen level, and a study upstairs. The dollhouse model is built to the same measurements as the floor plan, so what you measure is what you get.",
  floors:[{id:"ground",label:"Ground floor"},{id:"second",label:"Second floor"}],
  rooms:[
    {id:"living",name:"Living Room",floor:"ground",type:"living",x:0,z:3.8,w:4.8,d:4.2,photo:"assets/images/room-living.webp",
     description:"The front room of the house, opening to the garden through full-height glass. Oak flooring, a three-seat sofa and room for a reading corner by the window.",features:["Garden-facing glass","Oak flooring","Reading corner","Ceiling fan point"]},
    {id:"kitchen",name:"Kitchen & Dining",floor:"ground",type:"kitchen",x:4.8,z:3.8,w:5.2,d:4.2,photo:"assets/images/room-kitchen.jpg",
     description:"An open kitchen and dining space with a stone-topped island, full-height cabinetry and a six-seat dining table under pendant lights.",features:["Stone island bench","Six-seat dining","Pendant lighting","Pantry wall"]},
    {id:"foyer",name:"Foyer & Stairs",floor:"ground",type:"foyer",x:0,z:0,w:3.0,d:3.8,photo:"assets/images/room-foyer.jpg",
     description:"A calm entrance hall with an oak staircase, stone accent wall and a console for keys and post — the spine that connects both floors.",features:["Oak staircase","Stone accent wall","Console niche","Under-stair storage"]},
    {id:"guest",name:"Guest Bedroom",floor:"ground",type:"bedroom",x:3.0,z:0,w:4.2,d:3.8,photo:"assets/images/room-guest.jpg",
     description:"A ground-floor bedroom for guests or grandparents — no stairs, garden outlook, and the bathroom next door.",features:["Queen bed","Garden outlook","Built-in wardrobe","Step-free access"]},
    {id:"bath-gf",name:"Bath & Laundry",floor:"ground",type:"bath",x:7.2,z:0,w:2.8,d:3.8,photo:"assets/images/room-bath-gf.jpg",
     description:"Ground-floor bathroom combined with a laundry bench — marble-look tiling, oak vanity and a deep soaking tub.",features:["Soaking tub","Oak vanity","Laundry bench","Marble-look tile"]},
    {id:"primary",name:"Primary Suite",floor:"second",type:"bedroom",x:0,z:3.8,w:5.4,d:4.2,photo:"assets/images/room-primary.jpg",
     description:"The largest room in the house: a king-size bed, a sitting corner by the window and the ensuite bath a few steps away.",features:["King-size bed","Sitting corner","Ensuite access","Walk-in wardrobe wall"]},
    {id:"bed2",name:"Bedroom 2",floor:"second",type:"bedroom",x:5.4,z:3.8,w:4.6,d:4.2,photo:"assets/images/room-bed2.webp",
     description:"A bright second bedroom facing the street trees, sized for a queen bed, desk and full wardrobe.",features:["Queen bed","Study desk space","Built-in wardrobe","Tree outlook"]},
    {id:"study",name:"Study / Family Room",floor:"second",type:"study",x:0,z:0,w:3.6,d:3.8,photo:"assets/images/room-study.webp",
     description:"A flexible upstairs room — home office today, nursery or media room tomorrow — with a full bookshelf wall.",features:["Bookshelf wall","Work-from-home ready","Sofa bed space","Quiet rear aspect"]},
    {id:"ensuite",name:"Ensuite Bath",floor:"second",type:"bath",x:3.6,z:0,w:3.0,d:3.8,photo:"assets/images/room-ensuite.jpg",
     description:"The primary suite's ensuite: freestanding tub, double oak vanity and brushed-brass fittings in natural light.",features:["Freestanding tub","Double vanity","Brass fittings","Frosted window"]},
    {id:"bath-2f",name:"Family Bath",floor:"second",type:"bath",x:6.6,z:0,w:3.4,d:3.8,photo:"assets/images/room-bath-2f.jpg",
     description:"The shared upstairs bathroom serving Bedroom 2 and the study, with a tub, vanity and linen storage.",features:["Tub and shower","Linen storage","Oak vanity","Skylight point"]}
  ]
},
{
  id:"lacson-sky", name:"Lacson Sky Residence", type:"Condo unit for sale",
  tagline:"A one-level condo unit on Lacson Street — the same Estate3D engine, a different config.",
  location:"Lacson Street, Brgy. Mandalagan, Bacolod City 6100",
  coords:{lat:10.69130,lng:122.95824},
  price:4900000, rent:null, currency:"PHP", lotArea:null,
  bedrooms:2, bathrooms:1, parking:1,
  footprint:{w:9,d:7},
  exteriorPhoto:"assets/images/room-living.webp",
  description:"A 63 m² two-bedroom condo unit beside Robinsons Place Bacolod. One level, one config object — proof the template re-skins from house to condo without touching the engine.",
  floors:[{id:"level12",label:"Level 12"}],
  rooms:[
    {id:"c-living",name:"Living & Balcony",floor:"level12",type:"living",x:0,z:3.4,w:4.6,d:3.6,photo:"assets/images/room-living.webp",
     description:"Open living space flowing to the balcony, with city views down Lacson Street.",features:["Balcony access","City view","Oak-look flooring"]},
    {id:"c-kitchen",name:"Kitchen & Dining",floor:"level12",type:"kitchen",x:4.6,z:3.4,w:4.4,d:3.6,photo:"assets/images/room-kitchen.jpg",
     description:"Compact galley kitchen with island bench doubling as a four-seat dining table.",features:["Island bench","Built-in oven point","Stone counters"]},
    {id:"c-primary",name:"Primary Bedroom",floor:"level12",type:"bedroom",x:0,z:0,w:3.8,d:3.4,photo:"assets/images/room-primary.jpg",
     description:"Queen bedroom with wardrobe wall and morning light.",features:["Queen bed","Wardrobe wall","Blackout blinds"]},
    {id:"c-bed2",name:"Bedroom 2",floor:"level12",type:"bedroom",x:3.8,z:0,w:3.0,d:3.4,photo:"assets/images/room-bed2.webp",
     description:"Second bedroom or home office, sized for a double bed and desk.",features:["Double bed","Desk space","Wardrobe"]},
    {id:"c-bath",name:"Bathroom",floor:"level12",type:"bath",x:6.8,z:0,w:2.2,d:3.4,photo:"assets/images/room-bath-2f.jpg",
     description:"Marble-look bathroom with tub, vanity and laundry nook.",features:["Tub","Laundry nook","Marble-look tile"]}
  ]
}
];
