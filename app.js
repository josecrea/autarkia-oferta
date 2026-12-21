'use strict';
(() => {
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const hero = $('#hero-video'), tour = $('#tour-video'), film = $('#film-video');
let motionPaused = reduced.matches, tourRequested = false;
let selectedUse = 'Un espacio para mí';
const motionButton = $('#motion-control');
const playSafe = video => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
function applyMotion() {
 document.body.classList.toggle('motion-paused', motionPaused);
 motionButton.setAttribute('aria-pressed', String(motionPaused));
 motionButton.innerHTML = hero.ended ? 'Repetir película <span aria-hidden="true">↻</span>' : motionPaused ? 'Activar movimiento <span aria-hidden="true">▶</span>' : 'Pausar movimiento <span aria-hidden="true">Ⅱ</span>';
 if (motionPaused || document.hidden) {hero.pause(); tour.pause();} else if (!$('#film-dialog').open) {if (!hero.ended && hero.getBoundingClientRect().bottom > 0) playSafe(hero); if(tourRequested) playSafe(tour);}
}
motionButton.addEventListener('click',()=> {if(hero.ended){hero.currentTime=0;motionPaused=false;}else{motionPaused=!motionPaused;}applyMotion();if(!motionPaused)playSafe(hero);});
hero.addEventListener('ended',()=>{motionButton.innerHTML='Repetir película <span aria-hidden="true">↻</span>';});
hero.addEventListener('timeupdate',()=>{const t=hero.currentTime;$('#hero-scene').textContent=t<4.8||t>hero.duration-4.8?'RECREACIÓN DEL MODELO EN TENERIFE':'GRABACIONES REALES · EN FÁBRICA';});
reduced.addEventListener('change',e=>{motionPaused=e.matches;applyMotion();});
applyMotion();
document.addEventListener('visibilitychange',applyMotion);
if ('IntersectionObserver' in window) {
 const reveals = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');reveals.unobserve(e.target);}}),{threshold:.1});
 document.documentElement.classList.add('motion-ready');
 $$('.reveal').forEach(e=>reveals.observe(e));
 const heroObserver = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting&&!hero.ended&&!motionPaused&&!document.hidden&&!$('#film-dialog').open)playSafe(hero);else hero.pause();}));heroObserver.observe(hero);
 const tourObserver = new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)tour.pause();}),{threshold:.15});tourObserver.observe(tour);
}
let ticking=false;
function updateScroll(){const max=document.documentElement.scrollHeight-innerHeight;$('.reading-progress').style.transform='scaleX('+(max>0?scrollY/max:0)+')';const contact=$('#catalogo').getBoundingClientRect();$('.floating-contact').classList.toggle('show',scrollY>innerHeight*.65 && !(contact.top<innerHeight && contact.bottom>0));ticking=false;}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}},{passive:true});addEventListener('resize',updateScroll);updateScroll();
const details=[['ACABADO EXTERIOR','La calidez de la madera. Una línea contemporánea.','Paneles con acabado efecto madera y marcos oscuros. La combinación que define la identidad de este modelo.'],['ACCESO CENTRAL','Una entrada que abre posibilidades.','La puerta doble acristalada ocupa el centro de la fachada. El vídeo real permite ver el acceso y los espacios interiores.'],['VENTANAS','La luz también forma parte del espacio.','Ventanas a ambos lados de la entrada y doble acristalamiento según la oferta. Confirma los detalles de la configuración en tu presupuesto.']];
$$('[data-detail]').forEach(button=>button.addEventListener('click',()=>{const i=Number(button.dataset.detail);$$('[data-detail]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});$('#detail-label').textContent=details[i][0];$('#detail-title').textContent=details[i][1];$('#detail-copy').textContent=details[i][2];$('#detail-index').textContent='0'+(i+1);}));
function seekTour(time){tourRequested=true;const start=()=>{tour.currentTime=time;playSafe(tour);};if(tour.readyState>=1)start();else{tour.addEventListener('loadedmetadata',start,{once:true});tour.load();}}
$$('[data-chapter]').forEach(button=>button.addEventListener('click',()=>seekTour(Number(button.dataset.chapter))));
$('#tour-toggle').addEventListener('click',()=>{if(tour.paused){tourRequested=true;playSafe(tour);}else tour.pause();});
function tourState(){const paused=tour.paused;$('#tour-toggle').textContent=paused?'▶':'Ⅱ';$('#tour-toggle').setAttribute('aria-label',paused?'Reproducir recorrido':'Pausar recorrido');}
tour.addEventListener('play',tourState);tour.addEventListener('pause',tourState);tour.addEventListener('ended',tourState);
tour.addEventListener('timeupdate',()=>{const t=tour.currentTime;$('#tour-time').textContent='00:'+String(Math.floor(t)).padStart(2,'0');$('.tour-progress span').style.transform='scaleX('+(Number.isFinite(tour.duration)?t/tour.duration:0)+')';let active=t>=11?11:t>=6?6:0;$$('[data-chapter]').forEach(b=>{const selected=Number(b.dataset.chapter)===active;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});});
function updateSummary(){const extras=$$('.extra-choices input:checked').map(i=>i.value);$('#request-use').textContent=selectedUse;$('#request-extras').textContent=extras.length?'Extras a presupuestar: '+extras.join(', '):'Casa base · Extras por definir';$('#request-result').hidden=true;}
const ideas={'Un espacio para mí':['Ese lugar que es solo tuyo.','Un refugio para bajar el ritmo y disfrutar de tu propio espacio.',''],'Recibir invitados':['Más sitio para compartir.','Imagina un espacio para recibir a los tuyos. Equipamiento y uso se revisan contigo.','guests'],'Mi estudio':['Tus ideas necesitan espacio.','Un lugar para concentrarte, crear y separar tu día de trabajo de lo demás.','study']};
$$('[data-use]').forEach(button=>button.addEventListener('click',()=>{selectedUse=button.dataset.use;$$('[data-use]').forEach(b=>{b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',String(b===button));});const idea=ideas[selectedUse];$('#idea-title').textContent=idea[0];$('#idea-text').textContent=idea[1];$('.idea-art').className='idea-art '+idea[2];updateSummary();}));
$$('.extra-choices input').forEach(input=>input.addEventListener('change',updateSummary));
$('#contact-form').addEventListener('input',()=>{$('#request-result').hidden=true;});
$('#contact-form').addEventListener('submit',e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;const name=$('#name').value.trim(),municipio=$('#municipio').value.trim();if(!municipio){$('#municipio').setCustomValidity('Indica el municipio para preparar la solicitud.');$('#municipio').reportValidity();return;}$('#municipio').setCustomValidity('');const extras=$$('.extra-choices input:checked').map(i=>i.value);const message=`Hola, ${name?'soy '+name+' y ':''}quiero el catálogo de la casa modular de 29 m² de Villas Properties.\n\nMunicipio: ${municipio}.\nUso que me interesa: ${selectedUse}.\nExtras a presupuestar: ${extras.length?extras.join(', '):'por definir'}.\n\nHe visto la oferta de 11.900 € + IGIC y quiero información sobre disponibilidad y presupuesto.`;$('#whatsapp-link').href='https://wa.me/34667384965?text='+encodeURIComponent(message);$('#request-result').hidden=false;$('#request-result').scrollIntoView({behavior:motionPaused?'auto':'smooth',block:'nearest'});});
$('#municipio').addEventListener('input',()=>$('#municipio').setCustomValidity(''));
let beforeFilmFocus=null;
function openFilm(source){beforeFilmFocus=document.activeElement;hero.pause();tour.pause();setFilm(source);$('#film-dialog').showModal();document.body.style.overflow='hidden';playSafe(film);}
function setFilm(source){if(!['recorrido','interior'].includes(source))return;film.src='assets/'+source+'.mp4';film.poster='assets/'+(source==='recorrido'?'fachada':'interior')+'.jpg';$$('[data-film-switch]').forEach(b=>{const selected=b.dataset.filmSwitch===source;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});}
$$('[data-film]').forEach(button=>button.addEventListener('click',()=>openFilm(button.dataset.film)));
$$('[data-film-switch]').forEach(button=>button.addEventListener('click',()=>{setFilm(button.dataset.filmSwitch);playSafe(film);}));
$('#film-close').addEventListener('click',()=>$('#film-dialog').close());
$('#film-dialog').addEventListener('close',()=>{film.pause();document.body.style.overflow='';applyMotion();if(beforeFilmFocus)beforeFilmFocus.focus({preventScroll:true});});
$('#privacy-open').addEventListener('click',()=>{$('#privacy-dialog').showModal();document.body.style.overflow='hidden';});$('#privacy-close').addEventListener('click',()=>$('#privacy-dialog').close());$('#privacy-dialog').addEventListener('close',()=>{document.body.style.overflow='';});
$$('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{const r=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close();}));
$('#year').textContent=String(new Date().getFullYear());
})();
