/* Estate3D Studio — location map (MapLibre via HatchMaps + MapHelpers).
   Markers 1-8 come from the active property's `landmarks` in config.js.
   Marker 1 is the house ("you are here"); markers 2-8 are nearby places.
   Selecting a place draws the route from the house and shows road distance,
   drive minutes and walk minutes. Turn-by-turn directions open Google Maps. */
function dirUrl(dest,mode){
  try{
    if(window.MapHelpers&&MapHelpers.mapsDirectionsUrl)
      return MapHelpers.mapsDirectionsUrl(dest,{origin:{lat:state.prop.coords.lat,lng:state.prop.coords.lng},travelmode:mode});
  }catch(e){}
  return "https://www.google.com/maps/dir/?api=1&origin="+state.prop.coords.lat+","+state.prop.coords.lng+
    "&destination="+dest.lat+","+dest.lng+"&travelmode="+mode;
}

function renderLocation(){
  var p=state.prop,lm=p.landmarks||[];
  $("locSub").innerHTML="You are here: <b>"+esc(p.name)+", "+esc(p.location)+"</b> — exact pin "+
    p.coords.lat.toFixed(5)+"° N, "+p.coords.lng.toFixed(5)+"° E (marker <b>1</b>). "+
    "Tap <b>1</b> to return to the house, or tap <b>2–"+(lm.length+1)+"</b> — market, school, hospital and more — "+
    "to see the route from the house with road distance and travel time.";
  locPlaces=[{label:p.name,venue:p.name,address:"Tapulanga Street",locality:"Bacolod City",
              lat:p.coords.lat,lng:p.coords.lng}].concat(lm.map(function(t){
    return {label:t.name,venue:t.name,locality:"Bacolod City",lat:t.lat,lng:t.lng};
  }));
  var cards='<button class="loc-card" data-loc="0" aria-pressed="'+(locSel===0)+'">'+
    '<span class="loc-num">1</span><span><span class="cat">You are here</span><b>'+esc(p.name)+'</b>'+
    '<span>Exact location — '+esc(p.location)+" · "+p.coords.lat.toFixed(5)+"° N, "+
    p.coords.lng.toFixed(5)+'° E</span></span><span class="dist">the house</span></button>';
  lm.forEach(function(t,i){
    cards+='<button class="loc-card" data-loc="'+(i+1)+'" aria-pressed="'+(locSel===i+1)+'">'+
      '<span class="loc-num">'+(i+2)+'</span><span><span class="cat">'+esc(t.cat)+'</span><b>'+esc(t.name)+'</b>'+
      '<span>'+esc(t.note)+'</span>'+
      '<span class="times">🚗 '+t.driveKm.toFixed(2)+' km · '+t.driveMin+' min drive &nbsp;·&nbsp; 🚶 '+t.walkMin+' min walk</span></span>'+
      '<span class="dist">'+t.driveMin+' min</span></button>';
  });
  $("locCards").innerHTML=cards;
  if(locSel>0&&lm[locSel-1]){
    var t=lm[locSel-1];
    $("routeInfo").innerHTML="<b>Route:</b> "+esc(p.name)+" → "+esc(t.name)+" ("+esc(t.cat.toLowerCase())+
      ") — head <b>"+t.dir+"</b>. <b>"+t.driveKm.toFixed(2)+" km</b> by road, about <b>"+t.driveMin+
      " min drive</b> or <b>"+t.walkMin+" min walk</b>."+
      '<div class="route-actions"><a class="btn" target="_blank" rel="noopener" href="'+dirUrl(t,"driving")+'">Directions — driving</a>'+
      '<a class="btn ghost" target="_blank" rel="noopener" href="'+dirUrl(t,"walking")+'">Directions — walking</a>'+
      '<button class="btn ghost" id="backHomeBtn">← Back to the house (1)</button></div>';
    var bh=$("backHomeBtn");if(bh)bh.onclick=function(){selectLoc(0);};
  }else{
    $("routeInfo").innerHTML="<b>1 · "+esc(p.name)+"</b> is pinned at <b>"+p.coords.lat.toFixed(5)+
      "° N, "+p.coords.lng.toFixed(5)+"° E</b> — "+esc(p.location)+
      ". Tap a numbered place to draw its route from the house."+
      '<div class="route-actions"><a class="btn" target="_blank" rel="noopener" href="'+
      "https://www.google.com/maps/dir/?api=1&destination="+p.coords.lat+","+p.coords.lng+'">Directions to the house</a>'+
      '<a class="btn ghost" href="#book">Book a Viewing</a></div>';
  }
  document.querySelectorAll("[data-loc]").forEach(function(el){
    el.addEventListener("click",function(){selectLoc(parseInt(el.dataset.loc,10));});
  });
  mountLocMap();
}

function selectLoc(i){
  locSel=(i===null||i===undefined)?0:i;
  renderLocation();
  if(locMap&&locMap.selectPlace){try{locMap.selectPlace(locSel);}catch(e){}}
}

function mountLocMap(){
  if(locMap||!$("realMap"))return;
  var p=state.prop,lm=p.landmarks||[];
  var routes={type:"FeatureCollection",features:lm.map(function(t){
    return {type:"Feature",properties:{},
      geometry:{type:"LineString",coordinates:[[p.coords.lng,p.coords.lat],[t.lng,t.lat]]}};
  })};
  function fallback(){
    var img=$("mapFallback"),div=$("realMap");
    if(div)div.style.display="none";
    if(img)img.style.display="block";
  }
  try{
    if(!window.MapHelpers||!MapHelpers.mountMap){fallback();return;}
    locMap=MapHelpers.mountMap($("realMap"),{
      places:locPlaces,baseStyle:"light",
      marker:function(place,index,selected){
        return '<div class="pin'+(index===0?" pin--house":"")+(selected?" pin--on":"")+'">'+(index+1)+"</div>";
      },
      onSelectPlace:function(index){
        if(index===null||index===undefined)return;
        if(index!==locSel){locSel=index;renderLocation();}
      },
      overlays:[{id:"routes",data:routes,layers:[{
        id:"routes-line",type:"line",source:"routes",
        paint:{"line-color":"#b4643f","line-width":2.6,"line-opacity":0.75,"line-dasharray":[2,1.6]}
      }]}]
    },fallback);
    if(!locMap)fallback();
  }catch(e){fallback();}
}
