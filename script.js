(function () {
  var BUBBLE_ID = 'ultra-fast-widget-bubble-54722168';
  var KEY = 'aidDemoWidgetAutoOpened';
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}
  var userTouched = false;
  document.addEventListener('click', function (e) {
    if (e.isTrusted && e.target && e.target.closest && e.target.closest('#' + BUBBLE_ID)) { userTouched = true; }
  }, true);
  var tries = 0;
  var t = setInterval(function () {
    tries += 1;
    var b = document.getElementById(BUBBLE_ID);
    if (b && tries >= 7) {
      clearInterval(t);
      if (!userTouched) { b.click(); }
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    }
    if (tries > 30) { clearInterval(t); }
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