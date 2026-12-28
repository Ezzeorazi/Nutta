import * as THREE from "three";
/** Cuántos valores trae cada vértice en corto.a y largo.a (ver `attr` en rig.py). */
export const FLOATS = 24;
/** Piel de maniquí con músculos que se encienden, short y zapatillas pintados por atributo. */
export function skinMaterial() {
  const u = {
    uPec: { value: 0 },
    uDant: { value: 0 },
    uDlat: { value: 0 },
    uTri: { value: 0 },
    uAbs: { value: 0 },
    uObl: { value: 0 },
    uDpos: { value: 0 },
    uLat: { value: 0 },
    uTra: { value: 0 },
    uBic: { value: 0 },
    uAnt: { value: 0 },
    uLum: { value: 0 },
    uQua: { value: 0 },
    uHam: { value: 0 },
    uGlu: { value: 0 },
    uAdd: { value: 0 },
    uAbd: { value: 0 },
    uGas: { value: 0 },
    uSol: { value: 0 },
    // de 0 a 1: cuánto se apaga la mitad de abajo del pecho, para el banco inclinado
    uAlto: { value: 0 },
    // de -1 a 1: 0 enciende los dos lados; 1, solo el izquierdo; -1, solo el derecho
    uLado: { value: 0 },
    // altura del ruedo del short, la misma que usó rig.py
    uRuedo: { value: 0.7 },
    uPulse: { value: 0 },
    uHot: { value: new THREE.Color("#ff5a1f") },
    uWarm: { value: new THREE.Color("#ffb03a") },
  };
  const m = new THREE.MeshPhysicalMaterial({
    color: "#c3cbc6",
    roughness: 0.56,
    clearcoat: 0.12,
    clearcoatRoughness: 0.5,
    sheen: 0.25,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color("#dff5ea"),
  });
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
      attribute vec4 aA;attribute vec4 aB;attribute vec4 aC;attribute vec4 aD;attribute vec4 aE;attribute vec4 aF;varying vec4 vE;varying vec4 vF;varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec4 vD;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
      vA=aA;vB=aB;vC=aC;vD=aD;vE=aE;vF=aF;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
      varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec4 vD;varying vec4 vE;varying vec4 vF;uniform float uPec,uDant,uDlat,uTri,uAbs,uObl,uDpos,uLat,uTra,uBic,uAnt,uLum,uQua,uHam,uGlu,uAdd,uAbd,uGas,uSol,uAlto,uLado,uRuedo,uPulse;uniform vec3 uHot,uWarm;float gAct;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      float hy=vC.w,aw=fwidth(hy)*.75;float shorts=step(.5,vB.z)*smoothstep(uRuedo+.0145-aw,uRuedo+.0145+aw,hy)*(1.-smoothstep(1.047-aw,1.047+aw,hy)),shoes=1.-smoothstep(.092-aw,.092+aw,hy),cav=vC.x;
      float act=0.;act=max(act,vA.x*uPec*(1.-uAlto*.72*(1.-smoothstep(1.365,1.445,hy))));act=max(act,vA.y*uDant);act=max(act,vA.z*uDlat);act=max(act,vA.w*uTri);act=max(act,vB.x*uAbs);act=max(act,vB.y*uObl);act=max(act,vC.z*uDpos);act=max(act,vD.x*uLat);act=max(act,vD.y*uTra);act=max(act,vD.z*uBic);act=max(act,vB.w*uAnt);act=max(act,vD.w*uLum);
      float lado=clamp(1.+vF.w*uLado,0.,1.);act*=(1.-shorts)*lado;
      float pie=0.;pie=max(pie,vE.x*uQua);pie=max(pie,vE.y*uHam);pie=max(pie,vE.z*uGlu);pie=max(pie,vE.w*uAdd);pie=max(pie,vF.x*uAbd);pie=max(pie,vF.y*uGas);pie=max(pie,vF.z*uSol);
      pie*=lado;act=max(act,pie);
      float fw=fwidth(vC.y)*6.2832*1.2;float fib=(.5+.5*sin(vC.y*6.2832))*(1.-smoothstep(.6,2.6,fw));
      float mus=clamp(vA.x+vA.y+vA.z+vA.w+vB.x+vB.y*.6+vC.z+vD.x+vD.y+vD.z+vE.x+vE.y+vF.y,0.,1.);
      vec3 skin=diffuseColor.rgb*(1.-.42*cav)*(1.-.05*mus*(1.-fib));
      vec3 hot=mix(uHot,uWarm,.18+.30*fib)*(1.-.55*cav);
      skin=mix(skin,hot,act);
      vec3 cloth=vec3(.028,.045,.038);
      float band=smoothstep(1.0215,1.0235,hy);cloth=mix(cloth,vec3(.07,.42,.18),band);
      float hem=smoothstep(uRuedo+.0265,uRuedo+.0245,hy);cloth=mix(cloth,hot*.82,pie*(1.-band));cloth=mix(cloth,vec3(.07,.42,.18),hem);
      vec3 shoe=mix(vec3(.030,.050,.042),vec3(.80,.84,.82),smoothstep(.0245,.0235,hy));shoe=mix(shoe,vec3(.07,.42,.18),smoothstep(.082-aw,.082+aw,hy));
      diffuseColor.rgb=mix(mix(skin,cloth,shorts),shoe,shoes);gAct=act*(1.-.5*cav)*(.75+.25*fib);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
      totalEmissiveRadiance+=mix(uHot,uWarm,.25)*gAct*(.20+.30*uPulse);`,
      );
  };
  return m;
}
export function skinGeometry(V, A, T) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(V, 3));
  g.setIndex(new THREE.BufferAttribute(T, 1));
  const p = new THREE.InterleavedBuffer(A, FLOATS);
  g.setAttribute("aA", new THREE.InterleavedBufferAttribute(p, 4, 0));
  g.setAttribute("aB", new THREE.InterleavedBufferAttribute(p, 4, 4));
  g.setAttribute("aC", new THREE.InterleavedBufferAttribute(p, 4, 8));
  g.setAttribute("aD", new THREE.InterleavedBufferAttribute(p, 4, 12));
  g.setAttribute("aE", new THREE.InterleavedBufferAttribute(p, 4, 16));
  g.setAttribute("aF", new THREE.InterleavedBufferAttribute(p, 4, 20));
  g.computeVertexNormals();
  return g;
}
