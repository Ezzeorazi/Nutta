import * as THREE from "three";
/** Cuántos valores trae cada vértice en rest.a (ver `attr` en rig.py). */
export const FLOATS = 16;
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
      attribute vec4 aA;attribute vec4 aB;attribute vec4 aC;attribute vec4 aD;varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec4 vD;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
      vA=aA;vB=aB;vC=aC;vD=aD;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
      varying vec4 vA;varying vec4 vB;varying vec4 vC;varying vec4 vD;uniform float uPec,uDant,uDlat,uTri,uAbs,uObl,uDpos,uLat,uTra,uBic,uPulse;uniform vec3 uHot,uWarm;float gAct;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      float hy=vC.w,aw=fwidth(hy)*.75;float shorts=step(.5,vB.z)*smoothstep(.7145-aw,.7145+aw,hy)*(1.-smoothstep(1.047-aw,1.047+aw,hy)),shoes=1.-smoothstep(.092-aw,.092+aw,hy),cav=vC.x;
      float act=0.;act=max(act,vA.x*uPec);act=max(act,vA.y*uDant);act=max(act,vA.z*uDlat);act=max(act,vA.w*uTri);act=max(act,vB.x*uAbs);act=max(act,vB.y*uObl);act=max(act,vC.z*uDpos);act=max(act,vD.x*uLat);act=max(act,vD.y*uTra);act=max(act,vD.z*uBic);
      act*=(1.-shorts);
      float fw=fwidth(vC.y)*6.2832*1.2;float fib=(.5+.5*sin(vC.y*6.2832))*(1.-smoothstep(.6,2.6,fw));
      float mus=clamp(vA.x+vA.y+vA.z+vA.w+vB.x+vB.y*.6+vC.z+vD.x+vD.y+vD.z,0.,1.);
      vec3 skin=diffuseColor.rgb*(1.-.42*cav)*(1.-.05*mus*(1.-fib));
      vec3 hot=mix(uHot,uWarm,.18+.30*fib)*(1.-.55*cav);
      skin=mix(skin,hot,act);
      vec3 cloth=vec3(.028,.045,.038);
      float band=smoothstep(1.0215,1.0235,hy);cloth=mix(cloth,vec3(.07,.42,.18),band);
      float hem=smoothstep(.7265,.7245,hy);cloth=mix(cloth,vec3(.07,.42,.18),hem);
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
  g.computeVertexNormals();
  return g;
}
