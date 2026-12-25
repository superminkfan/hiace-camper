syncSky7();
updateDrapes();refresh();size();
if(['#steering','#brakes','#rack','#drum','#disc','#tracks'].includes(location.hash)){
 const id=location.hash.slice(1);
 preset('climate');$(['steering','rack','tracks'].includes(id)?'steering13':'brakes13').click();
 if(['rack','drum','disc'].includes(id))climate9.focusMechanism(id,true);
 else climate9.view(id==='tracks'?'second':'main',true)
}
if(['#suspension','#front-suspension','#rear-suspension'].includes(location.hash)){
 preset('climate');$('suspension12').click();
 climate9.view(location.hash==='#front-suspension'?'fore':location.hash==='#rear-suspension'?'aft':'main',true)
}
if(location.hash==='#powertrain'){preset('climate');$('powertrain10').click();climate9.view('main',true)}
if(location.hash==='#climate'||location.hash==='#internal')preset('climate');
if(['#airflow','#airbeds'].includes(location.hash)){
 preset('climate');
 if(location.hash==='#airbeds'){$('lower11').click();$('upper11').click()}
 climate9.view('air',true)
}
if(location.hash==='#camp'||location.hash==='#night'||location.hash==='#plot'){
 if(location.hash==='#night'){$('hourSlider7').value=1320;site7.hour=22;applyWeather7()}
 preset('camp');
 if(location.hash==='#plot')editPlot7(true)
}
if(location.hash==='#walk')special6('walk');
if(location.hash==='#draft')special6('draft');

if(location.hash==='#four'){preset('sleep');openFit()}
stage();$('loading').hidden=true;
