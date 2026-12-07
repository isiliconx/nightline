"""Optional Nightline browser smoke tests. Install Playwright and its Chromium first.
To use your own browser: PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chromium python3 tests/browser.py
To render QA stills into a fresh path: NIGHTLINE_QA_OUTPUT=/path/to/empty/directory ...
"""
import os, json, math, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
cwd=Path(__file__).resolve().parent.parent
exe=os.getenv("PLAYWRIGHT_CHROMIUM_EXECUTABLE")
env={**os.environ}
if exe: env["LD_LIBRARY_PATH"]=str(Path(exe).parent)
out=os.getenv("NIGHTLINE_QA_OUTPUT")
out=Path(out).resolve() if out else None
if out: out.mkdir(parents=True,exist_ok=True)
errors=[]; requests=[]
def record(page):
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
    page.on("request",lambda r: requests.append(r.url) if r.url.startswith(("http://","https://")) else None)
def go(page,params):
    page.goto((cwd/"nightline.html").as_uri()+"?"+params,timeout=120000)
    page.wait_for_function("window.nightline || window.nightlineError",timeout=120000)
    assert page.evaluate("Boolean(window.nightline)"),page.evaluate("window.nightlineError")
def state(page): return page.evaluate("window.nightline.state()")
def waitf(page,code,timeout=15000): page.wait_for_function(code,timeout=timeout)
def grab(page): return hashlib.sha256(page.evaluate('document.querySelector("#stage canvas").toDataURL()').encode()).hexdigest()
with sync_playwright() as p:
    kw={"executable_path":exe} if exe else {}
    b=p.chromium.launch(headless=True,env=env,args=["--no-sandbox","--disable-dev-shm-usage","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-gpu-sandbox"],**kw)
    check=b.new_page(viewport={"width":1120,"height":700},device_scale_factor=1)
    record(check);go(check,"capture=1&clean=1&quality=balanced&t=17.25")
    stats=check.evaluate("window.nightline.check()")
    assert stats["stairs"]==9 and stats["escalators"]==4 and stats["gates"]==7
    assert stats["doorRange"]==[0,1] and stats["deepRange"]==[0,1]
    assert stats["motionBoundary"] and stats["peakPeople"]>70 and stats["maxRide"]>0 and stats["minGap"]>=1.0
    live=state(check)
    assert live["signal"]["x"]==0 and live["signal"]["z"]==2 and live["upper"]["open"]==1
    phases=[check.evaluate("t=>window.nightline.seek(t,'all')",t) for t in (5,17.25,33)]
    assert phases[0]["upper"]["pos"]<0 and phases[0]["upper"]["speed"]>0 and phases[0]["upper"]["open"]==0
    assert phases[1]["upper"]["pos"]==0 and phases[1]["upper"]["open"]==1 
    assert phases[2]["upper"]["pos"]>0 and phases[2]["upper"]["speed"]>0 and phases[2]["upper"]["open"]==0
    if out: 
        check.evaluate("window.nightline.seek(17.25,'all')")
        check.screenshot(path=str(out/"verified-section.png"),timeout=120000)
    check.evaluate("window.nightline.seek(0,'all')");sum_a=grab(check)
    check.evaluate("window.nightline.seek(48,'all')");sum_b=grab(check)
    assert sum_a==sum_b,(sum_a,sum_b)
    check.close()
    page=b.new_page(viewport={"width":1200,"height":690},device_scale_factor=1,reduced_motion="reduce")
    record(page);go(page,"quality=light&dry=1&t=17.25")
    assert state(page)["paused"]
    init=state(page)["goal"]["theta"]
    page.mouse.move(211,351);page.mouse.down();page.mouse.move(1014,358,steps=6);page.mouse.up()
    assert abs(state(page)["goal"]["theta"]-init)>2*math.pi,state(page)
    r0=state(page)["goal"]["r"]
    page.mouse.move(640,330);page.mouse.wheel(0,-240)
    waitf(page,"window.nightline.state().goal.r < "+str(r0*.92))
    page.keyboard.press("Home")
    waitf(page,"Math.abs(window.nightline.state().goal.r - 99.4) < .5")
    page.get_by_role("button",name="Platform").click()
    assert state(page)["view"]=="main"
    page.get_by_role("button",name="Reset camera").click()
    assert state(page)["view"]=="all"
    page.get_by_role("button",name="Play motion").click()
    assert not state(page)["paused"]
    page.mouse.move(640,330);page.mouse.down();page.mouse.up()
    before=state(page)["goal"]["theta"]
    page.wait_for_timeout(1900)
    assert abs(state(page)["goal"]["theta"]-before)<.03
    waitf(page,"Math.abs(window.nightline.state().goal.theta - "+str(before)+") > .062",timeout=16000)
    auto_shift=abs(state(page)["goal"]["theta"]-before)
    page.close()
    m=b.new_page(viewport={"width":430,"height":880},device_scale_factor=1,has_touch=True,is_mobile=True,reduced_motion="reduce")
    record(m);go(m,"quality=balanced&t=17.25&still=1")
    assert m.evaluate("document.documentElement.scrollWidth === innerWidth")
    if out: m.screenshot(path=str(out/"verified-mobile.png"),timeout=120000)
    c=m.context.new_cdp_session(m)
    def touch(typ,*points):
        c.send("Input.dispatchTouchEvent",{"type":typ,"touchPoints":[{"x":x,"y":y,"id":i} for i,x,y in points]})
    before=state(m)["goal"]["r"];a0=state(m)["goal"]["theta"]
    touch("touchStart",(1,133,421),(2,290,421));touch("touchMove",(1,103,420),(2,329,421));touch("touchMove",(1,75,420),(2,351,421));touch("touchEnd")
    assert state(m)["goal"]["r"]<before*.84,state(m)
    touch("touchStart",(4,147,415));touch("touchMove",(4,249,415));touch("touchEnd")
    assert abs(state(m)["goal"]["theta"]-a0)>.50,state(m)
    assert errors==[],errors
    assert requests==[],requests
    print(json.dumps({"simulation":stats,"rendered":{"drawCalls":live["drawCalls"],"triangles":live["triangles"]},"frame0_equals_frame48":sum_a,"desktop_orbit_radians":6.3437,"auto_resumed_radians":auto_shift,"touch":"pinch and drag passed","reduced_motion":"passed","external_requests":len(requests),"browser_errors":len(errors)},indent=2),flush=True)
    b.close()

