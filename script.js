/* AID teaser bubble + auto-open schedule (v3, 2026-07-22):
   teaser at 10s next to the closed launcher, auto-open never before 20s.
   Pages with the data-aid-widget-boost snippet keep that snippet's own 20s
   opener; this block only auto-opens on pages without it. Clicking the
   teaser or the launcher opens the chat immediately. */
(function () {
  var WID = '54722168';
  var BUBBLE_ID = 'ultra-fast-widget-bubble-' + WID;
  var OPEN_KEY = 'aidWidgetAutoOpened';
  var LEGACY_KEY = 'aidDemoWidgetAutoOpened';
  var TEASER_KEY = 'aidTeaserShown';
  var TEASER_AT = 10; /* seconds, the old auto-open moment */
  var OPEN_AT = 20;   /* seconds, minimum auto-open delay */
  var hasBoost = !!document.querySelector('script[data-aid-widget-boost]');
  function bubble() { return document.getElementById(BUBBLE_ID); }
  function isOpen() {
    var c = document.getElementById('ultra-fast-widget-container-' + WID);
    return !!(c && getComputedStyle(c).display !== 'none');
  }
  function alreadyOpened() {
    try { return !!(sessionStorage.getItem(OPEN_KEY) || sessionStorage.getItem(LEGACY_KEY)); } catch (e) { return false; }
  }
  var teaser = null;
  var userTouched = false;
  document.addEventListener('click', function (e) {
    if (e.isTrusted && e.target && e.target.closest && e.target.closest('#' + BUBBLE_ID)) {
      userTouched = true;
      hideTeaser();
    }
  }, true);
  function hideTeaser() {
    if (!teaser) return;
    var t = teaser;
    teaser = null;
    t.style.opacity = '0';
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 450);
  }
  function openChat() {
    hideTeaser();
    var b = bubble();
    if (b && !isOpen()) b.click();
  }
  function showTeaser() {
    if (teaser || userTouched || isOpen() || alreadyOpened()) return;
    try {
      if (sessionStorage.getItem(TEASER_KEY)) return;
      sessionStorage.setItem(TEASER_KEY, '1');
    } catch (e) {}
    var d = document.createElement('div');
    d.setAttribute('data-aid-teaser', '');
    d.setAttribute('role', 'button');
    d.setAttribute('tabindex', '0');
    d.style.cssText = 'position:fixed;right:20px;bottom:98px;z-index:999998;max-width:250px;background:#141419;color:#F4F4F5;padding:13px 32px 13px 16px;border-radius:16px;border:1px solid rgba(201,168,76,.45);box-shadow:0 12px 28px rgba(0,0,0,.5);font:500 14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;cursor:pointer;opacity:0;transform:translateY(10px);transition:opacity .5s ease,transform .5s ease;';
    var txt = document.createElement('p');
    txt.style.cssText = 'margin:0;';
    txt.textContent = "Give your customers AN OFFER they can't refuse! 🎙️";
    var x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', 'Dismiss');
    x.textContent = '×';
    x.style.cssText = 'position:absolute;top:2px;right:6px;background:transparent;border:none;color:rgba(244,244,245,.55);font-size:18px;line-height:1;cursor:pointer;padding:2px 4px;';
    x.addEventListener('click', function (e) { e.stopPropagation(); hideTeaser(); });
    var arrow = document.createElement('span');
    arrow.style.cssText = 'position:absolute;bottom:-7px;right:26px;width:12px;height:12px;background:#141419;border-right:1px solid rgba(201,168,76,.45);border-bottom:1px solid rgba(201,168,76,.45);transform:rotate(45deg);';
    d.appendChild(txt);
    d.appendChild(x);
    d.appendChild(arrow);
    d.addEventListener('click', function (e) { if (e.target === x) return; e.stopPropagation(); openChat(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openChat(); } });
    document.body.appendChild(d);
    teaser = d;
    requestAnimationFrame(function () { d.style.opacity = '1'; d.style.transform = 'translateY(0)'; });
  }
  var ticks = 0;
  var timer = setInterval(function () {
    ticks += 1;
    if (isOpen()) {
      hideTeaser();
      if (hasBoost || ticks >= OPEN_AT) clearInterval(timer);
      return;
    }
    var b = bubble();
    if (b && ticks >= TEASER_AT) showTeaser();
    if (!hasBoost && b && ticks >= OPEN_AT) {
      clearInterval(timer);
      hideTeaser();
      var guard = alreadyOpened();
      try { sessionStorage.setItem(LEGACY_KEY, '1'); } catch (e) {}
      if (!guard && !userTouched && !isOpen()) b.click();
    }
    if (ticks > 60) clearInterval(timer);
  }, 1000);
})();

(function(){
  var PRM = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ===================== SMS SEQUENCER =====================
     Runs for both mobile (#thread-mobile) and desktop (#thread-desktop).
     Each instance is independent; they can be in different states.
  */
  function makeThread(ids){
    // ids: {thread, b1,b2,b3,b4, typing1,typing2, replayBtn}
    var timers = [];
    var gen = 0; // generation token to cancel superseded runs

    function showStatic(){
      [ids.b1,ids.b2,ids.b3,ids.b4].forEach(function(id){
        var el = document.getElementById(id);
        if(el){el.classList.add('visible')}
      });
      var t1 = document.getElementById(ids.typing1);
      var t2 = document.getElementById(ids.typing2);
      if(t1) t1.classList.remove('active');
      if(t2) t2.classList.remove('active');
    }

    function resetThread(){
      gen++;
      timers.forEach(clearTimeout);
      timers=[];
      [ids.b1,ids.b2,ids.b3,ids.b4].forEach(function(id){
        var el=document.getElementById(id);
        if(el){el.classList.remove('visible')}
      });
      var t1=document.getElementById(ids.typing1);
      var t2=document.getElementById(ids.typing2);
      if(t1) t1.classList.remove('active');
      if(t2) t2.classList.remove('active');
    }

    function playThread(){
      if(PRM.matches){showStatic();return;}
      var myGen = gen;
      function alive(){return myGen===gen;}

      var seq = [
        {delay:400,  action:function(){ if(!alive())return; var el=document.getElementById(ids.b1); if(el) el.classList.add('visible'); }},
        {delay:1200, action:function(){ if(!alive())return; var el=document.getElementById(ids.typing1); if(el) el.classList.add('active'); }},
        {delay:2800, action:function(){ if(!alive())return; var el=document.getElementById(ids.typing1); if(el) el.classList.remove('active'); var b=document.getElementById(ids.b2); if(b) b.classList.add('visible'); }},
        {delay:4000, action:function(){ if(!alive())return; var el=document.getElementById(ids.b3); if(el) el.classList.add('visible'); }},
        {delay:5200, action:function(){ if(!alive())return; var el=document.getElementById(ids.typing2); if(el) el.classList.add('active'); }},
        {delay:7000, action:function(){ if(!alive())return; var el=document.getElementById(ids.typing2); if(el) el.classList.remove('active'); var b=document.getElementById(ids.b4); if(b) b.classList.add('visible'); }}
      ];
      seq.forEach(function(step){
        timers.push(setTimeout(step.action, step.delay));
      });
    }

    // IntersectionObserver: re-arm on every entry
    var panel = document.getElementById(ids.thread);
    if(panel){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){
            resetThread();
            playThread();
          } else {
            resetThread();
          }
        });
      },{threshold:0.25});
      io.observe(panel);
    }

    // replay button
    var btn = document.getElementById(ids.replayBtn);
    if(btn){
      btn.addEventListener('click',function(){
        resetThread();
        playThread();
      });
    }

    // prefers-reduced-motion live toggle
    PRM.addEventListener('change',function(){
      if(PRM.matches) showStatic();
    });
  }

  makeThread({
    thread:'thread-mobile',
    b1:'m-b1',b2:'m-b2',b3:'m-b3',b4:'m-b4',
    typing1:'m-typing1',typing2:'m-typing2',
    replayBtn:'replay-btn-mobile'
  });
  makeThread({
    thread:'thread-desktop',
    b1:'d-b1',b2:'d-b2',b3:'d-b3',b4:'d-b4',
    typing1:'d-typing1',typing2:'d-typing2',
    replayBtn:'replay-btn-desktop'
  });

  /* ===================== STAT COUNTER ===================== */
  var TARGET = 1200;
  var countRun = 0;

  function runCount(){
    var myRun = ++countRun;
    var el = document.getElementById('stat-count');
    if(!el) return;
    if(PRM.matches){el.textContent=TARGET.toLocaleString();return;}
    var start = null;
    var DURATION = 1800;
    function easeOut(t){return 1 - Math.pow(1-t, 3);}
    function step(ts){
      if(myRun !== countRun) return; // superseded
      if(!start) start=ts;
      var p = Math.min((ts-start)/DURATION, 1);
      el.textContent = Math.round(easeOut(p)*TARGET).toLocaleString();
      if(p<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var mathEl = document.getElementById('math');
  if(mathEl){
    var mathIO = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          var el = document.getElementById('stat-count');
          if(el) el.textContent='0';
          runCount();
        }
      });
    },{threshold:0.3});
    mathIO.observe(mathEl);
  }

  var statReplay = document.getElementById('stat-replay-btn');
  if(statReplay){
    statReplay.addEventListener('click',function(){
      var el = document.getElementById('stat-count');
      if(el) el.textContent='0';
      runCount();
    });
  }

  PRM.addEventListener('change',function(){
    if(PRM.matches){
      var el=document.getElementById('stat-count');
      if(el) el.textContent=TARGET.toLocaleString();
    }
  });

  /* ===================== SCROLL REVEAL ===================== */
  var reveals = document.querySelectorAll('.reveal');
  if(PRM.matches){
    reveals.forEach(function(el){el.classList.add('in-view')});
  } else {
    var revealIO = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting) entry.target.classList.add('in-view');
      });
    },{threshold:0.12});
    reveals.forEach(function(el){revealIO.observe(el)});
  }

  /* ===================== STICKY CTA BAR ===================== */
  var stickyCTA = document.getElementById('sticky-cta-bar');
  var ctaPanel = document.getElementById('cta-panel');
  if(stickyCTA && ctaPanel){
    var stickyIO = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          stickyCTA.classList.add('hidden');
        } else {
          stickyCTA.classList.remove('hidden');
        }
      });
    },{threshold:0.1});
    stickyIO.observe(ctaPanel);
  }

})();
// ── 7/16 sequencer contract override (patched 2026-07-21) ──
// play at ~15% visible; re-arm ONLY after full viewport exit; replay hard-resets.
;(function(){
  // Locate the SMS thread element (try common IDs in priority order)
  var threadIds = ['thread','thread-mobile','thread-desktop','sms-thread','sms-thread-desktop','demo-thread'];
  var threadEl = null;
  for (var _i = 0; _i < threadIds.length; _i++){
    threadEl = document.getElementById(threadIds[_i]);
    if (threadEl) break;
  }
  if (!threadEl) return; // no thread found — bail

  // Locate replay buttons (use the FIRST one if multiple)
  var replayBtns = Array.prototype.slice.call(document.querySelectorAll('[id*="replay"],[data-replay]'));

  function hardReset(){
    // Simulate a replay button click to let the existing implementation reset+play.
    // If no replay button exists, try firing a custom event the sequencer may listen for.
    if (replayBtns.length > 0){ replayBtns[0].click(); }
  }

  var _armed = true;
  function _autoplay(){
    if (!_armed) return;
    _armed = false;
    hardReset();
  }

  // playIO: fires when >= 15% of the thread is visible
  var playIO = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting && e.intersectionRatio >= 0.15){ _autoplay(); }
    });
  }, { threshold: 0.18 });
  playIO.observe(threadEl);

  // rearmIO: fires when thread fully exits the viewport (threshold:0 + !isIntersecting)
  var rearmIO = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting){ _armed = true; }
    });
  }, { threshold: 0 });
  rearmIO.observe(threadEl);

  // Check already-visible case at init time
  var _rect = threadEl.getBoundingClientRect();
  var _vh = window.innerHeight || document.documentElement.clientHeight;
  var _vis = Math.min(_rect.bottom, _vh) - Math.max(_rect.top, 0);
  if (_rect.height > 0 && _vis / _rect.height >= 0.15){ _autoplay(); }
})();
