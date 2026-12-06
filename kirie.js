/* 切り絵（レイヤー状の紙）を SVG で描く共通の道具。
   <svg class="kirie" data-k="hero|fore|foreR|sec-l|sec-r|edge"> を見つけて描く。
   どの形も「色の紙」＋「紙のざらざら（img/paper.webp）」を重ね、
   紙と紙のあいだに やわらかい影を落とす。動きはつけない（静止画）。 */
(function(){
  var C={sage:"#8fa287",sageD:"#74876d",sageDD:"#5d6f58",sageL:"#adbda6",sageLL:"#cdd8c4",
    pink:"#e5b4ab",pinkD:"#cf968c",pinkL:"#f0cdc6",pinkLL:"#f4ddd6",cream:"#fbf8f2",cream2:"#f2ebdd",butter:"#f0db93",trunk:"#b98f7f"};
  var uid=0;
  function rnd(seed){ var s=seed||1; return function(){ s=(s*9301+49297)%233280; return s/233280; }; }
  function defs(id,sh){
    sh=sh||.28;
    return '<defs><pattern id="kt'+id+'" width="256" height="256" patternUnits="userSpaceOnUse"><image href="img/paper.webp" width="256" height="256"/></pattern>'+
      '<filter id="ks'+id+'" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="1.5" dy="2" stdDeviation="2.6" flood-color="#5a4630" flood-opacity="'+sh+'"/></filter></defs>';
  }
  /* 1枚の紙：色をぬって、上にざらざらを重ねる */
  function sheet(id,d,fill,noShadow){
    return '<g'+(noShadow?'':' filter="url(#ks'+id+')"')+'><path d="'+d+'" fill="'+fill+'"/><path d="'+d+'" fill="url(#kt'+id+')"/></g>';
  }
  /* 上がまるくふくらんだ帯（左右の端まで続くしげみ・丘）。円弧をつなぐ。大きさはばらばらに */
  function bushPath(x0,x1,base,bottom,rmin,rmax,r,amp){
    var x=x0-rmax, d="M"+x.toFixed(1)+" "+bottom+" L"+x.toFixed(1)+" "+base;
    while(x<x1+rmax){
      var w=rmin+(rmax-rmin)*Math.pow(r(),.8), nx=x+w*2, ny=base+(r()-.5)*(amp||0);
      var k=1+r()*.18;
      d+=" A"+(w*k).toFixed(1)+" "+(w*k).toFixed(1)+" 0 0 1 "+nx.toFixed(1)+" "+ny.toFixed(1);
      x=nx;
    }
    return d+" L"+x.toFixed(1)+" "+bottom+"Z";
  }
  /* こんもりした山（左右の端も まるく下りる、しげみのかたまり） */
  function moundPath(x0,x1,bottom,height,r,n){
    n=n||5; var pts=[[x0,bottom]], i, t=0, step=1/n;
    for(i=1;i<n;i++){ t=i/n+(r()-.5)*step*.5; var e=Math.pow(Math.sin(Math.PI*t),.55); pts.push([x0+(x1-x0)*t, bottom-height*e*(.82+r()*.22)]); }
    pts.push([x1,bottom]);
    var d="M"+x0.toFixed(1)+" "+bottom;
    for(i=1;i<pts.length;i++){ var p=pts[i-1], q=pts[i], ch=Math.hypot(q[0]-p[0],q[1]-p[1])/2*(1.02+r()*.12);
      d+=" A"+ch.toFixed(1)+" "+ch.toFixed(1)+" 0 0 1 "+q[0].toFixed(1)+" "+q[1].toFixed(1); }
    return d+"Z";
  }
  /* 雲：まるを重ねたかたまり */
  function cloudPath(cx,cy,s){
    var bs=[[-1.05,.18,.52],[-.45,-.22,.72],[.32,-.34,.82],[1,.1,.58],[-.35,.32,.5],[.45,.3,.56]], d="";
    bs.forEach(function(b){ var r=b[2]*s, x=cx+b[0]*s, y=cy+b[1]*s;
      d+="M"+(x-r).toFixed(1)+" "+y.toFixed(1)+" a"+r.toFixed(1)+" "+r.toFixed(1)+" 0 1 0 "+(2*r).toFixed(1)+" 0 a"+r.toFixed(1)+" "+r.toFixed(1)+" 0 1 0 "+(-2*r).toFixed(1)+" 0Z"; });
        return d;
  }
  function circ(cx,cy,r){ return "M"+(cx-r)+" "+cy+" a"+r+" "+r+" 0 1 0 "+(2*r)+" 0 a"+r+" "+r+" 0 1 0 "+(-2*r)+" 0Z"; }
  /* まるい木：幹 ＋ 2色に切りわけた葉っぱ（左があかるい） */
  function tree(id,x,y,s,c1,c2){
    var h=56*s, rw=22*s;
    var trunk="M"+(x-2.4*s)+" "+y+" L"+(x-1.6*s)+" "+(y-h*.75)+" L"+(x+1.6*s)+" "+(y-h*.75)+" L"+(x+2.4*s)+" "+y+"Z";
    var cy=y-h*.62, ry=rw*1.25;
    var leaf="M"+x+" "+(cy-ry)+" A"+rw+" "+ry+" 0 0 0 "+x+" "+(cy+ry)+" A"+rw+" "+ry+" 0 0 0 "+x+" "+(cy-ry)+"Z";
    var half="M"+x+" "+(cy-ry)+" A"+rw+" "+ry+" 0 0 1 "+x+" "+(cy+ry)+"Z";
    return sheet(id,trunk,C.trunk,true)+sheet(id,leaf,c1)+'<path d="'+half+'" fill="'+c2+'" opacity=".9"/>'+
      '<path d="M'+x+' '+(cy+ry*.7)+' L'+x+' '+(cy-ry*.35)+' M'+x+' '+(cy+ry*.15)+' l'+(-7*s)+' '+(-8*s)+' M'+x+' '+(cy-ry*.05)+' l'+(6*s)+' '+(-7*s)+'" stroke="'+C.trunk+'" stroke-width="'+(1.6*s)+'" stroke-linecap="round" fill="none" opacity=".75"/>';
  }

  var draw={
    /* ヒーローの壁：もも色のお日さま、紙の雲、地平線のしげみ */
    hero:function(svg,W,H,id){
      var r=rnd(11), sp=W<640, tab=W<900, h="";
      var sx=sp?W*.62:tab?W*.85:W*.83, sy=sp?H*.74:tab?H*.4:H*.5, sr=sp?W*.3:tab?Math.min(W*.13,110):Math.min(H*.36,200);
      h+=sheet(id,circ(sx,sy,sr+10),C.pinkL);
      h+=sheet(id,circ(sx-8,sy+6,sr*.78),C.pink);
      h+=sheet(id,cloudPath(sp?W*.2:tab?W*.17:W*.56, sp?H*.62:tab?H*.67:H*.13, sp?22:tab?28:30),C.cream);
      if(!sp) h+=sheet(id,cloudPath(tab?W*.88:W*.93, tab?H*.6:H*.66, tab?20:26),C.cream2);
      var bot=H+4, u=sp?.6:1;
      h+=sheet(id,bushPath(0,W,H-70*u,bot,26*u,80*u,r,26*u),C.sageL);
      for(var i=0;i<(sp?3:6);i++){ var cx=W*(i+.25+r()*.5)/(sp?3:6), w=(sp?90:150)+r()*(sp?40:90);
        h+=sheet(id,moundPath(cx-w/2,cx+w/2,bot,(42+r()*30)*u,r,4+Math.round(r()*2)),i%2?C.pinkL:C.sageLL); }
      h+=sheet(id,bushPath(0,W,H-14*u,bot,20*u,60*u,r,14*u),C.sageD);
      return h;
    },
    /* 箱の手前にはみ出す、しげみのかたまり（左） */
    fore:function(svg,W,H,id){
      var r=rnd(5), h="";
      h+=sheet(id,moundPath(W*.02,W*.62,H,H*.62,r,5),C.sageL);
      h+=sheet(id,moundPath(W*.3,W*.98,H,H*.42,r,5),C.pinkL);
      h+=sheet(id,moundPath(0,W*.48,H,H*.36,r,4),C.sageD);
      return h;
    },
    foreR:function(svg,W,H,id){
      var r=rnd(9), h="";
      h+=sheet(id,moundPath(W*.05,W*.8,H,H*.7,r,4),C.pinkL);
      h+=sheet(id,moundPath(W*.4,W,H,H*.5,r,4),C.sage);
      return h;
    },
    /* 見出しの左右：木としげみ／雲 */
    "sec-l":function(svg,W,H,id){
      var r=rnd(3), h="";
      h+=tree(id,W*.62,H*.86,1.05,C.sage,C.sageL);
      h+=tree(id,W*.36,H*.9,.78,C.pink,C.pinkL);
      h+=sheet(id,moundPath(W*.08,W*.95,H,H*.3,r,5),C.sageLL);
      return h;
    },
    "sec-r":function(svg,W,H,id){
      var r=rnd(8), h="";
      h+=sheet(id,cloudPath(W*.62,H*.28,18),C.cream);
      h+=tree(id,W*.32,H*.88,.86,C.sageD,C.sage);
      h+=sheet(id,moundPath(W*.05,W*.92,H,H*.28,r,5),C.pinkLL);
      return h;
    },
    /* 下層ページの見出しの下：重なったしげみ → いちばん手前はページの紙の色 */
    edge:function(svg,W,H,id){
      var r=rnd(4), sp=W<640, h="";
      h+=sheet(id,bushPath(0,W,H*.32,H+2,sp?20:30,sp?50:84,r,16),C.sageL);
      h+=sheet(id,bushPath(0,W,H*.56,H+2,sp?18:26,sp?42:70,r,12),C.pinkL);
      h+=sheet(id,bushPath(0,W,H*.82,H+2,sp?16:24,sp?36:60,r,8),svg.dataset.front||"#f3ede2");
      return h;
    }
  };

  function render(svg){
    var k=svg.dataset.k; if(!draw[k]) return;
    var W=Math.round(svg.clientWidth), H=Math.round(svg.clientHeight); if(!W||!H) return;
    if(svg._w===W&&svg._h===H) return; svg._w=W; svg._h=H;
    var id=svg._id||(svg._id=++uid);
    svg.setAttribute("viewBox","0 0 "+W+" "+H);
    svg.innerHTML=defs(id,svg.dataset.sh&&+svg.dataset.sh)+draw[k](svg,W,H,id);
  }
  function all(){ document.querySelectorAll("svg.kirie[data-k]").forEach(render); }
  window.Kirie={C:C,rnd:rnd,defs:defs,sheet:sheet,bushPath:bushPath,moundPath:moundPath,cloudPath:cloudPath,tree:tree,render:render};
  all();
  var t; addEventListener("resize",function(){ clearTimeout(t); t=setTimeout(all,120); });
})();
