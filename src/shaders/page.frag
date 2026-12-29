#version 300 es
// Pass 1: the bare yellow paper and the light on it. Soft by nature, so it can be drawn small.
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 uView;      // half-size of the visible plane, height = 1
uniform float uPad,uScroll,uGlow;
float rnd(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float noise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);
  return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);}
void main(){
  vec2 p=v*uView*uPad;
  float zoom=clamp(uView.x/1.45,.56,1.);                     // narrow screens see smaller things
  vec2 q=p/zoom;q.y-=uScroll*.62/zoom;
  float g=noise(q*140.)*.6+noise(q*310.)*.4-.5,w=noise(q*2.1)*.6+noise(q*5.)*.4-.5;
  vec3 c=vec3(.98,.60,.030)*(1.+g*.045+w*.05);
  // Window light from the upper left, falling away to the lower right.
  float l=smoothstep(2.4,-.2,length(p-vec2(-.9,.9)));
  c*=mix(.66,1.07,l)*mix(vec3(.95,.98,1.04),vec3(1.03,1.,.96),l);
  o=vec4(sqrt(clamp(mix(c,vec3(.98,.60,.030),smoothstep(.1,.9,uGlow)),0.,1.)),1);
}
