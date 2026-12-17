/* The hero photograph was exposed once per studio light. This shader adds the exposures together,
   so the visitor's pointer works the lighting desk. Scroll raises exposure until the frame burns to ivory. */
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger, SplitText, useGSAP, hasWebGL, reduced, finePointer, DESKTOP } from '../lib/motion'
import { BASE, Magnetic } from '../components/ui'

const FRAG = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D a,b,c,d,e;uniform float w[5];uniform vec2 res,img,off,ptr;uniform float t,zoom,burn,dust,st;
vec3 L(sampler2D s,vec2 u){return pow(texture(s,u).rgb,vec3(2.2));}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  // st: share of the screen height the photograph covers, so phones keep the bottle above the text
  float ra=res.x/res.y,rb=ra/st,ri=img.x/img.y;vec2 s=rb>ri?vec2(1.,ri/rb):vec2(rb/ri,1.);
  vec2 u=(vec2(v.x,1.-(1.-v.y)/st)-.5)*s/zoom+.5+off;
  vec3 k=L(a,u)*w[0]+L(b,u)*w[1]+L(c,u)*w[2]+L(d,u)*w[3]+L(e,u)*w[4];
  // dust, brighter near the wall glow
  vec2 q=(v-.5)*vec2(ra,1.);float g=smoothstep(.9,.1,length(q+vec2(0.,.12)));float m=0.;
  for(int i=0;i<3;i++){float f=float(i),z=7.+f*5.;vec2 p=q*z+vec2(sin(t*.1+f)*.6+f*7.,-t*(.16+.07*f));vec2 c0=floor(p);float r=h(c0+f*17.);vec2 j=vec2(h(c0+3.1),h(c0+7.7))*.7+.15;float D=length(fract(p)-j);m+=step(.62,r)*smoothstep(.055+.05*r,.0,D)*(.35+.65*sin(t*.7+r*40.)*.5+.3);}
  k+=vec3(1.,.8,.55)*m*g*dust*.16*(w[2]+w[4]);
  // the beam itself: brighter where the pointer is, falling away elsewhere
  float beam=smoothstep(1.15,.0,length(q-ptr*vec2(ra*.5,-.5)));k*=mix(1.,mix(.5,1.75,beam),dust*(1.-burn)*.85);
  k*=1.+burn*burn*26.;
  vec3 col=pow(1.-exp(-k*1.5),vec3(1./2.2));
  col=mix(col,vec3(.957,.941,.914),smoothstep(.45,1.,burn));
  o=vec4(col+(h(v*res+fract(t))-.5)/170.,1.);}`

function useRelight(canvas: React.RefObject<HTMLCanvasElement | null>, state: React.RefObject<{ p: number; intro: number }>, go: boolean) {
  const live = useRef(go)
  useEffect(() => { live.current = go }, [go])
  useEffect(() => {
    const el = canvas.current
    // phones keep the photograph and a composited glow: no shader to compile, nothing to wait for
    if (!el || reduced() || !finePointer() || !hasWebGL()) return
    const gl = el.getContext('webgl2', { antialias: false, failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance' })
    if (!gl) return
    const par = gl.getExtension('KHR_parallel_shader_compile')
    let loc: Record<'w' | 'res' | 'img' | 'off' | 't' | 'zoom' | 'burn' | 'dust' | 'ptr' | 'st', WebGLUniformLocation | null>
    const mob = matchMedia('(max-width:760px)').matches
    let share = 1, dead = false, raf = 0, visible = true, t0 = 0, last = 0
    const ptr = { x: 0, y: 0, sx: 0, sy: 0 }
    const size = () => { const d = Math.min(devicePixelRatio, mob ? 1.5 : 1.6); el.width = el.clientWidth * d; el.height = el.clientHeight * d; gl.viewport(0, 0, el.width, el.height); share = el.parentElement!.querySelector('img')!.clientHeight / el.clientHeight }
    const move = (e: PointerEvent) => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1 }
    const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
    const draw = (ms: number) => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      if (!t0) { t0 = ms; el.style.opacity = '1' }
      const t = (ms - t0) / 1000, dt = Math.min(0.05, (ms - last) / 1000); last = ms
      if (!finePointer()) { ptr.x = Math.sin(t * 0.35) * 0.8; ptr.y = Math.cos(t * 0.27) * 0.4 }
      const k = 1 - Math.exp(-dt * 3); ptr.sx += (ptr.x - ptr.sx) * k; ptr.sy += (ptr.y - ptr.sy) * k
      const { p } = state.current,  I = ss(0, 2.4, t), l = ss(0.2, -1, ptr.sx), r = ss(-0.2, 1, ptr.sx)
      // weights match the poster at rest, so the handover is invisible
      gl.uniform1fv(loc.w, [1 + (l * 4 - r * 0.85) * I, 0.8 + (r * 4 - l * 0.7) * I, 0.8 + (Math.sin(t * 0.5) * 0.08 + ptr.sy * -0.25) * I, 1 + (ptr.sy * -0.45 - r * 0.25) * I, 0.8 + Math.sin(t * 0.33) * 0.1 * I])
      gl.uniform2f(loc.res, el.width, el.height); gl.uniform2f(loc.img, mob ? 1200 : 2400, 1080)
      gl.uniform2f(loc.off, ptr.sx * 0.004 * I, ptr.sy * -0.003 * I + p * 0.01)
      gl.uniform2f(loc.ptr, ptr.sx, ptr.sy); gl.uniform1f(loc.t, t); gl.uniform1f(loc.st, share); gl.uniform1f(loc.zoom, 1 + 0.025 * ss(0, 14, t) + p * p * 0.22); gl.uniform1f(loc.burn, ss(0.1, 1, p) * 0.3); gl.uniform1f(loc.dust, I)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const frame = () => new Promise(requestAnimationFrame)
    const start = async () => {
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()!
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 v;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);v=p;gl_Position=vec4(p*2.-1.,0,1);}'))
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr)
      // decode off the main thread, compile in parallel, upload one texture per frame: the poster covers the wait
      const maps = await Promise.all([...'abcde'].map((k) => fetch(`${BASE}img/hero-${k}${mob ? '-m' : ''}.webp`).then((r) => r.blob()).then((b) => createImageBitmap(b, { imageOrientation: 'flipY' }))))
      while (!dead && par && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 60))
      if (dead || !gl.getProgramParameter(pr, gl.LINK_STATUS)) return
      gl.useProgram(pr)
      const U = (n: string) => gl.getUniformLocation(pr, n)
      loc = { w: U('w'), res: U('res'), img: U('img'), off: U('off'), t: U('t'), zoom: U('zoom'), burn: U('burn'), dust: U('dust'), ptr: U('ptr'), st: U('st') }
      size()
      for (const [i, im] of maps.entries()) {
        await frame(); if (dead) return
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); im.close()
        for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v)
        gl.uniform1i(U('abcde'[i]), i)
      }
      raf = requestAnimationFrame(draw)
    }
    let wait = 0
    const begin = () => { if (dead) return; if (live.current) start().catch(() => { /* the poster stays */ }); else wait = window.setTimeout(begin, 120) }
    begin()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); el.style.opacity = '0' }
    addEventListener('resize', size); addEventListener('pointermove', move); el.addEventListener('webglcontextlost', lost)
    return () => { dead = true; clearTimeout(wait); cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size); removeEventListener('pointermove', move); el.removeEventListener('webglcontextlost', lost) }
  }, [])
}

export default function Hero({ go }: { go: boolean }) {
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), st = useRef({ p: 0, intro: 0 })
  useRelight(canvas, st, go)
  useGSAP(() => {
    gsap.matchMedia().add(DESKTOP, () => {
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { st.current.p = s.progress } })
      gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true }, defaults: { ease: 'none' } })
        .to('[data-l]', { xPercent: -35, opacity: 0, duration: 0.45 }, 0).to('[data-r]', { xPercent: 35, opacity: 0, duration: 0.45 }, 0)
        .to('[data-foot]', { y: -60, opacity: 0, duration: 0.3 }, 0).to({}, { duration: 0.55 })
    })
  }, { scope: root })
  useGSAP(() => {
    if (!go || reduced()) return
    const s = SplitText.create('[data-line]', { type: 'chars', aria: 'none', mask: 'chars' })
    gsap.from(s.chars, { yPercent: 115, duration: 1.5, stagger: { each: 0.028, from: 'start' }, delay: 0.25 })
    gsap.from('[data-foot]>*', { y: 24, opacity: 0, stagger: 0.12, delay: 1 })
    return () => s.revert()
  }, { scope: root, dependencies: [go] })
  const line = 'block pr-[.04em]'
  return (
    <section ref={root} className="relative text-ivory motion-safe:h-[200svh]" aria-label="Introduction">
      <div data-to="dark" className="absolute top-0 h-svh w-px" />
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-hidden bg-ink [--txt:calc(36.4vw_+_11.5rem)] max-[21rem]:[--txt:calc(36.4vw_+_15rem)]">
        <picture>
          <source media="(max-width:760px)" srcSet={`${BASE}img/hero-poster-m.webp`} />
          <img src={`${BASE}img/hero-poster-d.webp`} alt="Amber glass bottle of ALBEDO Vitamin C Brightening Serum on a black plinth, lit from behind" width={2400} height={1080} fetchPriority="high" className="hero-push absolute inset-x-0 top-0 h-full w-full object-cover max-lg:h-[calc((100svh_-_var(--txt))/.86)]" />
        </picture>
        <div aria-hidden className="hero-glow absolute inset-x-0 top-0 hidden h-[60%]" />
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full opacity-0" />
        <div className="absolute inset-x-0 bottom-0 h-[calc(var(--txt)_+_3rem)] bg-linear-to-t from-ink from-60% to-transparent lg:hidden" data-foot aria-hidden />
        <div className="max-lg:absolute max-lg:inset-x-0 max-lg:bottom-0 lg:contents">
        <h1 aria-label="Skincare, redefined by science." className="display gutter inset-x-0 text-[13.2vw] lg:absolute lg:top-1/2 lg:flex lg:-translate-y-1/2 lg:justify-between lg:text-[clamp(3rem,6.2vw,7.4rem)]">
          <span data-l className="block" aria-hidden><span data-line className={line}>SKINCARE,</span><span data-line className={line}>REDEFINED</span></span>
          <span data-r className="block max-lg:flex max-lg:gap-[.2em] lg:pt-[.92em] lg:text-right" aria-hidden><span data-line className={line}>BY</span><span data-line className={line}>SCIENCE.</span></span>
        </h1>
        <div data-foot className="gutter inset-x-0 bottom-0 flex flex-col gap-6 pb-8 pt-4 lg:absolute lg:flex-row lg:items-end lg:justify-between lg:pb-12">
          <p className="lead max-w-[21rem]">Where dermatological knowledge meets thoughtful formulation.</p>
          <div className="w-dark flex flex-wrap gap-2.5 bg-transparent!">
            <Magnetic><Link to="/shop" className="btn max-sm:px-3.5 max-sm:text-[.88rem] max-[24.1rem]:px-2 max-[24.1rem]:text-[.78rem]">Discover the Collection</Link></Magnetic>
            <Magnetic><Link to="/science" className="btn btn-ghost max-sm:px-3.5 max-sm:text-[.88rem] max-[24.1rem]:px-2 max-[24.1rem]:text-[.78rem]">Explore Our Science</Link></Magnetic>
          </div>
        </div>
        </div>
      </div>
    </section>
  )
}
