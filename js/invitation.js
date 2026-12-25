/* Classic deferred scripts keep this invitation usable directly from a local file. */
(()=>{
  const telugu=window.INVITATION_TRANSLATIONS;
  let language='en';
  const tr=text=>language==='te'?(telugu[text]||text):text;
  const languageButton=document.querySelector('#language-toggle');
  const translationNodes=[],translationAttributes=[];
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const node=walker.currentNode;
    if(node.parentElement.closest('script,style,noscript,svg,[data-no-translate],#language-toggle,#scroll-label,#motion-toggle,#open-invitation,.toast'))continue;
    const key=node.textContent.trim();
    if(telugu[key])translationNodes.push({node,original:node.textContent,key});
  }
  document.querySelectorAll('[aria-label],[alt]').forEach(el=>{for(const name of ['aria-label','alt']){const value=el.getAttribute(name);if(value&&telugu[value])translationAttributes.push({el,name,value});}});
  function setLanguage(next){
    language=next;document.documentElement.lang=next;
    holdControlsUntil=performance.now()+500; // The text reflow can move the page.
    translationNodes.forEach(({node,original,key})=>node.textContent=next==='te'?original.replace(key,telugu[key]):original);
    translationAttributes.forEach(({el,name,value})=>el.setAttribute(name,tr(value)));
    const parts=next==='te'?[['సా','యి రవిరాజ్'],['శ్రి','య']]:[['S','ai RaviRaj'],['S','riya']];
    document.querySelectorAll('.hero-names .name-initial').forEach((el,i)=>el.textContent=parts[i][0]);
    document.querySelectorAll('.hero-names .name-rest').forEach((el,i)=>el.textContent=parts[i][1]);
    languageButton.textContent=next==='en'?'తెలుగు':'English';languageButton.lang=next==='en'?'te':'en';
    languageButton.setAttribute('aria-label',next==='en'?'View invitation in Telugu':'View invitation in English');
    document.title=next==='en'?'Sai RaviRaj & Sriya · You’re invited':'సాయి రవిరాజ్ & శ్రియ · శుభ వివాహ ఆహ్వానం';
    sync();update();updateCelebration();updateBlessingText();
    if (enabled) paint(current);
  }
  languageButton.addEventListener('click',()=>setLanguage(language==='en'?'te':'en'));

  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const chapter = document.querySelector('.door-chapter');
  const sticky = chapter.querySelector('.door-sticky');
  const aperture = chapter.querySelector('.door-aperture');
  const anchor = chapter.querySelector('.door-monogram');
  const label = document.querySelector('#scroll-label');
  const toggle = document.querySelector('#motion-toggle');
  const openButton = document.querySelector('#open-invitation');
  const morphStage = document.querySelector('#morph-symbol');
  const morphAmp = document.querySelector('#morph-amp');
  const initials = [...chapter.querySelectorAll('.name-initial')];
  const portrait = document.querySelector('.portrait-section');
  const welcome = document.querySelector('.welcome');
  const muggu = welcome.querySelector('.muggu');
  const closing = document.querySelector('.closing');
  const events = [...document.querySelectorAll('.event')];
  const talambraluGrains = [...document.querySelectorAll('.talambralu-shower i')];
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x * x * (3 - 2 * x);
  const phase = (seconds, start, duration) => ease(clamp((seconds - start) / duration));

  // One timebase for autoplay, replay and manual scrolling, in seconds.
  const doorDuration = 2.25;
  const infinityDuration = 3;
  const hold = .275;
  const namesDuration = 2;
  const namesStart = doorDuration + infinityDuration + hold;
  const totalDuration = namesStart + namesDuration;
  let enabled = true;
  let frame = 0, playFrame = 0, introTimer = 0;
  let manual = null, current = 0, introCancelled = false;
  let savedScrollBehavior = null;

  function morphLetters(opening, turn, form, travel, glyph) {
    const visible = phase(opening, .48, .5) * (1 - glyph);
    morphStage.style.opacity = visible;
    if (!visible) return;
    const bounds = anchor.getBoundingClientRect();
    const view = sticky.getBoundingClientRect();
    const center = {
      x: bounds.left + bounds.width / 2 - view.left,
      y: bounds.top + bounds.height / 2 - view.top,
      scale: bounds.width / 160
    };
    const targets = initials.map(el => {
      const box = el.getBoundingClientRect();
      const size = parseFloat(getComputedStyle(el).fontSize);
      return {
        x: box.left + box.width / 2 - view.left,
        y: box.top + box.height / 2 - view.top,
        size
      };
    });
    morphAmp.style.left = center.x + 'px';
    morphAmp.style.top = center.y + 'px';
    morphAmp.style.opacity = 1 - turn;
    window.paintEntranceRibbons(center, targets, turn, form, travel);
  }

  function sync() {
    root.classList.toggle('motion-ready', enabled);
    toggle.textContent = tr(enabled ? 'Reduce motion' : 'Enable animation');
    toggle.setAttribute('aria-pressed', String(enabled));
    if (!enabled) openButton.textContent = tr('Play door animation');
  }

  function paint(progress) {
    current = progress;
    chapter.classList.toggle('is-open', progress >= 1);
    const seconds = progress * totalDuration;
    const opening = phase(seconds, 0, doorDuration);
    const turn = phase(seconds, doorDuration, infinityDuration * .46);
    const join = phase(seconds, doorDuration + infinityDuration * .46, infinityDuration * .54);
    const names = (seconds - namesStart) / namesDuration;
    chapter.classList.toggle('is-revealing', names > 0);
    const split = phase(names, 0, .37);
    const travel = phase(names, .37, .57);
    const glyph = phase(names, .94, .06);

    // Project both leaves in the same plane to avoid backface flicker on phones.
    aperture.style.setProperty('--leaf-width', Math.cos(opening * Math.PI / 2));
    aperture.style.setProperty('--shade', opening * .45);
    aperture.style.setProperty('--reveal', phase(opening, .22, .68));
    chapter.style.setProperty('--emerge', phase(names, -.03, .64));
    chapter.style.setProperty('--photo', phase(names, .10, .56));
    chapter.style.setProperty('--names-text', phase(names, .76, .24));
    chapter.style.setProperty('--name-rest-reveal', phase(names, .81, .19));
    chapter.style.setProperty('--first-letter-reveal', glyph);
    morphLetters(opening, turn, join * (1 - split), travel, glyph);

    const cue = tr('Scroll to the celebrations');
    if (label.textContent !== cue) label.textContent = cue;
    const action = tr(progress >= 1 ? 'Replay door opening' : 'Skip intro');
    if (openButton.textContent !== action) openButton.textContent = action;
  }

  // Hide the options while reading down the page; bring them back on scrolling up.
  let lastScroll = 0, holdControlsUntil = 0;
  function updateControls() {
    const y = Math.max(0, scrollY), moved = y - lastScroll;
    if (y <= releasePoint() + 8 || performance.now() < holdControlsUntil) root.classList.remove('controls-away');
    else if (Math.abs(moved) < 6) return;
    else root.classList.toggle('controls-away', moved > 0);
    lastScroll = y;
  }

  function update(){
    frame=0;const h=innerHeight;
    updateControls();
    if (portrait.getBoundingClientRect().top < h * .87) portrait.classList.add('is-revealed');
    const dusk=document.querySelector('.dusk-transition'),duskBox=dusk.getBoundingClientRect();
    const nightProgress=clamp((h*.9-duskBox.top)/(duskBox.height+h*.25));
    dusk.style.setProperty('--dusk',enabled?nightProgress:1);
    const fall=clamp((h*.72-duskBox.top)/(duskBox.height+h*.2));
    if (enabled && duskBox.top < h && duskBox.bottom > 0) talambraluGrains.forEach(grain=>{
      const start=parseFloat(grain.style.getPropertyValue('--start'));
      const drift=parseFloat(grain.style.getPropertyValue('--drift'));
      const turn=parseFloat(grain.style.getPropertyValue('--turn'));
      const travel=clamp((fall-start)*2.6);
      grain.style.opacity=String(3*travel*(1-travel));
      grain.style.transform=`translate3d(${drift*travel}px,${(duskBox.height+24)*travel}px,0) rotate(${turn+125*travel}deg)`;
    });
    // Wait until the family names have cleared the fixed mobile shortcuts.
    const welcomeBox = welcome.getBoundingClientRect();
    root.classList.toggle('past-intro', welcomeBox.bottom <= h - 24);
    document.querySelectorAll('.mobile-shortcuts a').forEach(link=>{const box=document.getElementById(link.dataset.section).getBoundingClientRect();if(box.top<h*.55&&box.bottom>h*.3)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
    const closingTop = closing.getBoundingClientRect().top;
    if (closingTop < h * .85) closing.classList.add('is-revealed');
    if (!enabled) return;
    const progress = manual ?? clamp(-chapter.getBoundingClientRect().top / Math.max(1, releasePoint()));
    if (progress < 1 || current !== 1) paint(progress);
    muggu.style.setProperty('--draw', clamp((h * .94 - welcomeBox.top) / (h * .48)));
    welcome.style.setProperty('--section-progress', clamp((h * .95 - welcomeBox.top) / (h * .42)));
    closing.style.setProperty('--section-progress', clamp((h * .95 - closingTop) / (h * .42)));
    events.forEach(event=>{const box=event.querySelector('.event-stage').getBoundingClientRect();if(box.top<h*.82&&box.bottom>0)event.classList.add('is-revealed');});
  }
  events.forEach(event=>event.addEventListener('focusin',()=>event.classList.add('is-revealed')));
  function queue(){if(!frame)frame=requestAnimationFrame(update);}
  function stopPlay() {
    clearTimeout(introTimer);
    cancelAnimationFrame(playFrame);
    playFrame = 0;
    if (savedScrollBehavior !== null) {
      root.style.scrollBehavior = savedScrollBehavior;
      savedScrollBehavior = null;
    }
  }
  function setMotion(value) {
    stopPlay();
    enabled = value;
    manual = null;
    current = 0;
    sync();
    queue();
  }
  toggle.addEventListener('click',()=>setMotion(!enabled));
  function releasePoint() {
    return chapter.offsetHeight - sticky.offsetHeight;
  }

  function playOpening() {
    stopPlay();
    if (!enabled) setMotion(true);
    const from = current >= 1 ? 0 : current;
    let start;
    savedScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    function tick(time) {
      if (start === undefined) start = time;
      manual = clamp(from + (time - start) / (totalDuration * 1000));
      window.scrollTo(0, releasePoint() * manual);
      queue();
      if (manual < 1) playFrame = requestAnimationFrame(tick);
      else {
        manual = null;
        stopPlay();
      }
    }
    playFrame = requestAnimationFrame(tick);
  }
  // Wheel, touch, keyboard, and navigation take over immediately from autoplay.
  function takeOver(){introCancelled=true;stopPlay();manual=null;queue();}
  addEventListener('wheel',takeOver,{passive:true});
  addEventListener('touchmove',takeOver,{passive:true});
  addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key))takeOver();});
  document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',takeOver));
  openButton.addEventListener('click', () => {
    if (!enabled || current >= 1) {
      playOpening();
      return;
    }
    takeOver();
    window.scrollTo({top: releasePoint(), behavior: 'instant'});
    paint(1);
  });
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('pageshow',queue);
  // Show the closed doorway first, even if the page loads in a background tab.
  const art = new Image();
  art.src = 'images/doorway.jpg';
  const artReady = art.decode ? art.decode().catch(() => {}) : Promise.resolve();
  function startIntro() {
    if (document.hidden || introCancelled || !enabled || current >= 1) return;
    clearTimeout(introTimer);
    introTimer = setTimeout(playOpening, 650);
  }
  sync();
  paint(0);
  addEventListener('pageshow', event => {
    if (event.persisted) {
      stopPlay();
      manual = null;
      introCancelled = false;
      paint(0);
    }
    artReady.then(startIntro);
  });
  document.addEventListener('visibilitychange', () => {
    if (introCancelled || current >= 1 || !enabled) return;
    if (document.hidden) {
      stopPlay();
      manual = null;
    } else {
      artReady.then(startIntro);
    }
  });

  // Compare instants in Hyderabad time regardless of the guest's time zone.
  const countdownSection = document.querySelector('.countdown-section');
  const celebrationDay = Date.parse(countdownSection.querySelector('time').dateTime);
  const dayGuide = document.getElementById('day-guide');
  const guideTitle = document.getElementById('day-guide-title');
  const guideCopy = document.getElementById('day-guide-copy');
  const countdownUnits = ['days', 'hours', 'minutes', 'seconds'].map(unit =>
    document.getElementById('countdown-' + unit)
  );
  const phases = [
    [celebrationDay, 'Today, we celebrate', 'Reception begins at 7 PM. The wedding follows after midnight at 1:17 AM.'],
    [Date.parse('2027-02-10T19:00:00+05:30'), 'The reception has begun', 'Join us until 10 PM at Summer Green Resort.'],
    [Date.parse('2027-02-10T22:00:00+05:30'), 'Next, the wedding', 'Muhurtham is at 1:17 AM on 11 February, at the same venue.'],
    [Date.parse('2027-02-11T01:17:00+05:30'), 'Our son’s wedding day', 'The muhurtham is here. Thank you for blessing Sai RaviRaj and Sriya.'],
    [Date.parse('2027-02-12T00:00:00+05:30'), 'With heartfelt thanks', 'Thank you for sending Sai RaviRaj and Sriya into married life with so much love.']
  ];
  let celebrationTimer;
  let renderedMessage;

  function updateCelebration() {
    clearTimeout(celebrationTimer);
    const now = Date.now();
    const remaining = celebrationDay - now;
    const waiting = remaining > 0;
    countdownSection.hidden = !waiting;
    dayGuide.hidden = waiting;

    if (waiting) {
      const total = Math.ceil(remaining / 1000);
      const units = [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60];
      countdownUnits.forEach((element, index) => {
        element.textContent = String(units[index]).padStart(2, '0');
      });
      // Align ticks to the countdown so an open tab also changes at midnight.
      celebrationTimer = setTimeout(updateCelebration, remaining % 1000 || 1000);
      return;
    }

    const upcoming = phases.findIndex(([start]) => start > now);
    const [, title, copy] = phases[upcoming === -1 ? phases.length - 1 : upcoming - 1];
    const messageKey = language + title;
    if (renderedMessage !== messageKey) {
      guideTitle.textContent = tr(title);
      guideCopy.textContent = tr(copy);
      renderedMessage = messageKey;
    }
    if (upcoming !== -1) celebrationTimer = setTimeout(updateCelebration, phases[upcoming][0] - now);
  }

  if ('IntersectionObserver' in window) {
    dayGuide.classList.add('lights-on-entry');
    const lampObserver = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.35) return;
      dayGuide.classList.add('is-lit');
      lampObserver.disconnect();
    }, {threshold: 0.35});
    lampObserver.observe(dayGuide);
  }
  updateCelebration();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateCelebration();
  });
  addEventListener('pageshow', updateCelebration);

  /* Calendar data uses explicit IST offsets. No server or external library is needed. */
  const calendarEvents=[
    ['wedding','Wedding','2027-02-11T01:17:00+05:30',null,'Summer Green Resort, Thumkunta, Shamirpet, Secunderabad, Telangana 500078','Muhurtham: 1:17 AM IST on 11 February, after midnight following the reception on 10 February.'],
    ['reception','Reception','2027-02-10T19:00:00+05:30','2027-02-10T22:00:00+05:30','Summer Green Resort, Thumkunta, Shamirpet, Secunderabad, Telangana 500078','Reception: 7:00–10:00 PM IST on 10 February. Wedding follows after midnight, at 1:17 AM on 11 February.']
  ];
  const utc=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const escape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
  const fold=line=>{let lines=[],part='',bytes=0;for(const c of line){const size=new TextEncoder().encode(c).length;if(bytes+size>74){lines.push(part);part=' ';bytes=1;}part+=c;bytes+=size;}lines.push(part);return lines.join('\r\n');};
  let toastTimer;
  function save(selected){
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sai RaviRaj and Sriya//Wedding//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
    selected.forEach(([id,name,start,end,venue,note])=>lines.push('BEGIN:VEVENT',`UID:${id}-202702@sriya-sai-raviraj.example`,`DTSTAMP:${utc(new Date())}`,`DTSTART:${utc(start)}`,...(end?[`DTEND:${utc(end)}`]:[]),`SUMMARY:${escape('Sai RaviRaj & Sriya — '+name)}`,`LOCATION:${escape(venue)}`,`DESCRIPTION:${escape(note)}`,'END:VEVENT'));
    lines.push('END:VCALENDAR');
    const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download=selected.length===1?selected[0][0]+'.ics':'Sriya-Sai RaviRaj-celebrations.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    const toast=document.querySelector('.toast');toast.textContent=selected.length===1?tr(selected[0][1])+' '+tr('calendar file is ready.'):tr('Both celebrations are in your calendar file.');toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3500);
  }
  document.querySelectorAll('[data-event]').forEach(button=>button.addEventListener('click',()=>save([calendarEvents[Number(button.dataset.event)]])));
  document.querySelector('#save-dates').addEventListener('click',()=>save([...calendarEvents].sort((a,b)=>new Date(a[2])-new Date(b[2]))));

  let blessingShown=false,petalTimer;
  function updateBlessingText(){document.querySelector('#blessing-response').textContent=blessingShown?tr('May this new beginning be filled with love and happiness.'):'';}
  document.querySelector('#bless-button').addEventListener('click',()=>{
    blessingShown=true;updateBlessingText();
    const petals=document.querySelector('.blessing-petals');petals.replaceChildren();clearTimeout(petalTimer);
    if(!enabled||motion.matches)return;
    for(let i=0;i<22;i++){const petal=document.createElement('i');petal.style.cssText=`--x:${5+(i*37)%90}%;--delay:${(i%6)*.09}s;--drift:${(i%2?1:-1)*(12+i)}px;--petal:${['#c19245','#d3a0a1','#f0ce8a'][i%3]}`;petals.append(petal);}
    petalTimer=setTimeout(()=>petals.replaceChildren(),3300);
  });
  const traditionalDialog=document.querySelector('#traditional-dialog');
  let bodyOverflow='';
  const cardTelugu=document.querySelector('.subhalekha[lang="te"]');
  const cardEnglish=document.querySelector('.english-card');
  const cardTeluguButton=document.querySelector('#card-language-te');
  const cardEnglishButton=document.querySelector('#card-language-en');
  function setCardLanguage(next){
    cardTelugu.hidden=next!=='te';cardEnglish.hidden=next!=='en';
    cardTeluguButton.setAttribute('aria-pressed',String(next==='te'));
    cardEnglishButton.setAttribute('aria-pressed',String(next==='en'));
    traditionalDialog.scrollTop=0;
  }
  cardTeluguButton.addEventListener('click',()=>setCardLanguage('te'));
  cardEnglishButton.addEventListener('click',()=>setCardLanguage('en'));
  document.querySelector('#traditional-open').addEventListener('click',()=>{
    if (enabled && current < 1 && scrollY <= releasePoint()) {
      takeOver();
      window.scrollTo({top: releasePoint(), behavior: 'instant'});
      paint(1);
    }
    bodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    setCardLanguage('te');traditionalDialog.showModal();traditionalDialog.scrollTop=0;
  });
  document.querySelector('#traditional-close').addEventListener('click',()=>traditionalDialog.close());
  function isCardBackdrop(event) {
    if (event.target !== traditionalDialog) return false;
    const bounds = traditionalDialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX >= bounds.right ||
      event.clientY < bounds.top || event.clientY >= bounds.bottom;
  }
  let startedOnBackdrop = false;
  traditionalDialog.addEventListener('pointerdown', event => {
    startedOnBackdrop = isCardBackdrop(event);
  });
  traditionalDialog.addEventListener('click', event => {
    if (startedOnBackdrop && isCardBackdrop(event)) traditionalDialog.close();
    startedOnBackdrop = false;
  });
  traditionalDialog.addEventListener('close',()=>{document.body.style.overflow=bodyOverflow;document.body.classList.remove('printing-card');document.querySelector('#traditional-open').focus({preventScroll:true});});
  document.querySelector('#traditional-print').addEventListener('click',()=>{document.body.classList.add('printing-card');window.print();});
  addEventListener('beforeprint',()=>{if(traditionalDialog.open)document.body.classList.add('printing-card');});
  addEventListener('afterprint',()=>document.body.classList.remove('printing-card'));
  // HTTPS link only; credentials and files never pass through this static page.
  function photoUploadURL(raw){try{const url=new URL(raw);return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';}catch{return '';}}
  const photoConfig=window.INVITATION_CONFIG||{};
  const photoLinks=[['guest-photo-upload',photoConfig.photoUploadUrl],['guest-photo-album',photoConfig.photoAlbumUrl]];
  let hasPhotoLink=false;
  photoLinks.forEach(([id,raw])=>{const url=photoUploadURL((raw||'').trim());if(!url)return;const link=document.getElementById(id);link.href=url;link.hidden=false;hasPhotoLink=true;});
  document.querySelector('#guest-photo-pending').hidden=hasPhotoLink;
  document.querySelector('#guest-photo-ready').hidden=!hasPhotoLink;

})();
