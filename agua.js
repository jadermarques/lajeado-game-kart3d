// Pista molhada e poças (pedido de Jader, 27 dez 2026). O reflexo é o quadro anterior espelhado no horizonte: barato, e o que está
// acima da rua (prédios, postes, céu, sinaleiras) aparece de cabeça para baixo no asfalto.
import * as T from './three.module.min.js';
export const AG = { uRef: { value: null }, uRefOn: { value: 0 }, uTam: { value: new T.Vector2(1, 1) }, uHoriz: { value: .6 }, uTa: { value: 0 }, uAgua: { value: 0 } };
export const GLSL = `uniform sampler2D uRef;uniform float uRefOn,uHoriz,uTa,uAgua;uniform vec2 uTam;
float aH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float aN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(aH(i),aH(i+vec2(1.,0.)),f.x),mix(aH(i+vec2(0.,1.)),aH(i+vec2(1.,1.)),f.x),f.y);}
// pingos: anéis que abrem e somem, um por célula
vec2 aPingo(vec2 p,float t){vec2 i=floor(p),r=vec2(aH(i),aH(i+7.7));float k=t*1.25+r.x*9.,h=fract(k);r=vec2(aH(i+floor(k)),aH(i+floor(k)+3.1));vec2 d=fract(p)-.3-.4*r;float l=length(d)+1e-4,a=l-h*.3;return d/l*sin(a*55.)*smoothstep(.075,0.,abs(a))*(1.-h);}
vec2 aPingos(vec2 p,float t){return aPingo(p*1.7,t)+aPingo(p*2.6+4.3,t*1.13)+aPingo(p*1.1+9.1,t*.87);}
vec3 aEspelho(vec2 d,float lod,vec3 ceu){vec2 u=gl_FragCoord.xy/uTam;u.y=uHoriz+abs(uHoriz-u.y)+.004;u+=d;vec3 c=ceu;if(uRefOn>.5){float e=lod*.006;vec3 q=textureLod(uRef,u,lod).rgb*.4+textureLod(uRef,u+vec2(0.,e*2.),lod).rgb*.3+textureLod(uRef,u+vec2(0.,e*4.5),lod).rgb*.3;q=pow(q,vec3(2.2));c=mix(q,ceu,smoothstep(.86,.99,u.y));}return c;}
`;
// material comum (Lambert) que fica molhado; forca = quanto brilha
export function molha(m, amb, forca) { m.onBeforeCompile = s => { Object.assign(s.uniforms, AG, { uMolha: amb.uMolha, uCeuR: amb.uCeuR }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uMolha;uniform vec3 uCeuR;\n' + GLSL)
    .replace('#include <map_fragment>', '#include <map_fragment>\nfloat aF=0.;if(uMolha>.01){aF=smoothstep(.40-.24*uAgua,.74-.26*uAgua,aN(vW.xz*.33)*.4+aN(vW.xz*1.25+3.)*.34+aN(vW.xz*3.7+8.)*.26);diffuseColor.rgb*=1.-uMolha*(.56+.16*aF);}')
    .replace('#include <opaque_fragment>', `if(uMolha>.01){vec3 V=cameraPosition-vW;float D=length(V);V/=D;float f=mix(.13,.21,aF)+.88*pow(1.-clamp(V.y,0.,1.),3.);float g=(aN(vW.xz*9.)-.5)*(1.-aF);vec2 r=D<30.?aPingos(vW.xz,uTa)*(1.-D/30.):vec2(0.);
vec3 R=aEspelho(vec2(g*.02,g*.05)+r*.02,mix(4.2,2.,aF),uCeuR);outgoingLight=mix(outgoingLight,R,clamp(f*mix(.66,1.,aF)*${forca.toFixed(2)},0.,.92)*uMolha);outgoingLight+=uCeuR*max(0.,r.x+r.y)*.16*${forca.toFixed(2)}*uMolha;}\n#include <opaque_fragment>`); }; return m; }
let tex = null;
// guarda o quadro que acabou de ser desenhado, para refletir no próximo
export function guarda(R, horiz, t, liga) {
  AG.uTa.value = t % 1000; AG.uHoriz.value = horiz; const w = R.domElement.width, h = R.domElement.height; AG.uTam.value.set(w, h); if (!liga) { AG.uRefOn.value = 0; return; }
  if (!tex || tex.image.width !== w || tex.image.height !== h) { if (tex) tex.dispose(); tex = new T.Texture({ width: w, height: h }); tex.isFramebufferTexture = true; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.needsUpdate = true; AG.uRef.value = tex; }
  R.copyFramebufferToTexture(tex); const gl = R.getContext(), id = R.properties.get(tex).__webglTexture; R.state.activeTexture(gl.TEXTURE0); R.state.bindTexture(gl.TEXTURE_2D, id); gl.generateMipmap(gl.TEXTURE_2D); R.state.unbindTexture(); AG.uRefOn.value = 1; }
