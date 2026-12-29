#version 300 es
// Runs once per size: turns the line's points into a map of distances, so the line stays sharp at any scale.
precision highp float;
in vec2 v; out vec4 o;
uniform vec4 uRun,uPts[220];                                 // two points in each
uniform float uStep;
vec2 pt(int i){vec4 a=uPts[i/2];return i%2==0?a.xy:a.zw;}
void main(){
  vec2 p=uRun.xy+(v*.5+.5)*uRun.zw,a=pt(0);float best=1e9,at=0.,one=81.,when=0.;int pass=0;
  for(int i=1;i<440;i++){
    vec2 b=pt(i),e=b-a,w=p-a;float h=clamp(dot(w,e)/max(dot(e,e),1e-9),0.,1.);w-=e*h;
    float d=dot(w,w);if(d<best){best=d;at=float(i-1)+h;}
    if(pass<2){if(d<.0225){pass=1;if(d<one){one=d;when=float(i-1)+h;}}else if(pass==1)pass=2;}
    a=b;
  }
  o=vec4(sqrt(best),at*uStep,sqrt(one),when*uStep);
}
