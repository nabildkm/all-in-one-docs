(function(){
  var root=document.documentElement,b=document.getElementById('theme');
  try{var t=localStorage.getItem('theme');if(t)root.setAttribute('data-theme',t)}catch(e){}

  function cur(){
    return root.getAttribute('data-theme') ||
      (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  }

  function show() {
    b.innerHTML = cur() === 'dark' ?
`<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="4"/>
  <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
</svg>` :
`<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
  <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>
</svg>`;
    b.setAttribute('aria-label', cur() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  b.onclick=function(){
    var n=cur()==='dark'?'light':'dark';
    root.setAttribute('data-theme',n);
    try{localStorage.setItem('theme',n)}catch(e){}
    show();
  };

  try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',function(){
    if(!root.getAttribute('data-theme'))show();
  })}catch(e){}

  show();

  var links=[].slice.call(document.querySelectorAll('nav.side a')),secs=[].slice.call(document.querySelectorAll('main section'));
  var toc=document.getElementById('toc');
  secs.forEach(function(s){var h=s.querySelector('h2,h1');if(!h)return;var a=document.createElement('a');a.href='#'+s.id;a.textContent=h.textContent;toc.appendChild(a)});
  var tocLinks=[].slice.call(toc.querySelectorAll('a')),nav=document.querySelector('nav.side');
  function mark(current){
    links.forEach(function(a){
      var on=a.getAttribute('href')==='#'+current;
      a.classList.toggle('on',on);
      if(on){var r=a.getBoundingClientRect(),n=nav.getBoundingClientRect();
        if(r.top<n.top+60||r.bottom>n.bottom-30)nav.scrollTop+=r.top-n.top-120;}
    });
    tocLinks.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+current)});
  }
  function spy(){
    var current=secs[0].id;
    secs.forEach(function(s){if(s.getBoundingClientRect().top<=160)current=s.id});
    mark(current);
  }
  links.concat(tocLinks).forEach(function(a){a.addEventListener('click',function(){mark(a.getAttribute('href').slice(1))})});
  addEventListener('scroll',spy,{passive:true});addEventListener('hashchange',spy);spy();
  document.getElementById('q').oninput=function(){
    var v=this.value.toLowerCase();
    links.forEach(function(a){a.style.display=a.textContent.toLowerCase().indexOf(v)>-1?'':'none'});
  };
})();
