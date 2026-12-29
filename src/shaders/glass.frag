#version 300 es
// Pass 2: the logo as a flat sheet of clear liquid glass. The face is see-through and undistorted;
// only a narrow band along the outline curves away, and that is where the page bends.
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uBg,uInk;
uniform vec2 uView;
uniform float uUnit,uPx,uPad,uBand,uBend,uForm,uAlpha,uTurn,uFill;   // uUnit: size of one logo unit; uPx: one device pixel, in logo units
uniform float uLight; uniform float uFrost; uniform float uHair;                                                  // width of the lit rim, in logo units
const float H=205.273;

/* SHAPE. Exact distances to the logo's outline, in logo units with y up and the origin at its centre.
   Each tile is a diamond with rounded corners; each chevron is a tile with a bite taken out by the one before. */
float corner(vec2 q,float r){q+=r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float tile(vec2 p,float cx,float r){
  p.x-=cx-447.4; vec2 q=vec2(p.x+p.y,p.x-p.y)*.70710678;
  return corner(abs(q)-H,q.x>0.&&q.y>0.?r:44.);
}
float bite(vec2 p,float tip,float r){
  p.x-=tip-447.4; return corner(vec2(p.x+p.y,p.x-p.y)*.70710678,r);
}
float carve(float a,float b){float k=14.,h=max(k-abs(a+b),0.)/k;return max(a,-b)+h*h*k*.25;}
float shape(vec2 p){
  float d=tile(p,272.2,54.8);
  d=min(d,carve(tile(p,406.0,92.6),bite(p,598.5,78.7)));
  d=min(d,carve(tile(p,522.2,89.0),bite(p,728.6,116.)));
  return min(d,carve(tile(p,641.2,89.0),bite(p,847.3,113.)));
}
// Distance to the lettering, in logo units.
float word(vec2 p){
  vec2 u=(p*vec2(1,-1)+vec2(447.4,272)-vec2(72,36))/256.,c=clamp(u,0.,1.);
  return texture(uInk,c).r+length(u-c)*256.;
}
/* PAGE. The paper from pass 1 with everything printed on it: dots, the long line and the huge letters. They are drawn
   here, at the screen's own sharpness, so their edges stay crisp however slow the device is. */
uniform float uScroll,uGlow;
uniform sampler2D uWords,uLine;
uniform vec4 uType;      // the huge letters: half-width, half-height, height on the page, how far they have turned to ink
uniform vec4 uRun;       // the area the line covers: left, bottom, width, height
uniform vec3 uPen;       // where the pen is now, and how far along the line that is
uniform float uSoft; uniform float uTexel;    // pixels of lettering per unit
const float GRID=.1;
vec3 page(vec2 p,float lod){                                 // p in logo units
  p*=uUnit;
  vec3 c=textureLod(uBg,p/(uView*uPad)*.5+.5,lod).rgb;c*=c;
  float zoom=clamp(uView.x/1.45,.56,1.),px=uPx*uUnit/zoom*exp2(lod);   // one pixel, wider where the glass blurs
  vec2 s=p/zoom,q=s-vec2(0,uScroll*.62/zoom);
  float l=smoothstep(2.4,-.2,length(p-vec2(-.9,.9))),show=1.-smoothstep(.1,.9,uGlow);
  vec3 light=mix(vec3(1),mix(.66,1.07,l)*mix(vec3(.95,.98,1.04),vec3(1.03,1.,.96),l),show);
  vec2 u=(fract(q/GRID)-.5)*GRID;
  c=mix(c,vec3(.33,.13,.004)*light,clamp(.5-(length(u)-.0062)/px,0.,1.)*min(1.,.00005/(px*px))*.9*show);
  // The line. The texture holds the distance to it and how far along the pen was, for the nearest pass and
  // for the first pass, so a loop that crosses the line later leaves no gap before it is drawn.
  vec4 run=textureLod(uLine,(q-uRun.xy)/uRun.zw,0.);
  float d=min(min(run.y<uPen.z?run.x:9.,run.w<uPen.z?run.z:9.),length(q-uPen.xy))-.050;
  c=mix(c,vec3(.86,.315,.012)*light,clamp(.5-d/px,0.,1.)*step(.001,uPen.z));
  // The words.
  vec2 k=(s-vec2(0,uType.z))/uType.xy;
  float word=textureLod(uWords,k*vec2(.5,-.5)+.5,max(log2(uTexel*px),0.)).a*step(max(abs(k.x),abs(k.y)),1.);
  return mix(c,mix(vec3(.50,.115,.006),vec3(.012,.013,.016),uType.w)*light,word*show);
}
void main(){
  vec2 p=v*uView/uUnit;
  float d=shape(p);
  vec3 col=page(p,0.);

  // Opening: glass rises through the outline like something poured. full is 0 above its surface, 1 below.
  float level=p.y+p.x*.16+9.*sin(p.x*.016+uFill*7.);
  float full=smoothstep(-45.,45.,mix(-420.,420.,uFill)-level),form=uForm*full*uAlpha;   // form: how much glass there is. At 0 it is plain page

  // A wide, faint shadow lifts the sheet off the page.
  float s=shape(p+vec2(0,20));
  col*=1.-.34*form*pow(smoothstep(58.,-34.,s),1.6);

  float cover=clamp(.5-d/uPx,0.,1.)*full;                     // the outline, smoothed over exactly one pixel. It never fades,
                                                             // or the sharp page would show through the blurred one
  if(cover>0.&&(form>.001||full<.999)){
    vec2 e=vec2(.35,0),n=normalize(vec2(shape(p+e)-shape(p-e),shape(p+e.yx)-shape(p-e.yx))+1e-6);
    // Snell's law through a softly rounded lip: no bend on the face, steep only in the last few units.
    float x=clamp(-d/uBand,0.,1.),y=1.-x,y2=y*y,y3=y2*y;
    float slope=y2/pow(max(1.-y3,1e-4),.6667);
    float ti=atan(slope),frost=uFrost*form,lod=mix(1.8*y3*y3,uSoft,frost);
    vec3 g;
    if(y3<.0005&&frost<.001)g=page(p,lod);                     // the flat of the face bends nothing: one look is enough
    else{
      vec3 sum=vec3(0),wsum=vec3(0);
      for(int i=0;i<12;i++){
        float f=float(i)/11.,h=float(i)*2.39996+6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        vec2 grain=26.*frost*sqrt((float(i)+.5)/12.)*vec2(cos(h),sin(h));   // frosted glass scatters what is behind it
        vec3 w=clamp(1.-abs(f*4.-vec3(.7,2.,3.3))/1.5,0.,1.);
        float bend=tan(ti-asin(sin(ti)/(1.46+(f-.5)*.24)));
        sum+=w*page(p-n*uBend*bend*form+grain,lod); wsum+=w;
      }
      g=sum/wsum;
    }
    g=g*(1.+.10*form)+.0025*form;                             // the face: clear, a touch brighter than the page
    g=mix(g,vec3(1.,.75,.24),.42*frost);                       // and turns milky
    float face=dot(n,vec2(cos(uTurn),sin(uTurn)));
    g*=1.+form*y3*(.55*face*abs(face)-.10);                   // the lip: brighter towards the lamp, darker away from it

    // The name: flat, crisp, unlit.
    float w=word(p);
    float dark=uLight;                                         // ink on bright grounds, white on dark ones
    g*=1.-.42*(1.-dark)*form*pow(smoothstep(26.,-6.,w),1.5);
    g=mix(g,mix(vec3(.93,.92,.90),vec3(.012,.013,.016),dark),clamp(.5-w/uPx,0.,1.)*form);

    // A hairline of light on the rim, brightest where it faces the lamp and again directly opposite.
    float lit=.07+1.*pow(max(face,0.),2.4)+.62*pow(max(-face,0.),3.);
    float hair=smoothstep(uHair+uPx*.5,uHair*.35,-d);
    g*=1.-uLight*form*(.34*hair*(1.-min(lit,1.))+.10*y3*y3);
    g=mix(g,vec3(1.,.99,.96)*(1.+uLight*.8),hair*lit*.85*form);
    g+=vec3(1.,.93,.78)*full*(1.-full)*.5;                    // light gathers at the rising surface
    col=mix(col,g,cover);
  }
  col=pow(clamp((1.-exp(-col*1.35))*1.18,0.,1.),vec3(1./2.2)); // soft shoulder on the highlights
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  o=vec4(col+(g-.5)*.012,1);
}
