// Use the same shore for the theme reveal and the surf, keeping the foam on
// the boundary throughout the diagonal crossing, including on portrait screens.
function shoreline(width, height) {
  const water = document.createElement('div');
  water.className = 'shore-foam';
  water.setAttribute('aria-hidden', 'true');
  const scale = Math.min(width / 700, 1.45);
  const edge = y => {
    const t = y / height;
    const swell = 33*Math.sin(t*11.5+.2) + 16*Math.sin(t*25.8+1.3) + 5*Math.sin(t*52);
    return width*(.16+.67*t) + scale*swell;
  };
  const rows = Array.from({length: 161}, (_, i) => {
    const y = height*i/160;
    return [edge(y),y];
  });
  function ribbon(from, to) {
    const border = (points,offset) => points.map(([x,y]) =>
      (x+offset(y)*scale).toFixed(1)+','+y.toFixed(1)).join(' ');
    return border(rows,from)+' '+border([...rows].reverse(),to);
  }
  const lip = y => 2.8*Math.sin(y*.078)+1.2*Math.sin(y*.167);
  const lace = y => 7+3*Math.sin(y*.12)+2*Math.cos(y*.057);
  const back = y => 28+8*Math.sin(y*.047)+5*Math.cos(y*.093);
  // Irregular pockets of air along the wet side of the crest.
  let seed = 857;
  const random = () => (seed = (seed*16807)%2147483647)/2147483647;
  const bubbles = Array.from({length:Math.ceil(height*.91)},()=>{
    const y=random()*height, depth=random()**1.7;
    const x=edge(y)+(5+depth*27)*scale, radius=(.38+random()**2*2.5)*scale;
    return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+radius.toFixed(2)+'" opacity="'+(.25+.55*random()).toFixed(2)+'"/>';
  }).join('');
  water.innerHTML='<svg width="100%" height="100%" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none" aria-hidden="true">'+
    '<polygon points="'+ribbon(lip,back)+'" fill="#599da2" opacity=".53"/>'+
    '<polygon points="'+ribbon(lip,lace)+'" fill="#fffaf0" opacity=".96"/>'+
    '<polygon points="'+ribbon(y=>lace(y)+4,y=>lace(y)+5.4)+'" fill="#e6ffff" opacity=".64"/>'+
    '<g fill="none" stroke="#fbfff7" stroke-width="'+Math.max(.65,scale)+'">'+bubbles+'</g></svg>';
  const offsets = [width,-width];
  const reveal = offsets.map(dx => ({
    clipPath:'polygon(110% 0,110% 100%,'+[...rows].reverse().map(([x,y])=>
      (x+dx).toFixed(1)+'px '+y.toFixed(1)+'px').join(',')+')'
  }));
  return {foam:water,reveal,travel:offsets.map(dx=>({transform:'translateX('+dx+'px)'}))};
}

export function initTheme(button) {
  const root = document.documentElement;
  function apply(value) {
    root.dataset.theme = value;
    button.setAttribute('aria-label', 'Switch to ' + (value === 'light' ? 'dark' : 'light') + ' theme');
    document.querySelector('meta[name="theme-color"]').content = value === 'dark' ? '#192820' : '#faf5e9';
    button.querySelector('i').innerHTML = value === 'dark'
      ? '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>'
      : '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20.5 14A9 9 0 0 1 10 3a9 9 0 1 0 10.5 11Z"/></svg>';
  }
  let saved;
  try { saved = localStorage.getItem('ss-theme'); } catch {}
  apply(saved === 'dark' ? 'dark' : 'light');
  let changing = false;
  button.onclick = async () => {
    if (changing) return;
    const value = root.dataset.theme === 'light' ? 'dark' : 'light';
    const commit = () => {
      apply(value);
      try { localStorage.setItem('ss-theme', value); } catch {}
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { commit(); return; }
    changing = true;
    const surf = shoreline(innerWidth, innerHeight);
    const timing = { duration: 2600, easing: 'cubic-bezier(.30,.08,.32,1)', fill: 'both' };
    const animations = [];
    let transition;
    try {
      if (document.startViewTransition) {
        transition = document.startViewTransition(() => {
          commit();
          document.body.append(surf.foam);
        });
        await transition.ready;
        animations.push(root.animate(surf.reveal, {...timing, pseudoElement:'::view-transition-new(root)'}));
        animations.push(root.animate(surf.travel, {...timing, pseudoElement:'::view-transition-new(shore-foam)'}));
      } else {
        const wash = document.createElement('div');
        wash.className = 'theme-wash';
        wash.style.background = value === 'dark' ? '#192820' : '#faf5e9';
        document.body.append(wash, surf.foam);
        try {
          animations.push(wash.animate(surf.reveal, timing), surf.foam.animate(surf.travel, timing));
          await Promise.all(animations.map(animation => animation.finished));
          commit();
        } finally { wash.remove(); }
      }
      await Promise.all(animations.map(animation => animation.finished));
    } catch { commit(); }
    finally {
      for (const animation of animations) animation.cancel();
      surf.foam.remove();
      transition?.skipTransition();
      changing = false;
    }
  };
}
